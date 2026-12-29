# Veyra local development chain

The chain uses CometBFT v0.40.1 for BFT consensus and a deterministic Go ABCI
application for balances, Ed25519-signed transfers, nonces, and account
queries. The included devnet runs four validators on one machine; it is for
development and is **not** a public, independently operated, or production
network.

## Requirements

- Go 1.25 or newer
- CometBFT v0.40.1
- `curl`, `jq`, and Python 3

## Start the four-validator devnet

From `platform/chain`, install CometBFT and start the local network:

```sh
GOBIN="$PWD/.localnet/bin" go install github.com/cometbft/cometbft/cmd/cometbft@v0.40.1
COMETBFT_BIN="$PWD/.localnet/bin/cometbft" sh scripts/devnet.sh up
```

The script creates four validator homes, a local faucet, and a shared genesis,
then starts the ABCI applications and consensus nodes. Validator RPC endpoints
are available on `127.0.0.1:26657` through `127.0.0.1:26660`. Check status or
stop the processes with:

```sh
COMETBFT_BIN="$PWD/.localnet/bin/cometbft" sh scripts/devnet.sh status
COMETBFT_BIN="$PWD/.localnet/bin/cometbft" sh scripts/devnet.sh down
```

The faucet's private key is `.localnet/faucet.key`, created with restrictive
file permissions. It is local development material; never use it for real
assets or commit it.

## Create and send a transfer

Create a recipient key and copy the printed address:

```sh
go run ./cmd/wake-chain keygen --out ./recipient.key
```

Submit a signed transfer using the local faucet, replacing the address with
the recipient address printed by `keygen`:

```sh
go run ./cmd/wake-chain transfer \
  --rpc http://127.0.0.1:26657 \
  --sender-key ./.localnet/faucet.key \
  --to '<recipient-address>' \
  --amount 25
```

The CLI reports mempool acceptance, not block confirmation. Query the account
through validator RPC after the transfer is committed:

```sh
go run ./cmd/wake-chain account \
  --rpc http://127.0.0.1:26657 \
  --address '<recipient-address>'
```

Amounts are in native atomic units (`uvyr`). Addresses are base64-encoded
Ed25519 public keys. Private key files are created with mode `0600`; keep all
development keys private and never use them for real funds.

## Verify the chain application

```sh
go test ./...
go test -race ./...
go vet ./...
```

This milestone does not include smart contracts, decentralized identity,
wallet recovery, independently operated validators, production key custody,
or a public network. The local four-validator network does not establish
production security or economic safety. See
[`../../docs/architecture.md`](../../docs/architecture.md) for the architecture
and remaining milestones.
