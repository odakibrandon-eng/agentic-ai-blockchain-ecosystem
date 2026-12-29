#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
CHAIN_DIR=$(dirname "$SCRIPT_DIR")
DATA_DIR=${VEYRA_DEVNET_DIR:-"$CHAIN_DIR/.localnet"}
NODE_DIR="$DATA_DIR/nodes"
WAKE_BIN="$DATA_DIR/bin/wake-chain"
COMETBFT_BIN=${COMETBFT_BIN:-cometbft}
CHAIN_ID=veyra-local-1
P2P_BASE=27656
ABCI_BASE=28658

usage() {
  echo "usage: devnet.sh <init|up|status|down>" >&2
  exit 2
}

require_cometbft() {
  if ! command -v "$COMETBFT_BIN" >/dev/null 2>&1; then
    echo "CometBFT binary not found. Install v0.40.1 and set COMETBFT_BIN if needed." >&2
    exit 1
  fi
}

build_wake_chain() {
  mkdir -p "$DATA_DIR/bin"
  (cd "$CHAIN_DIR" && go build -o "$WAKE_BIN" ./cmd/wake-chain)
}

init_net() {
  require_cometbft
  if [ -e "$NODE_DIR/node0/config/genesis.json" ]; then
    echo "Devnet already initialized at $NODE_DIR" >&2
    exit 1
  fi
  build_wake_chain
  mkdir -p "$DATA_DIR"
  "$COMETBFT_BIN" testnet --v 4 --o "$NODE_DIR" --starting-ip-address 127.0.0.1
  wallet_output=$("$WAKE_BIN" keygen --out "$DATA_DIR/faucet.key")
  faucet_address=$(printf '%s\n' "$wallet_output" | sed -n 's/^address: //p')
  if [ -z "$faucet_address" ]; then
    echo "Failed to create faucet address" >&2
    exit 1
  fi
  export NODE_DIR CHAIN_ID faucet_address COMETBFT_BIN P2P_BASE ABCI_BASE
  python3 - <<'PY'
import json
import os
import pathlib
import re
import subprocess

node_root = pathlib.Path(os.environ["NODE_DIR"])
chain_id = os.environ["CHAIN_ID"]
faucet = os.environ["faucet_address"]
cometbft = os.environ["COMETBFT_BIN"]
nodes = [node_root / f"node{i}" for i in range(4)]
node_ids = []
for node in nodes:
    output = subprocess.check_output(
        [cometbft, "show-node-id", "--home", str(node)],
        text=True,
    )
    node_ids.append(output.strip())

def update_section(text, section, key, value):
    match = re.search(
        rf"(?ms)^(\[{re.escape(section)}\]\s*\n)(.*?)(?=^\[|\Z)",
        text,
    )
    if not match:
        raise RuntimeError(f"missing [{section}] section in CometBFT config")
    body = match.group(2)
    updated, count = re.subn(
        rf"(?m)^(\s*{re.escape(key)}\s*=\s*).+$",
        lambda found: found.group(1) + value,
        body,
        count=1,
    )
    if count != 1:
        raise RuntimeError(f"missing {key} in [{section}] config")
    return text[:match.start(2)] + updated + text[match.end(2):]

for index, node in enumerate(nodes):
    genesis_path = node / "config" / "genesis.json"
    genesis = json.loads(genesis_path.read_text())
    genesis["chain_id"] = chain_id
    genesis["app_state"] = {
        "chain_id": chain_id,
        "native_denom": "uvyr",
        "allocations": {faucet: 1_000_000_000},
    }
    genesis_path.write_text(json.dumps(genesis, indent=2) + "\n")
    genesis_path.chmod(0o600)

    peers = [
        f"{node_ids[peer]}@127.0.0.1:{int(os.environ['P2P_BASE']) + peer}"
        for peer in range(len(nodes))
        if peer != index
    ]
    config_path = node / "config" / "config.toml"
    config = config_path.read_text()
    proxy = f'"tcp://127.0.0.1:{int(os.environ["ABCI_BASE"]) + index}"'
    config, count = re.subn(r'(?m)^proxy_app\s*=\s*".*"$', f"proxy_app = {proxy}", config, count=1)
    if count != 1:
        raise RuntimeError(f"missing proxy_app in {config_path}")
    config = update_section(config, "rpc", "laddr", f'"tcp://127.0.0.1:{26657 + index}"')
    config = update_section(config, "p2p", "laddr", f'"tcp://127.0.0.1:{int(os.environ["P2P_BASE"]) + index}"')
    config = update_section(config, "p2p", "persistent_peers", json.dumps(",".join(peers)))
    config = update_section(config, "p2p", "addr_book_strict", "false")
    config = update_section(config, "p2p", "allow_duplicate_ip", "true")
    config_path.write_text(config)
    config_path.chmod(0o600)
PY
  echo "Initialized four-validator Veyra devnet in $NODE_DIR"
  echo "Faucet address: $faucet_address"
  echo "Faucet private key: $DATA_DIR/faucet.key (local development only)"
}

