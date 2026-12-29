package chainapp

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"os"
	"path/filepath"
	"sort"
	"sync"

	abci "github.com/cometbft/cometbft/abci/types"
	"github.com/cometbft/cometbft/version"
)

const (
	AppVersion    uint64 = 1
	NativeDenom          = "uvyr"
	CodeInvalidTx uint32 = 1
	stateFileName        = "app-state.json"
)

var _ abci.Application = (*Application)(nil)

type Genesis struct {
	ChainID     string            `json:"chain_id"`
	NativeDenom string            `json:"native_denom"`
	Allocations map[string]uint64 `json:"allocations"`
}

type Transfer struct {
	ChainID   string `json:"chain_id"`
	From      string `json:"from"`
	To        string `json:"to"`
	Nonce     uint64 `json:"nonce"`
	Amount    uint64 `json:"amount"`
	PublicKey string `json:"public_key"`
	Signature string `json:"signature"`
}

type Account struct {
	Address string `json:"address"`
	Balance uint64 `json:"balance"`
	Nonce   uint64 `json:"nonce"`
}

type AccountQuery struct {
	ChainID string `json:"chain_id"`
	Address string `json:"address"`
	Balance uint64 `json:"balance"`
	Nonce   uint64 `json:"nonce"`
	Denom   string `json:"denom"`
	Height  int64  `json:"height"`
}

type appState struct {
	ChainID  string            `json:"chain_id"`
	Denom    string            `json:"denom"`
	Height   int64             `json:"height"`
	Balances map[string]uint64 `json:"balances"`
	Nonces   map[string]uint64 `json:"nonces"`
	AppHash  []byte            `json:"app_hash"`
}

type transferPayload struct {
	ChainID   string `json:"chain_id"`
	From      string `json:"from"`
	To        string `json:"to"`
	Nonce     uint64 `json:"nonce"`
	Amount    uint64 `json:"amount"`
	PublicKey string `json:"public_key"`
}

type Application struct {
	abci.BaseApplication
	mu             sync.Mutex
	statePath      string
	state          appState
	pending        [][]byte
	staged         *appState
	stagedTxHashes map[string]struct{}
}

func New(stateDir string) (*Application, error) {
	if stateDir == "" {
		return nil, errors.New("application state directory is required")
	}
	if err := os.MkdirAll(stateDir, 0o700); err != nil {
		return nil, fmt.Errorf("create app state directory: %w", err)
	}
	app := &Application{
		statePath: filepath.Join(stateDir, stateFileName),
		state: appState{
			Balances: make(map[string]uint64),
			Nonces:   make(map[string]uint64),
		},
	}
	if _, err := os.Stat(app.statePath); errors.Is(err, os.ErrNotExist) {
		return app, nil
	} else if err != nil {
		return nil, fmt.Errorf("stat app state: %w", err)
	}
	file, err := os.Open(app.statePath)
	if err != nil {
		return nil, fmt.Errorf("open app state: %w", err)
	}
	defer file.Close()
	decoder := json.NewDecoder(file)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&app.state); err != nil {
		return nil, fmt.Errorf("decode app state: %w", err)
	}
	if err := decoder.Decode(new(any)); !errors.Is(err, io.EOF) {
		return nil, errors.New("app state contains trailing data")
	}
	if err := validateStoredState(app.state); err != nil {
		return nil, fmt.Errorf("validate stored app state: %w", err)
	}
	return app, nil
}

func Address(publicKey ed25519.PublicKey) string {
	return base64.StdEncoding.EncodeToString(publicKey)
}

func AddressFromPrivateKey(privateKey ed25519.PrivateKey) string {
	return Address(privateKey.Public().(ed25519.PublicKey))
}

func SignTransfer(privateKey ed25519.PrivateKey, chainID, recipient string, nonce, amount uint64) ([]byte, error) {
	if len(privateKey) != ed25519.PrivateKeySize {
		return nil, errors.New("invalid Ed25519 private key")
	}
	if chainID == "" || amount == 0 {
		return nil, errors.New("chain ID and positive transfer amount are required")
	}
	if _, err := decodeAddress(recipient); err != nil {
		return nil, fmt.Errorf("invalid recipient address: %w", err)
	}
	publicKey := privateKey.Public().(ed25519.PublicKey)
	tx := Transfer{
		ChainID:   chainID,
		From:      Address(publicKey),
		To:        recipient,
		Nonce:     nonce,
		Amount:    amount,
		PublicKey: base64.StdEncoding.EncodeToString(publicKey),
	}
	tx.Signature = base64.StdEncoding.EncodeToString(ed25519.Sign(privateKey, transferBytes(tx)))
	encoded, err := json.Marshal(tx)
	if err != nil {
		return nil, fmt.Errorf("encode transfer: %w", err)
	}
	return encoded, nil
}

