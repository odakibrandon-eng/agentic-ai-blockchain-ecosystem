# Agentic AI Blockchain Ecosystem

This is the standalone repository for the agentic AI and blockchain project.
It is separate from the Wizard's Wake browser adventure.

The current implementation includes a CometBFT-based local development
network: a deterministic ABCI application, Ed25519-signed native transfers,
and a four-validator network for local testing. It is not a public or
production blockchain. The architecture and incremental delivery boundaries are documented in
[`docs/architecture.md`](docs/architecture.md).

**Web preview:** [Veyra Network](https://odakibrandon-eng.github.io/agentic-ai-blockchain-ecosystem/)
is published from [`web/`](web/README.md) with GitHub Pages after the deployment
workflow is merged to `main` and Pages is enabled in the repository settings.

## Current workspace

- [`web`](web/README.md): responsive Veyra product experience with explicit
  preview-only states for unconfigured services.
- [`platform/chain`](platform/chain/README.md): Go blockchain application and
  consensus node.
- `docs/architecture.md`: target service boundaries, security posture, and
  roadmap.

## Run the chain tests

```sh
cd platform/chain
go test ./...
go vet ./...
```

Do not use the development chain or its local keys to hold real assets.
The web preview does not provide production authentication, agent execution,
wallet connectivity, device access, or financial integrations. See each
workspace's README for its current capabilities and limits.
