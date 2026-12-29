package chainapp

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/json"
	"os"
	"path/filepath"
	"testing"

	abci "github.com/cometbft/cometbft/abci/types"
)

func TestTransferLifecycleAndRestart(t *testing.T) {
	dir := t.TempDir()
	senderKey := testPrivateKey(t)
	recipientKey := testPrivateKey(t)
	chainID := "veyra-test-1"
	app, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	genesis, err := json.Marshal(Genesis{
		ChainID:     chainID,
		NativeDenom: NativeDenom,
		Allocations: map[string]uint64{Address(senderKey.Public().(ed25519.PublicKey)): 500},
	})
	if err != nil {
		t.Fatal(err)
	}
	initResponse, err := app.InitChain(context.Background(), &abci.RequestInitChain{
		ChainId:       chainID,
		AppStateBytes: genesis,
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(initResponse.AppHash) != 32 {
		t.Fatalf("genesis app hash length = %d, want 32", len(initResponse.AppHash))
	}
	tx, err := SignTransfer(senderKey, chainID, Address(recipientKey.Public().(ed25519.PublicKey)), 1, 125)
	if err != nil {
		t.Fatal(err)
	}
	check, err := app.CheckTx(context.Background(), &abci.RequestCheckTx{Tx: tx})
	if err != nil || check.Code != 0 {
		t.Fatalf("valid transaction check failed: response=%+v err=%v", check, err)
	}
	insert, err := app.InsertTx(context.Background(), &abci.RequestInsertTx{Tx: tx})
	if err != nil || insert.Code != 0 {
		t.Fatalf("valid transaction insertion failed: response=%+v err=%v", insert, err)
	}
	proposal, err := app.ProcessProposal(context.Background(), &abci.RequestProcessProposal{Txs: [][]byte{tx}})
	if err != nil || proposal.Status != abci.ResponseProcessProposal_ACCEPT {
		t.Fatalf("valid proposal rejected: response=%+v err=%v", proposal, err)
	}
	finalized, err := app.FinalizeBlock(context.Background(), &abci.RequestFinalizeBlock{Height: 1, Txs: [][]byte{tx}})
	if err != nil {
		t.Fatal(err)
	}
	if len(finalized.TxResults) != 1 || finalized.TxResults[0].Code != 0 {
		t.Fatalf("unexpected transaction result: %+v", finalized.TxResults)
	}
	if _, err := app.Commit(context.Background(), &abci.RequestCommit{}); err != nil {
		t.Fatal(err)
	}
	accountResponse, err := app.Query(context.Background(), &abci.RequestQuery{
		Path: "/account",
		Data: []byte(Address(recipientKey.Public().(ed25519.PublicKey))),
	})
	if err != nil {
		t.Fatal(err)
	}
	var account AccountQuery
	if err := json.Unmarshal(accountResponse.Value, &account); err != nil {
		t.Fatal(err)
	}
	if account.Balance != 125 || account.Nonce != 0 || account.Height != 1 {
		t.Fatalf("unexpected recipient account: %+v", account)
	}
	replayed, err := app.CheckTx(context.Background(), &abci.RequestCheckTx{Tx: tx})
	if err != nil || replayed.Code == 0 {
		t.Fatalf("replayed transaction was accepted: response=%+v err=%v", replayed, err)
	}
	restarted, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	info, err := restarted.Info(context.Background(), &abci.RequestInfo{})
	if err != nil {
		t.Fatal(err)
	}
	if info.LastBlockHeight != 1 || !bytes.Equal(info.LastBlockAppHash, finalized.AppHash) {
		t.Fatalf("restart state differs: height=%d hash=%x", info.LastBlockHeight, info.LastBlockAppHash)
	}
}

func TestRejectsInvalidProposalAndTamperedState(t *testing.T) {
	dir := t.TempDir()
	senderKey := testPrivateKey(t)
	recipientKey := testPrivateKey(t)
	app, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	genesis, _ := json.Marshal(Genesis{
		ChainID:     "veyra-test-1",
		NativeDenom: NativeDenom,
		Allocations: map[string]uint64{Address(senderKey.Public().(ed25519.PublicKey)): 5},
	})
	if _, err := app.InitChain(context.Background(), &abci.RequestInitChain{
		ChainId: "veyra-test-1", AppStateBytes: genesis,
	}); err != nil {
		t.Fatal(err)
	}
	tx, err := SignTransfer(senderKey, "veyra-test-1", Address(recipientKey.Public().(ed25519.PublicKey)), 1, 6)
	if err != nil {
		t.Fatal(err)
	}
	response, err := app.ProcessProposal(context.Background(), &abci.RequestProcessProposal{Txs: [][]byte{tx}})
	if err != nil || response.Status != abci.ResponseProcessProposal_REJECT {
		t.Fatalf("unfunded transfer proposal was accepted: response=%+v err=%v", response, err)
	}
	path := filepath.Join(dir, stateFileName)
	stateBytes, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	stateBytes[len(stateBytes)/2] ^= 1
	if err := os.WriteFile(path, stateBytes, 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := New(dir); err == nil {
		t.Fatal("expected corrupt persisted state to be rejected")
	}
}

func testPrivateKey(t *testing.T) ed25519.PrivateKey {
	t.Helper()
	_, key, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	return key
}