func (app *Application) Info(context.Context, *abci.RequestInfo) (*abci.ResponseInfo, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	return &abci.ResponseInfo{
		Data:             "Veyra deterministic transfer state machine",
		Version:          version.ABCIVersion,
		AppVersion:       AppVersion,
		LastBlockHeight:  app.state.Height,
		LastBlockAppHash: bytes.Clone(app.state.AppHash),
	}, nil
}

func (app *Application) InitChain(_ context.Context, req *abci.RequestInitChain) (*abci.ResponseInitChain, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	if app.state.ChainID != "" || app.state.Height != 0 {
		return nil, errors.New("application has already been initialized")
	}
	var genesis Genesis
	if err := json.Unmarshal(req.AppStateBytes, &genesis); err != nil {
		return nil, fmt.Errorf("decode app genesis: %w", err)
	}
	if genesis.ChainID == "" || genesis.ChainID != req.ChainId {
		return nil, errors.New("genesis chain ID does not match CometBFT chain ID")
	}
	if genesis.NativeDenom != NativeDenom || len(genesis.Allocations) == 0 {
		return nil, errors.New("genesis must define the native denomination and at least one allocation")
	}
	next := appState{
		ChainID:  genesis.ChainID,
		Denom:    genesis.NativeDenom,
		Balances: make(map[string]uint64, len(genesis.Allocations)),
		Nonces:   make(map[string]uint64),
	}
	for address, amount := range genesis.Allocations {
		if _, err := decodeAddress(address); err != nil {
			return nil, fmt.Errorf("invalid genesis allocation address: %w", err)
		}
		if amount == 0 {
			return nil, errors.New("genesis allocation must be positive")
		}
		next.Balances[address] = amount
	}
	next.AppHash = hashState(next)
	if err := writeState(app.statePath, next); err != nil {
		return nil, err
	}
	app.state = next
	return &abci.ResponseInitChain{AppHash: bytes.Clone(next.AppHash)}, nil
}

func (app *Application) CheckTx(_ context.Context, req *abci.RequestCheckTx) (*abci.ResponseCheckTx, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	view := cloneState(app.state)
	for _, pending := range app.pending {
		tx, err := decodeTransfer(pending)
		if err == nil {
			_ = applyTransfer(&view, tx)
		}
	}
	tx, err := decodeTransfer(req.Tx)
	if err == nil {
		err = applyTransfer(&view, tx)
	}
	if err != nil {
		return &abci.ResponseCheckTx{Code: CodeInvalidTx, Log: err.Error()}, nil
	}
	return &abci.ResponseCheckTx{GasWanted: 1}, nil
}

func (app *Application) InsertTx(_ context.Context, req *abci.RequestInsertTx) (*abci.ResponseInsertTx, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	view := cloneState(app.state)
	for _, pending := range app.pending {
		tx, err := decodeTransfer(pending)
		if err != nil {
			continue
		}
		if err := applyTransfer(&view, tx); err != nil {
			continue
		}
	}
	tx, err := decodeTransfer(req.Tx)
	if err == nil {
		err = applyTransfer(&view, tx)
	}
	if err != nil {
		return &abci.ResponseInsertTx{Code: CodeInvalidTx}, nil
	}
	app.pending = append(app.pending, bytes.Clone(req.Tx))
	return &abci.ResponseInsertTx{}, nil
}

func (app *Application) ReapTxs(_ context.Context, req *abci.RequestReapTxs) (*abci.ResponseReapTxs, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	response := &abci.ResponseReapTxs{}
	var total uint64
	for _, tx := range app.pending {
		size := uint64(len(tx))
		if req.MaxBytes > 0 && total+size > req.MaxBytes {
			break
		}
		response.Txs = append(response.Txs, bytes.Clone(tx))
		total += size
	}
	return response, nil
}

func (app *Application) PrepareProposal(_ context.Context, req *abci.RequestPrepareProposal) (*abci.ResponsePrepareProposal, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	view := cloneState(app.state)
	response := &abci.ResponsePrepareProposal{}
	var total int64
	for _, raw := range req.Txs {
		if int64(len(raw))+total > req.MaxTxBytes {
			break
		}
		tx, err := decodeTransfer(raw)
		if err != nil || applyTransfer(&view, tx) != nil {
			continue
		}
		response.Txs = append(response.Txs, bytes.Clone(raw))
		total += int64(len(raw))
	}
	return response, nil
}

