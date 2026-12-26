# MCP server

The WoWok MCP server (`@wowok/agent-mcp`) is the bridge between an AI client and the WoWok network. It exposes **one MCP tool named `wowok`**; every capability is a sub-tool invoked through it.

Because the interface changes frequently, this page explains the model and the operating rules — not the full schema. Retrieve exact schemas from the running server.

## Why a single tool

A single entry point gives the model a stable contract and lets the server evolve its sub-tools without forcing every client to reconfigure. The call shape is:

```json
{
  "tool": "<sub-tool name>",
  "data": { }
}
```

The server validates the payload against the sub-tool's current schema, applies safety rules, executes, and returns a structured result.

## Discovery protocol

Do not hard-code schemas. Ask the server:

| Question | Call |
|----------|------|
| What sub-tools exist? | `schema_query` with `action='list_operations'` |
| What is the schema for this sub-tool? | `schema_query` with `action='get'` and the sub-tool name |
| What does this protocol constant mean? | `wowok_buildin_info` |
| What objects exist on-chain? | `query_toolkit`, `onchain_table_data` |
| What changed recently? | `onchain_events`, `monitor_events` |
| What do the error codes mean? | The structured error returned by the call, plus `schema_query` |

This is the intended workflow. Static documentation must not be used as a parameter reference.

## Sub-tool groups

| Group | Representative sub-tools | Purpose |
|-------|--------------------------|---------|
| **On-chain objects** | `onchain_operations` | Create, update, and operate services, machines, orders, guards, allocations, treasuries, repositories, arbitrations, and more |
| **Order rails** | `refund_order`, `settle_order`, `settle_sweep` | Execute multi-step order settlement and refund paths as single calls |
| **Identity and local state** | `account_operation`, `local_mark_operation`, `local_info_operation` | Account metadata, local names, private data, history, and cache — never key material |
| **Communication** | `messenger_operation` | Send and receive encrypted messages; manage contacts |
| **Files and evidence** | `wip_file`, `guard2file`, `machineNode2file` | Create and verify WIP commitments; export guard and workflow artifacts |
| **Query and monitoring** | `query_toolkit`, `onchain_table_data`, `onchain_events`, `monitor_events`, `monitor_subscription` | Read state, traverse relationships, watch changes |
| **Business context** | `industry_pack_operation`, `persona_operation`, `config_operation`, `strategy_review_operation` | Personalize the AI's knowledge and runtime behavior |
| **Planning and audit** | `evaluation_operation`, `workspace_operation`, `workflow_operation`, `benchmark_migration_operation` | Compose, plan, audit, and compare deployments |
| **Goals and tasks** | `goal_operation`, `todo_operation`, `wowok_task`, `ask_user` | Multi-step execution and user interaction |
| **Cross-chain** | `bridge_operation` | Move supported assets between WoWok and EVM networks |
| **Diagnostics** | `schema_query`, `wowok_buildin_info`, `post_deploy_check`, `wowok_upgrade_status` | Self-description, protocol info, post-deployment checks, version status |

The authoritative list is whatever `schema_query` returns. Names and counts change between releases.

## Operating rules

### Key isolation

The MCP surface is structurally blind to private keys. No sub-tool accepts, returns, or logs key material; signing happens on the local surface inside the client. The AI cannot export, request, or even view a private key — key creation, import, backup, and deletion are owner operations performed through the Client only.

### Network selection

Never guess or hardcode a network. Omit the network field unless the user explicitly names a different one; the runtime stamps the account's current network and echoes it in the response. If a call targets a different network than the session, the server pauses for confirmation.

### Fund safety

- Amounts are validated against the target object's immutable token type.
- A mismatch is blocked **before** execution.
- Unresolvable token precision is blocked rather than guessed.
- Display-format amounts are converted using the token's own decimals.

### Confirmation gates

Irreversible or value-moving actions require explicit confirmation:

- publishing immutable objects;
- moving or allocating funds;
- persisting AI configuration changes;
- writing to guarded repositories.

The AI may prepare and explain an action; the owner confirms it.

### Machine design constraints

A workflow transition is single-operator locked: a forward contributes its weight at most once. A transition requiring more than one contributor needs one distinct forward per contributor. The server flags designs that can never reach their threshold.

### Immutability

Publishing a Machine or a Guard is a one-way door. Business constants baked into the object freeze with it. Changing them later usually means publishing new objects and re-linking dependents. Finalize mutable parameters first.

### Results

Every result is structured and includes:

- what happened;
- the affected objects and identifiers;
- the effective network;
- any warnings, disclosures, or follow-up actions;
- an error classification with a recovery hint when something fails.

## Installation

```bash
npm install -g @wowok/agent-mcp
```

Manual MCP registration:

```json
{
  "mcpServers": {
    "wowok": {
      "command": "npx",
      "args": ["-y", "@wowok/agent-mcp"]
    }
  }
}
```

**Requirements:** Node.js 22.5 or newer (the SDK itself requires Node.js 22+).

## When to use skills instead

The MCP server tells the model **what it can call**. Skills tell it **how to approach a task**. For anything beyond a single lookup, install the skills:

```bash
npm install -g @wowok/skills
```

→ [Skills](skills.md)

## Source

- Package: [npm: @wowok/agent-mcp](https://www.npmjs.com/package/@wowok/agent-mcp)
- Version: check `wowok_upgrade_status` or the npm package page.

## Next

- [Where the truth lives](reference/README.md) — the discovery procedure in detail.
- [SDK](sdk.md) — programmatic access without an AI client.
- [Trust and security](trust-and-security.md) — safety boundaries.
