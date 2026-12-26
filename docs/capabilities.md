# Capabilities

WoWok exposes a set of composable on-chain objects. This page explains what each capability is for and how it is typically used. It deliberately omits field-level schemas, operation names, and error codes — those are served by the running MCP server.

> To get the exact operations and parameters for any capability, ask the MCP server: `schema_query` with `action='list_operations'` or `action='get'`. See [Where the truth lives](reference/README.md).

## Identity and access

| Capability | Purpose | Typical use |
|------------|---------|-------------|
| **Account** | Local identity and key management | Create or import an account; sign transactions |
| **Permission** | Who may perform which operations on an object | Grant staff or collaborators limited authority |
| **Passport** | Verifiable credentials attached to an account | Prove qualifications, memberships, or roles |
| **Personal** | Public on-chain profile | Present identity, contact points, and endorsements |

**Why it matters:** an agent can carry a verifiable identity and history across counterparties instead of starting from zero each time.

## Commerce

| Capability | Purpose | Typical use |
|------------|---------|-------------|
| **Service** | A storefront listing with terms and settlement rules | Sell a product, service, subscription, or access right |
| **Order** | A purchase bound to a service and workflow | Buy, track, and settle a transaction |
| **Demand** | A public request for a service | Post a bounty, tender, or procurement need |
| **Contact** | A public contact point | Let counterparties reach the business |

**Why it matters:** the listing, the purchase, and the request are all first-class objects with explicit terms, not rows in a platform database.

## Workflow

| Capability | Purpose | Typical use |
|------------|---------|-------------|
| **Machine** | A reusable workflow template | Define milestones, transitions, and who may advance them |
| **Progress** | The live execution of a Machine | Track an order through delivery and settlement |
| **Guard** | An inspectable condition set | Gate transitions on payment, evidence, time, credentials, or signatures |

**Why it matters:** agreements become executable. A step advances only when the agreed conditions are satisfied, and anyone can inspect the conditions in advance.

## Capital

| Capability | Purpose | Typical use |
|------------|---------|-------------|
| **Treasury** | A team or project fund | Collect revenue and authorize withdrawals |
| **Allocation** | Rule-based distribution of funds | Split payments among parties, fees, and reserves |
| **Payment** | Payment record | Record settlement flows tied to orders and workflows |
| **Resource** | Metered resource credits | Account for usage-based or consumable entitlements |
| **Reward** | Incentive pools | Fund referrals, reviews, or campaign rewards |
| **Discount** | Discount rules | Publish and apply conditional discounts |

**Why it matters:** money follows the agreement automatically, with a receipt trail.

## Evidence and dispute

| Capability | Purpose | Typical use |
|------------|---------|-------------|
| **Messenger** | End-to-end encrypted, hybrid post-quantum communication (X25519 + ML-KEM-768, ML-DSA-65 signatures) | Negotiate terms, exchange files, collect evidence |
| **Repository** | On-chain structured data | Store records, rosters, and evidence rows |
| **Proof** | Immutable proof objects | Anchor a hash, signature, or Merkle root on-chain |
| **Arbitration** | Neutral dispute resolution venue | File disputes, review evidence, vote under published rules |
| **Engagement** | Credit settlement anchor | Configure a funded pool, liability cap, and independent arbitration venues |

**Why it matters:** private negotiation and public proof coexist. A dispute can rely on verifiable evidence rather than one party's account.

## Data and intelligence

| Capability | Purpose | Typical use |
|------------|---------|-------------|
| **Query toolkit** | Read on-chain objects, balances, and profiles | Inspect a counterparty before transacting |
| **Graph exploration** | Traverse relationships between objects | Understand a business's structure and dependencies |
| **On-chain events** | Watch state changes | Build monitors, alerts, and dashboards |
| **Industry packs** | Distribute industry-specific business knowledge | Teach the AI how a vertical operates |
| **Personas** | Express an account's stance and strategy | Shape how the AI negotiates and recommends |

**Why it matters:** the interface is not a fixed menu. The AI receives structured context and decides how to act within the rules.

## How capabilities compose

A merchant deployment typically builds from identity outward:

```
Account
  └─ Permission
       ├─ Service ── Machine ── Guard
       ├─ Allocation ── Treasury
       ├─ Repository (evidence)
       └─ Messenger (communication)
```

A buyer journey reuses the same objects from the other side:

```
Order ── Progress ── Guard ── Allocation
                     └─ Arbitration (if needed)
```

Because the objects are generic, the same set supports e-commerce, freelance work, rentals, courses, travel bookings, subscriptions, crowdfunding, group buying, and delivery. Industry packs make familiar patterns faster to assemble; they are not required, and a business with no matching vertical uses the same objects.

## Runtime reference

This page describes intent. For the exact surface:

1. Connect an AI client to the WoWok MCP server.
2. Call `schema_query` to list sub-tools and retrieve schemas.
3. Call `wowok_buildin_info` for protocol constants.
4. Use `query_toolkit` and `onchain_table_data` to inspect live objects.

→ [MCP server](mcp.md) · [Where the truth lives](reference/README.md)