func (app *Application) ProcessProposal(_ context.Context, req *abci.RequestProcessProposal) (*abci.ResponseProcessProposal, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	view := cloneState(app.state)
	for _, raw := range req.Txs {
		tx, err := decodeTransfer(raw)
		if err != nil {
			return &abci.ResponseProcessProposal{Status: abci.ResponseProcessProposal_REJECT}, nil
		}
		if err := applyTransfer(&view, tx); err != nil {
			return &abci.ResponseProcessProposal{Status: abci.ResponseProcessProposal_REJECT}, nil
		}
	}
	return &abci.ResponseProcessProposal{Status: abci.ResponseProcessProposal_ACCEPT}, nil
}

func (app *Application) FinalizeBlock(_ context.Context, req *abci.RequestFinalizeBlock) (*abci.ResponseFinalizeBlock, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	next := cloneState(app.state)
	results := make([]*abci.ExecTxResult, len(req.Txs))
	included := make(map[string]struct{}, len(req.Txs))
	for i, raw := range req.Txs {
		tx, err := decodeTransfer(raw)
		if err == nil {
			err = applyTransfer(&next, tx)
		}
		if err != nil {
			results[i] = &abci.ExecTxResult{Code: CodeInvalidTx, Log: err.Error()}
			continue
		}
		results[i] = &abci.ExecTxResult{GasWanted: 1, GasUsed: 1}
		hash := sha256.Sum256(raw)
		included[hex.EncodeToString(hash[:])] = struct{}{}
	}
	next.Height = req.Height
	next.AppHash = hashState(next)
	app.staged = &next
	app.stagedTxHashes = included
	return &abci.ResponseFinalizeBlock{
		TxResults: results,
		AppHash:   bytes.Clone(next.AppHash),
	}, nil
}

func (app *Application) Commit(context.Context, *abci.RequestCommit) (*abci.ResponseCommit, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	if app.staged == nil {
		return &abci.ResponseCommit{}, nil
	}
	if err := writeState(app.statePath, *app.staged); err != nil {
		return nil, err
	}
	app.state = *app.staged
	app.staged = nil
	filtered := app.pending[:0]
	for _, pending := range app.pending {
		hash := sha256.Sum256(pending)
		if _, committed := app.stagedTxHashes[hex.EncodeToString(hash[:])]; !committed {
			filtered = append(filtered, pending)
		}
	}
	app.pending = filtered
	app.stagedTxHashes = nil
	view := cloneState(app.state)
	valid := app.pending[:0]
	for _, pending := range app.pending {
		tx, err := decodeTransfer(pending)
		if err == nil && applyTransfer(&view, tx) == nil {
			valid = append(valid, pending)
		}
	}
	app.pending = valid
	return &abci.ResponseCommit{}, nil
}

func (app *Application) Query(_ context.Context, req *abci.RequestQuery) (*abci.ResponseQuery, error) {
	app.mu.Lock()
	defer app.mu.Unlock()
	if req.Path != "/account" {
		return &abci.ResponseQuery{Code: CodeInvalidTx, Log: "supported query path: /account"}, nil
	}
	address := string(req.Data)
	if _, err := decodeAddress(address); err != nil {
		return &abci.ResponseQuery{Code: CodeInvalidTx, Log: "invalid account address"}, nil
	}
	account := AccountQuery{
		ChainID: app.state.ChainID,
		Address: address,
		Balance: app.state.Balances[address],
		Nonce:   app.state.Nonces[address],
		Denom:   app.state.Denom,
		Height:  app.state.Height,
	}
	value, err := json.Marshal(account)
	if err != nil {
		return nil, fmt.Errorf("encode account query: %w", err)
	}
	return &abci.ResponseQuery{Key: bytes.Clone(req.Data), Value: value, Height: app.state.Height}, nil
}

func decodeTransfer(raw []byte) (Transfer, error) {
	var tx Transfer
	decoder := json.NewDecoder(bytes.NewReader(raw))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&tx); err != nil {
		return Transfer{}, fmt.Errorf("decode transfer: %w", err)
	}
	if err := decoder.Decode(new(any)); !errors.Is(err, io.EOF) {
		return Transfer{}, errors.New("transfer contains trailing data")
	}
	return tx, nil
}

