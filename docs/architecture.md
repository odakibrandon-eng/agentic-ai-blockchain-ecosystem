# Agentic ecosystem architecture

## Repository baseline

This is the standalone repository for the agentic AI and blockchain platform.
The Wizard's Wake browser adventure is maintained in a different repository.
The repository contains a responsive Veyra frontend preview and a
CometBFT-based local development chain. It does not yet include an application
server, database, identity provider, or live integration credentials.

## Target system

The platform is a modular application backed by an independent application
chain. Browser and native clients are untrusted presentation layers; policy,
identity, agent execution, and integration credentials stay in server-side
trust boundaries.

```text
Web / mobile / desktop clients
        | HTTPS, WebSocket
API gateway and session service
        |-------------------------------|
Agent orchestrator                 User/policy service
  | plans, tool allowlist             | approvals, limits, revocation
  | encrypted-memory interface        |
  +-- connector broker ---------------+
  | OAuth providers, device gateways, notification service
        |
Application database + encrypted memory store + KMS

Chain client
        |
Independent agent-chain validators
  identity / agent registry / permissions / settlement / audit
        |
Explorer, validator and developer APIs
```

### Service boundaries

- **Clients:** responsive web application and permission-scoped companion
  applications. Clients never receive exchange credentials or server signing
  keys. Device access is mediated by operating-system permissions and can be
  revoked locally and remotely.
- **Identity and sessions:** passkey/MFA-capable authentication, short-lived
  sessions, recovery controls, and a mapping from a user account to a
  decentralized identity. Registration provisions an agent only after the
  account and recovery state are established.
- **Agent runtime:** converts user requests into typed plans, runs only
  allowlisted tools, records outcomes, and checks policy before each side
  effect. Untrusted web, email, and document content is data, never authority.
  Sensitive actions require a user approval bound to the exact action and
  limits; emergency revocation stops queued work.
- **Memory:** application data is isolated by user and encrypted with
  envelope encryption. Key-encryption keys belong in a KMS or supported
  hardware-backed store, not the application database. Memory export and
  deletion are explicit user operations.
- **Connectors:** a broker uses official OAuth/API flows, stores provider
  refresh tokens only in a secrets manager, scopes access narrowly, and
  separates read operations from financial writes. No raw bank credentials or
  user private keys are stored by the application.
- **Chain:** an independent chain owns its chain ID, validator set, native
  asset, account state, signed transactions, and block history. On-chain
  identity and agent records contain public references and authorization
  state, not personal memory or provider secrets. A production network needs
  multi-validator Byzantine-fault-tolerant consensus and audited contract
  execution; the current four-validator network is a local development
  network, not an independently operated public chain. Its CometBFT ABCI
  application supports native-unit transfers and account queries, but not
  smart contracts, agent identity, or on-chain permissions.
- **Operations:** structured audit events, metrics, backups, key rotation,
  incident response, and reproducible validator deployment are cross-cutting
  requirements. Financial and device integrations remain disabled until
  their provider-specific sandbox and security reviews are complete.

## Data and authorization flow

1. A user authenticates and receives a server-side account and agent record.
2. A natural-language request is converted into a typed plan with tool inputs,
   expected effects, and resource limits.
3. The policy service rejects ungranted scopes and determines whether an
   explicit, action-specific approval is required.
4. The connector or device gateway performs the approved operation using
   narrowly scoped credentials. It returns a result which is checked and
   presented to the user.
5. An audit event records actor, policy decision, approval reference, and
   outcome. On-chain writes are reserved for public identity, permissions,
   settlement, and verifiable audit commitments.

Agents cannot hold unrestricted funds or device access. Transactions have
per-action and rolling limits, destination controls, expiry, nonce protection,
and explicit confirmation for sensitive or high-value effects.

## Incremental delivery

1. **Local chain core (implemented):** deterministic ABCI state machine,
   native-unit transfers, Ed25519 signatures, nonce checks, account queries,
   and per-validator state persistence.
2. **Local consensus network (implemented for development):** four local
   CometBFT validators with a shared genesis and a script for initialization,
   startup, status, and shutdown. This validates basic consensus and
   transaction replication, not independent validator operations.
3. **Production chain:** operate validators under independent control, specify
   upgrades, fees, state migration, contract execution, governance, testnet
   operations, and independent audits before handling value.
4. **Identity and authentication:** user sessions, recovery, decentralized
   identity registry, and idempotent agent provisioning.
5. **Agent foundation:** typed task plans, policy enforcement, approval
   requests, encrypted per-user memory, cancellation, and audit events.
6. **Automation and clients:** durable scheduling, notifications, and
   operating-system permission-based companion clients.
7. **Financial and agent economy:** sandbox-first official connectors,
   controlled settlement, agent discovery, and contract-backed agreements.
8. **Production readiness:** threat modeling, security review, load and
   recovery testing, validator decentralization, runbooks, and operational
   ownership.

Each milestone must have its own tests and documented limits. A local chain,
test fixture, or sandbox connector must never be represented as a public
production network or live provider integration.

## Current milestone limits

`platform/chain` uses CometBFT v0.40.1 and a deterministic Go ABCI
application. The local devnet runs four validators on one host, uses
Ed25519-signed transfers, and replicates account state through BFT consensus.
It is not a public or production network: validators are not independently
operated, and the chain has no smart contracts, identity registry, wallet
recovery, production key custody, or external financial integrations. Local
validator and faucet keys are development secrets, not user wallets.
