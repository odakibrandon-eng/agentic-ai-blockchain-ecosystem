# Agentic AI Blockchain Ecosystem

This is the standalone repository for the agentic AI and blockchain project.
It is separate from the Wizard's Wake browser adventure.

The current implementation is the first local development-chain milestone:
a Go command-line tool for a persistent, Ed25519-signed single-validator
ledger. It is not a public or production blockchain. The architecture and
incremental delivery boundaries are documented in
[`docs/architecture.md`](docs/architecture.md).

## Current workspace

- [`platform/chain`](platform/chain/README.md): local development node and
  verification CLI; uses only the Go standard library.
- `docs/architecture.md`: target service boundaries, security posture, and
  roadmap.

## Run the chain tests

```sh
cd platform/chain
go test ./...
go vet ./...
```

Do not use the development chain or its local keys to hold real assets.
Multi-validator consensus, peer networking, smart contracts, application
services, and user-facing agent features are not implemented yet.