func applyTransfer(state *appState, tx Transfer) error {
	if state.ChainID == "" || tx.ChainID != state.ChainID {
		return errors.New("transaction chain ID mismatch")
	}
	publicKey, err := base64.StdEncoding.DecodeString(tx.PublicKey)
	if err != nil || len(publicKey) != ed25519.PublicKeySize ||
		base64.StdEncoding.EncodeToString(publicKey) != tx.From {
		return errors.New("invalid sender public key")
	}
	if _, err := decodeAddress(tx.To); err != nil {
		return errors.New("invalid recipient address")
	}
	if tx.From == tx.To || tx.Amount == 0 {
		return errors.New("self-transfer and zero-value transfer are not allowed")
	}
	if state.Nonces[tx.From] == math.MaxUint64 || tx.Nonce != state.Nonces[tx.From]+1 {
		return errors.New("invalid transaction nonce")
	}
	signature, err := base64.StdEncoding.DecodeString(tx.Signature)
	if err != nil || len(signature) != ed25519.SignatureSize ||
		!ed25519.Verify(ed25519.PublicKey(publicKey), transferBytes(tx), signature) {
		return errors.New("invalid transaction signature")
	}
	if state.Balances[tx.From] < tx.Amount {
		return errors.New("insufficient balance")
	}
	if math.MaxUint64-state.Balances[tx.To] < tx.Amount {
		return errors.New("recipient balance overflow")
	}
	state.Balances[tx.From] -= tx.Amount
	state.Balances[tx.To] += tx.Amount
	state.Nonces[tx.From] = tx.Nonce
	return nil
}

func transferBytes(tx Transfer) []byte {
	payload, _ := json.Marshal(transferPayload{
		ChainID: tx.ChainID, From: tx.From, To: tx.To, Nonce: tx.Nonce,
		Amount: tx.Amount, PublicKey: tx.PublicKey,
	})
	return payload
}

func decodeAddress(address string) (ed25519.PublicKey, error) {
	publicKey, err := base64.StdEncoding.DecodeString(address)
	if err != nil || len(publicKey) != ed25519.PublicKeySize ||
		base64.StdEncoding.EncodeToString(publicKey) != address {
		return nil, errors.New("address must be a canonical base64 Ed25519 public key")
	}
	return ed25519.PublicKey(publicKey), nil
}

func cloneState(source appState) appState {
	copyState := appState{
		ChainID:  source.ChainID,
		Denom:    source.Denom,
		Height:   source.Height,
		Balances: make(map[string]uint64, len(source.Balances)),
		Nonces:   make(map[string]uint64, len(source.Nonces)),
		AppHash:  bytes.Clone(source.AppHash),
	}
	for address, balance := range source.Balances {
		copyState.Balances[address] = balance
	}
	for address, nonce := range source.Nonces {
		copyState.Nonces[address] = nonce
	}
	return copyState
}

func hashState(state appState) []byte {
	addresses := make([]string, 0, len(state.Balances))
	for address := range state.Balances {
		addresses = append(addresses, address)
	}
	sort.Strings(addresses)
	accounts := make([]Account, 0, len(addresses))
	for _, address := range addresses {
		accounts = append(accounts, Account{Address: address, Balance: state.Balances[address], Nonce: state.Nonces[address]})
	}
	payload, _ := json.Marshal(struct {
		ChainID  string    `json:"chain_id"`
		Denom    string    `json:"denom"`
		Height   int64     `json:"height"`
		Accounts []Account `json:"accounts"`
	}{state.ChainID, state.Denom, state.Height, accounts})
	hash := sha256.Sum256(payload)
	return hash[:]
}

func validateStoredState(state appState) error {
	if state.Height < 0 || state.ChainID == "" || state.Denom != NativeDenom || state.Balances == nil || state.Nonces == nil {
		return errors.New("invalid persisted state fields")
	}
	if !bytes.Equal(state.AppHash, hashState(state)) {
		return errors.New("persisted application hash does not match state")
	}
	for address := range state.Balances {
		if _, err := decodeAddress(address); err != nil {
			return fmt.Errorf("invalid stored account: %w", err)
		}
	}
	for address := range state.Nonces {
		if _, exists := state.Balances[address]; !exists {
			return errors.New("nonce exists for unknown account")
		}
	}
	return nil
}

func writeState(path string, state appState) error {
	data, err := json.Marshal(state)
	if err != nil {
		return fmt.Errorf("encode app state: %w", err)
	}
	temp, err := os.CreateTemp(filepath.Dir(path), ".app-state-*.tmp")
	if err != nil {
		return fmt.Errorf("create app state temp file: %w", err)
	}
	tempPath := temp.Name()
	defer os.Remove(tempPath)
	if err := temp.Chmod(0o600); err != nil {
		_ = temp.Close()
		return fmt.Errorf("protect app state: %w", err)
	}
	if _, err := temp.Write(data); err != nil {
		_ = temp.Close()
		return fmt.Errorf("write app state: %w", err)
	}
	if err := temp.Sync(); err != nil {
		_ = temp.Close()
		return fmt.Errorf("sync app state: %w", err)
	}
	if err := temp.Close(); err != nil {
		return fmt.Errorf("close app state: %w", err)
	}
	if err := os.Rename(tempPath, path); err != nil {
		return fmt.Errorf("persist app state: %w", err)
	}
	return nil
}

func (app *Application) Close() error {
	return nil
}