up() {
  require_cometbft
  if [ ! -f "$NODE_DIR/node0/config/genesis.json" ]; then
    init_net
  fi
  build_wake_chain
  for index in 0 1 2 3; do
    node="$NODE_DIR/node$index"
    for pidfile in "$node/app.pid" "$node/cometbft.pid"; do
      if [ -f "$pidfile" ]; then
        pid=$(cat "$pidfile")
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
          echo "Devnet process already running (see $pidfile)" >&2
          exit 1
        fi
      fi
    done
  done
  for index in 0 1 2 3; do
    node="$NODE_DIR/node$index"
    app_port=$((ABCI_BASE + index))
    rpc_port=$((26657 + index))
    nohup "$WAKE_BIN" app-server --listen "tcp://127.0.0.1:$app_port" --data-dir "$node/app" >"$node/app.log" 2>&1 </dev/null &
    echo "$!" >"$node/app.pid"
    sleep 0.2
    nohup "$COMETBFT_BIN" start --home "$node" >"$node/cometbft.log" 2>&1 </dev/null &
    echo "$!" >"$node/cometbft.pid"
    printf 'Started validator %s (RPC http://127.0.0.1:%s)\n' "$index" "$rpc_port"
  done
  echo "Waiting for all validator RPC endpoints..."
  attempt=0
  while [ "$attempt" -lt 90 ]; do
    ready=0
    for index in 0 1 2 3; do
      rpc_port=$((26657 + index))
      response=$(curl -fsS "http://127.0.0.1:$rpc_port/status" 2>/dev/null) || continue
      height=$(printf '%s' "$response" | jq -r '.result.sync_info.latest_block_height // 0')
      catching_up=$(printf '%s' "$response" | jq -r '.result.sync_info.catching_up')
      if [ "$height" -lt 1 ] || [ "$catching_up" != false ]; then
        continue
      fi
      ready=$((ready + 1))
    done
    if [ "$ready" -eq 4 ]; then
      echo "All four validators have committed blocks and are not catching up."
      status
      return
    fi
    attempt=$((attempt + 1))
    sleep 1
  done
  echo "Devnet failed to become ready; inspect node logs under $NODE_DIR" >&2
  down
  exit 1
}

status() {
  for index in 0 1 2 3; do
    rpc_port=$((26657 + index))
    printf 'validator %s: ' "$index"
    if ! curl -fsS "http://127.0.0.1:$rpc_port/status" | jq -r '.result.sync_info | "height=\(.latest_block_height) catching_up=\(.catching_up)"'; then
      echo "offline"
    fi
  done
}

down() {
  for index in 0 1 2 3; do
    node="$NODE_DIR/node$index"
    for pidfile in "$node/cometbft.pid" "$node/app.pid"; do
      if [ -f "$pidfile" ]; then
        pid=$(cat "$pidfile")
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
          kill "$pid"
        fi
        rm -f "$pidfile"
      fi
    done
  done
  echo "Stopped Veyra local devnet processes."
}

case "${1:-}" in
  init) init_net ;;
  up) up ;;
  status) status ;;
  down) down ;;
  *) usage ;;
esac
