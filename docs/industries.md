# Industries and roles

WoWok is horizontal infrastructure: the same primitives serve many commerce patterns. What changes between industries is the **workflow**, the **rules**, and the **business knowledge** the AI uses — not the underlying trust model.

## Who it serves

### By role

| Role | Primary question | What WoWok gives them |
|------|------------------|-----------------------|
| **Merchant / provider** | How do I sell safely without a platform taking my margin? | A storefront, workflow, settlement rules, and customer relationship they own |
| **Customer / buyer** | How do I know this provider will deliver? | Inspectable commitments, verifiable history, escrowed settlement, and a dispute path |
| **Supplier** | How do I respond to demand and get paid? | A way to present an offer, fulfill a sub-order, and confirm settlement |
| **Collaborator** | What am I allowed to do in this process? | Delegated authority with evidence requirements |
| **Arbitrator** | How do I resolve a dispute defensibly? | A neutral venue, published voting rules, and verifiable evidence |
| **Developer** | How do I build on this? | An MCP server, a TypeScript SDK, and role-based skills |

### By industry

WoWok ships with configurable knowledge for six industries and can be extended:

| Industry | Typical patterns |
|----------|------------------|
| **Retail** | Listings, inventory or pre-order, shipping, returns, reviews |
| **Freelance services** | Scoped work, milestones, acceptance, revisions, payouts |
| **Rental** | Availability, deposits, check-in/check-out, damage handling |
| **Education** | Courses, cohorts, access windows, completion certificates |
| **Travel** | Bookings, itineraries, sub-suppliers, weather or schedule dependencies |
| **Subscription** | Recurring access, membership tiers, renewal and cancellation |

The same primitives also support crowdfunding, group buying, delivery and errands, licensing and royalties, bug bounties, and multi-party procurement.

## Personalization

WoWok is not a one-size-fits-all platform. Two local mechanisms let a business teach the AI how it operates.

### Industry packs

An **industry pack** is a distributable unit of business knowledge: object shape, matching rules, role personas, dispute and compliance rules, and an operating playbook. A merchant can:

- adopt a built-in industry default;
- customize it with their own pricing, compliance, and negotiation rules;
- scaffold a pack for a new industry;
- reset to the pristine template at any time.

Industry packs are local capabilities. They shape how the AI reasons; they do not change the chain by themselves.

### Personas

A **persona** is the AI's understanding of an account and its stance:

- **Long-term** — identity, region, languages, stable preferences, red lines.
- **Current** — the strategy and requirements for this negotiation or period.

Priority runs from system defaults, through industry defaults, to the account, with the current layer overriding the long-term layer. Personas are user-controlled and subject to confirmation gates when persisted.

## How to get current industry support

The set of built-in templates and industry packs changes over time. Do not rely on a static list in this repository.

Ask the running MCP server:

```
industry_pack_operation   → list modes, recommend an industry, inspect a pack
schema_query              → retrieve the current schema for any operation
```

→ [MCP server](mcp.md) · [Where the truth lives](reference/README.md)
