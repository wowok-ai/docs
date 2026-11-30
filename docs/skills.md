# Skills

Skills are role-based guidance packages that sit on top of the WoWok MCP server. They tell an AI assistant **how to approach a task safely** — which questions to ask, which checks to run, what to confirm with the user, and what not to do.

They reduce the learning curve of a large tool surface without hiding it: the MCP server remains the source of truth for schemas and current behavior.

## Installation

```bash
npm install -g @wowok/skills
wowok-skills doctor
```

The installer writes skills to every detected AI client and registers the MCP server. See [Getting started](getting-started.md) and [Clients](clients.md).

## Catalog

### Always loaded

| Skill | Purpose |
|-------|---------|
| `wowok-output` | Present WoWok results without losing identity, precision, provenance, or uncertainty |

### Role skills

| Skill | Role | Purpose |
|-------|------|---------|
| `wowok-onboard` | Shared | Turn a new merchant's business intent into a reviewable, buildable service |
| `wowok-order` | Customer | Evaluate a service, buy, track fulfillment, preserve evidence, and pursue a remedy |
| `wowok-provider` | Provider | Design, publish, and operate a service with sound fulfillment and fund flow |
| `wowok-supplier` | Supplier | Respond to a demand, present an offer, fulfill a sub-order, confirm settlement |
| `wowok-collaborator` | Collaborator | Execute assigned workflow steps within delegated authority |
| `wowok-arbitrator` | Arbitrator | Review evidence impartially, issue defensible rulings, administer cases |
| `wowok-machine` | Provider | Design workflows with explicit responsibility, evidence, and failure handling |
| `wowok-market` | Shared | Discover services or demands, assess counterparties, measure market activity |
| `wowok-governance` | Shared | Maintain permissions, funds, and public data after deployment |
| `wowok-messenger` | Shared | Negotiate privately, exchange files, preserve and verify evidence |
| `wowok-planner` | Shared | Convert intent into a dependency-aware, reviewable execution plan |
| `wowok-auditor` | Shared | Read-only pre-publication review of safety, operability, and intent fit |
| `wowok-mcp-bootstrap` | Shared | Recover a missing, unregistered, or unavailable MCP server |

### General assistant skills

Shipped by the same package, not WoWok-specific:

| Skill | Purpose |
|-------|---------|
| `file-analysis` | Locate, extract, and analyze documents and workspace files with traceable claims |
| `data-analysis` | Exact computation on CSV, JSON, and TSV data in a sandbox |
| `web-research` | Real-time web search and fetch with source discipline |

## Loading modes

| Mode | Skills | Behavior |
|------|--------|----------|
| **Always** | `wowok-output` | Metadata is always present so results are rendered consistently |
| **On-demand** | All others | The client selects a skill when its description matches the task |

## What skills do not do

- They **do not grant authority**. On-chain Permission, named operators, and Guard rules decide what may happen.
- They **do not replace runtime schemas**. Always retrieve current parameters from the MCP server.
- They **do not move money or publish objects** without the normal confirmation gates.
- They **do not override user instructions** or the configured persona.

## CLI reference

| Command | Purpose |
|---------|---------|
| `wowok-skills list` | List installed skills |
| `wowok-skills get <name>` | Show a skill's details |
| `wowok-skills role <role>` | List skills by role |
| `wowok-skills recommend <intent>` | Recommend skills for an intent |
| `wowok-skills doctor` | Diagnose installation and registration |
| `wowok-skills targets` | Print supported client identifiers |
| `wowok-skills init` | Install into the current project |
| `wowok-skills init --target <id>` | Install for one client |
| `wowok-skills uninit` | Remove project skills |
| `wowok-skills referrer <address>` | Save a reward referrer |

## Project installation

To share a consistent setup with a team, install into the repository and commit the result:

```bash
cd your-project
wowok-skills init
```

The whole team then receives the same skill pack and MCP configuration.

## Source

- Repository: [github.com/wowok-ai/skills](https://github.com/wowok-ai/skills)
- Package: [npm: @wowok/skills](https://www.npmjs.com/package/@wowok/skills)

## Next

- [MCP server](mcp.md) — the interface the skills guide.
- [Clients](clients.md) — supported clients and paths.
- [Trust and security](trust-and-security.md) — authority and confirmation boundaries.
