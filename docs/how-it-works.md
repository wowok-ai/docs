# How it works

WoWok separates **facts** (what happened on-chain), **meaning** (what the parties agreed those facts mean), and **intent** (what an agent wants to achieve). The separation is what makes autonomous commerce both verifiable and usable.

## Three layers

### Layer 1 — Facts

Immutable, shared records that anyone can verify.

- **Chain** — the ledger of objects, ownership, permissions, and state transitions.
- **Messenger** — end-to-end encrypted communication with post-quantum session keys. Message content stays off-chain; cryptographic anchors and proofs can be published.

### Layer 2 — Meaning

Rules that turn facts into agreements.

- **Guard** — an inspectable condition set. A transition either satisfies it or it does not.
- **Machine** — a workflow template: nodes, transitions, who may advance them, and what evidence is required.
- **Progress** — the live instance of a Machine for a specific order.
- **Service / Order / Allocation** — the storefront, the purchase, and the rule-based distribution of funds.
- **Arbitration** — a neutral venue with published voting rules for disputes.

### Layer 3 — Intent

The AI-native interface.

- A user states an intent in natural language.
- The agent maps it to on-chain objects and operations.
- The MCP server returns structured results and asks for confirmation before irreversible actions.

## The commerce lifecycle

```
Discover → Review → Negotiate → Order → Deliver → Validate → Release → Settle
```

| Step | What happens | What is verifiable |
|------|--------------|--------------------|
| **Discover** | The buyer finds a service, optionally filtered by credentials and reputation. | Identity, published commitments, history |
| **Review** | The buyer inspects the published commitment and settlement rules. | Commitment hash, Guard conditions, allocation split |
| **Negotiate** | The parties agree on scope privately. | Encrypted messages, optional conversation evidence |
| **Order** | The agreement is recorded on-chain; the workflow defines milestones. | Order terms, workflow template, parties |
| **Deliver** | The provider completes work; the workflow advances step by step. | Progress state and transition receipts |
| **Validate** | Each transition is checked against agreed conditions. | Guard evaluation results |
| **Release** | Funds are allocated according to the configured split. | Allocation record and payment receipts |
| **Settle** | The order closes with an audit trail. | Final state, receipts, optional proof |

The exact operations, fields, and error codes for each step are served by the MCP server at runtime. See [Where the truth lives](reference/README.md).

## Commitments and evidence

Two file formats carry off-chain promises into a verifiable form:

- **WIP (Witness Immutable Promise)** — a self-verifying commitment. A SHA-256 hash covers the schema identifier and payload; an optional signature provides non-repudiation. Merchants attach a WIP to a listing so buyers can verify exactly what was promised. → [WIP specification](../WIP.md)
- **WTS (Witness Timestamped Sequence)** — a self-proving conversation record produced by the Messenger. It chains messages with server attestations and Merkle proofs so a third party can verify authenticity, integrity, and order without access to the server or encryption keys. → [WTS specification](../WTS.md)

The practical effect: a dispute can compare **what was promised** (WIP) with **what was said** (WTS) and **what executed on-chain** (receipts and state).

## Privacy and transparency

WoWok resolves the tension between "prove you are trustworthy" and "do not expose everything":

| Mechanism | How it works | What it gives you |
|-----------|--------------|-------------------|
| Private negotiation | Post-quantum E2E encryption; only endpoints hold keys | Confidential terms |
| Verifiable identity | On-chain profile and credentials owned by the account | Portable reputation |
| Self-proving logs | Chained message evidence | Independently verifiable conversations |
| On-chain commitments | Hashes and optional signatures | Tamper-evident product terms |
| Automatic execution | Guard-gated workflow transitions | Agreements that enforce themselves |
| Closed-loop disputes | Off-chain evidence checked against on-chain promises | A path to resolution |

## Composition

Objects are composable. A typical merchant builds:

```
Permission → Service → Machine → Allocation → Guard
```

A typical buyer journey touches:

```
Order → Progress → Guard → Allocation → Arbitration
```

Because every object has explicit ownership and access control, the same primitives can express a simple store, a multi-party procurement workflow, a subscription business, or a dispute venue.

## What the AI does and does not do

The AI:

- translates intent into a plan of on-chain operations;
- retrieves current schemas and facts from the MCP server;
- explains trade-offs and risks;
- prepares transactions and asks for confirmation.

The AI does not:

- hold keys on a remote server;
- see, export, or request private keys — key material is transparent to the AI and managed only by the owner through the Client;
- override Guard conditions;
- move funds without a confirmation gate;
- invent protocol capabilities that the contracts do not provide.

## Next

- [Capabilities](capabilities.md) — the object model.
- [Trust and security](trust-and-security.md) — keys, encryption, and limits.
- [MCP server](mcp.md) — the runtime interface.
