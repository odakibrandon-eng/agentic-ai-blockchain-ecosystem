# Veyra Network web preview

The web directory contains a responsive, dependency-free frontend for the
Veyra Network product experience. It includes a marketing landing page,
authentication and onboarding previews, and workspace views for the agent,
wallet, automations, devices, connections, security, and explorer.

## Run locally

From the repository root:

```sh
python3 -m http.server 4174 --directory web
```

Open `http://localhost:4174`.

## Important limits

This is a frontend preview, not a connected application. OAuth, email
authentication, wallet signing, AI requests, agent provisioning, device
permissions, financial APIs, scheduling, and blockchain RPC are not
configured. The UI explicitly marks preview and sample states; no sign-in
form sends or saves email, and wallet controls do not sign or broadcast
transactions. Demo asset figures are illustrative only.

The interface uses in-memory browser state for the onboarding walkthrough,
agent prompt drafts, and automation drafts. Refreshing the page clears that
state. Do not enter passwords, seed phrases, private keys, or real financial
information.
