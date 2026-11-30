# Where the truth lives

This repository is deliberately **not** an API reference. Interface details change faster than documentation can track, and a stale schema is worse than no schema. Use the following sources in order.

## Authority order

```
Deployed chain contracts
        │  final authority on object semantics and fund flow
        ▼
Running MCP server
        │  authoritative for tool names, parameters, errors, constants
        ▼
Published npm packages
        │  release boundary for MCP server, SDK, and skills
        ▼
Skills repository
        │  authoritative for guided workflows and role behavior
        ▼
This documentation
        │  authoritative only for static product facts, roles, and links
```

When sources disagree, the higher source wins. If this documentation conflicts with the running server, the documentation is wrong.

## Step 1 — Connect

Install and register the MCP server, or use the desktop client.

```bash
npm install -g @wowok/agent-mcp
```

→ [Getting started](../getting-started.md) · [MCP server](../mcp.md)

## Step 2 — Discover the sub-tools

Ask the server for the current list:

```
schema_query  action='list_operations'
```

This returns the sub-tool names and their schemas. Do not assume a name or count from any external page.

## Step 3 — Retrieve a specific schema

```
schema_query  action='get'  name='<sub-tool>'
```

For action-based sub-tools, the schema enumerates valid actions. The tool description also lists the actions it supports, so the model can learn the surface without guessing.

## Step 4 — Read protocol constants

```
wowok_buildin_info
```

Use this for protocol-level values such as constants, enums, and network metadata.

## Step 5 — Inspect live state

| Need | Sub-tool |
|------|----------|
| Objects, balances, profiles | `query_toolkit` |
| Dynamic table data | `onchain_table_data` |
| Event history and live changes | `onchain_events`, `monitor_events` |
| Relationship graph | `query_toolkit` graph evaluation |

## Step 6 — Interpret errors

A failed call returns a structured error with:

- a classification;
- the affected operation;
- a recovery hint;
- relevant identifiers.

Start from the recovery hint. If it references a schema or constant, retrieve it with the steps above. Do not search this repository for error codes — they are not reproduced here.

## Step 7 — Check versions

```
wowok_upgrade_status
```

Use it to confirm the server version before relying on a behavior you observed elsewhere.

## What this repository is for

Use these pages for:

- the mission and product model;
- roles, industries, and capabilities;
- installation paths and supported clients;
- the skill catalog and what each skill is for;
- security boundaries and confirmation rules;
- canonical links.

Do not use them for:

- exact parameter names or required fields;
- error codes;
- operation names that may have changed;
- object layouts or contract signatures;
- reward amounts or eligibility rates;
- the number of tools, skills, or templates.

## Reporting drift

If a page here contradicts the running system, open an issue:

- [github.com/wowok-ai/docs/issues](https://github.com/wowok-ai/docs/issues)

Include the server version, the call you made, and the observed result. Drift reports are treated as documentation bugs.

## Related sources

| Source | Use |
|--------|-----|
| [MCP package](https://www.npmjs.com/package/@wowok/agent-mcp) | Server release notes and version |
| [SDK package](https://www.npmjs.com/package/@wowok/wowok) | TypeScript API and types |
| [Skills repository](https://github.com/wowok-ai/skills) | Guided workflows and client matrix |
| [Documentation repository](https://github.com/wowok-ai/docs) | Static product facts and links |
| [wowok.net](https://wowok.net) | Official product pages |
