package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"math"
	"os"
	"os/signal"
	"syscall"
	"time"

	abciServer "github.com/cometbft/cometbft/abci/server"
	rpcclient "github.com/cometbft/cometbft/rpc/client/http"
	"github.com/cometbft/cometbft/types"
	"github.com/odakibrandon-eng/agentic-ai-blockchain-ecosystem/platform/chain/internal/chainapp"
	"github.com/odakibrandon-eng/agentic-ai-blockchain-ecosystem/platform/chain/internal/keys"
)

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "wake-chain:", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	if len(args) == 0 {
		return errors.New("usage: wake-chain <keygen|app-server|account|transfer> [flags]")
	}
	switch args[0] {
	case "keygen":
		flags := flag.NewFlagSet("keygen", flag.ContinueOnError)
		out := flags.String("out", "", "private key output file (created with mode 0600)")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *out == "" {
			return errors.New("--out is required")
		}
		privateKey, err := keys.GeneratePrivateKey()
		if err != nil {
			return err
		}
		if err := keys.WritePrivateKey(*out, privateKey); err != nil {
			return err
		}
		fmt.Println("address:", chainapp.AddressFromPrivateKey(privateKey))
		return nil
	case "app-server":
		flags := flag.NewFlagSet("app-server", flag.ContinueOnError)
		listen := flags.String("listen", "tcp://127.0.0.1:26658", "ABCI socket address; keep private to the local node")
		dataDir := flags.String("data-dir", "", "directory for this validator's application state")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *dataDir == "" {
			return errors.New("--data-dir is required")
		}
		app, err := chainapp.New(*dataDir)
		if err != nil {
			return err
		}
		server, err := abciServer.NewServer(*listen, "socket", app)
		if err != nil {
			return err
		}
		if err := server.Start(); err != nil {
			return fmt.Errorf("start ABCI server: %w", err)
		}
		fmt.Printf("ABCI application listening on %s\n", *listen)
		signals := make(chan os.Signal, 1)
		signal.Notify(signals, os.Interrupt, syscall.SIGTERM)
		<-signals
		signal.Stop(signals)
		if err := server.Stop(); err != nil {
			return fmt.Errorf("stop ABCI server: %w", err)
		}
		return app.Close()
	case "account":
		flags := flag.NewFlagSet("account", flag.ContinueOnError)
		rpcAddress := flags.String("rpc", "http://127.0.0.1:26657", "CometBFT RPC URL")
		address := flags.String("address", "", "base64 Ed25519 public-key address")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *address == "" {
			return errors.New("--address is required")
		}
		client, err := rpcclient.New(*rpcAddress, "/websocket")
		if err != nil {
			return err
		}
		ctx, cancel := context.WithTimeout(context.Background(), 8*time.Second)
		defer cancel()
		result, err := client.ABCIQuery(ctx, "/account", []byte(*address))
		if err != nil {
			return fmt.Errorf("query account: %w", err)
		}
		if result.Response.Code != 0 {
			return fmt.Errorf("account query rejected: %s", result.Response.Log)
		}
		var account chainapp.AccountQuery
		if err := json.Unmarshal(result.Response.Value, &account); err != nil {
			return fmt.Errorf("decode account query: %w", err)
		}
		return json.NewEncoder(os.Stdout).Encode(account)
	case "transfer":
		flags := flag.NewFlagSet("transfer", flag.ContinueOnError)
		rpcAddress := flags.String("rpc", "http://127.0.0.1:26657", "CometBFT RPC URL")
		senderPath := flags.String("sender-key", "", "sender Ed25519 private key")
		recipient := flags.String("to", "", "recipient base64 Ed25519 address")
		amount := flags.Uint64("amount", 0, "amount in native atomic units")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *senderPath == "" || *recipient == "" || *amount == 0 {
			return errors.New("--sender-key, --to and a positive --amount are required")
		}
		privateKey, err := keys.ReadPrivateKey(*senderPath)
		if err != nil {
			return err
		}
		sender := chainapp.AddressFromPrivateKey(privateKey)
		client, err := rpcclient.New(*rpcAddress, "/websocket")
		if err != nil {
			return err
		}
		ctx, cancel := context.WithTimeout(context.Background(), 12*time.Second)
		defer cancel()
		accountResult, err := client.ABCIQuery(ctx, "/account", []byte(sender))
		if err != nil {
			return fmt.Errorf("query sender account: %w", err)
		}
		if accountResult.Response.Code != 0 {
			return fmt.Errorf("sender account query rejected: %s", accountResult.Response.Log)
		}
		var account chainapp.AccountQuery
		if err := json.Unmarshal(accountResult.Response.Value, &account); err != nil {
			return fmt.Errorf("decode sender account: %w", err)
		}
		if account.ChainID == "" {
			return errors.New("connected node has no initialized Veyra chain")
		}
		if account.Nonce == math.MaxUint64 {
			return errors.New("sender nonce is exhausted")
		}
		tx, err := chainapp.SignTransfer(privateKey, account.ChainID, *recipient, account.Nonce+1, *amount)
		if err != nil {
			return err
		}
		result, err := client.BroadcastTxSync(ctx, types.Tx(tx))
		if err != nil {
			return fmt.Errorf("broadcast transfer: %w", err)
		}
		if result.Code != 0 {
			return fmt.Errorf("node rejected transfer: %s", result.Log)
		}
		fmt.Printf("accepted to node mempool; tx hash %X. This is not a block confirmation.\n", result.Hash)
		return nil
	default:
		return fmt.Errorf("unknown command %q; expected keygen, app-server, account, or transfer", args[0])
	}
}
