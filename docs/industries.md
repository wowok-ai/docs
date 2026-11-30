# Industries, roles, and business emergence

WoWok is horizontal infrastructure: the same primitives serve many commerce patterns. What changes between businesses is the **workflow**, the **rules**, and the **business knowledge** the AI uses — not the underlying trust model.

There are two ways to arrive at a working business:

| Path | Starting point | Best when |
|------|----------------|-----------|
| **Industry knowledge** | A built-in industry pack or reference template | The business resembles a familiar pattern, and speed matters |
| **Business emergence** | The merchant's own answers about delivery, payment, exits, and redress | The arrangement is unusual, multi-party, or has no industry label |

The first is a fast path. The second is the general case.

## Who it serves

### By role

Roles are the unit of value exchange. Each role contributes something and needs something in return; WoWok's job is to keep that exchange inspectable and enforceable.

| Role | Contributes | Seeks | What WoWok provides |
|------|-------------|-------|---------------------|
| **Merchant / provider** | A service, its workflow, and its settlement rules | Predictable revenue without platform margin | A storefront, workflow, settlement rules, and customer relationship they own |
| **Customer / buyer** | Payment, held until conditions are met | Confidence that delivery will happen | Inspectable commitments, verifiable history, escrowed settlement, and a dispute path |
| **Demander** | An open requirement and selection authority | Qualified suppliers and comparable offers | A Demand object whose responses and selection remain auditable |
| **Prospect** | Attention, and a possible order | Enough evidence to decide | Readable terms, pricing, and history before any money moves |
| **Supplier** | Capacity and sub-order fulfillment | Clear sub-order terms and reliable payment | A way to present an offer, fulfill a sub-order, and confirm settlement |
| **Collaborator** | Labor inside another party's workflow | Clear authority, and no blame outside it | Delegated authority with explicit evidence requirements |
| **Arbitrator** | Neutral judgment under published rules | A fee and a defensible case record | A neutral venue, published voting rules, and verifiable evidence |
| **Developer** | Clients, agents, and integrations | A stable protocol surface | An MCP server, a TypeScript SDK, and role-based skills |

Roles are resolved **per object and per operation**, not once per account. The same account can be a merchant on its own service, a customer of someone else's, a supplier responding to a demand, and a collaborator inside another merchant's workflow. WoWok derives the effective role from what the account owns and what the current operation touches.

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

Each row is a starting point, not a boundary. The same primitives also support crowdfunding, group buying, delivery and errands, licensing and royalties, bug bounties, and multi-party procurement.

## Industries are a fast path

An **industry pack** is a distributable unit of business knowledge: object shape, matching rules, role personas, dispute and compliance rules, and an operating playbook.

When a business fits a known pattern, the pack removes the blank-page problem. It gives the agent a vocabulary for proposing milestones, evidence, and settlement splits that are already understood in that market, so a first storefront can be assembled in one conversation instead of from first principles.

It also gives the merchant something to edit rather than something to obey. Pricing, compliance, negotiation style, and review cadence remain the merchant's decisions.

## Business emergence: composing outside the templates

Most real businesses stop matching the template as soon as they gain a second supplier, a deposit, a refund policy, or a collaborator who is also a buyer. WoWok treats those deviations as the normal case.

Instead of asking which industry a business belongs to, WoWok asks what structure the business actually has:

| Question | What it determines |
|----------|--------------------|
| Who delivers what, and how is completion confirmed? | Completion semantics and the evidence a Guard requires |
| When does payment happen, and who controls the funds before completion? | Custody and escrow timing |
| What does each party give and receive? | Value flows beyond the buyer–seller pair |
| Which states can stall, and how does an affected party exit? | Time windows, silence rules, and terminal states |
| Is there a refund, compensation, or dispute path, and are they separate? | Redress rails and the arbitration venue |

Answer those and the agent can compose the storefront, workflow, settlement split, and dispute path without inheriting anyone else's assumptions. A vertical, when one applies, is only a **hint** about common value flows and risks — never a rule that overrides the merchant's answers.

Emergence does not mean unconstrained. The same invariants apply whether a business started from a pack or from a blank page:

- authority is the intersection of what each party was actually granted;
- funds are conserved and released only against evidence;
- every state that holds money has an exit;
- an unknown fact is reported as unknown, not as safe;
- refund and compensation are recorded on separate rails.

## Personalization

WoWok is not a one-size-fits-all platform. Two local mechanisms let a business teach the AI how it operates.

### Industry packs

A merchant can:

- adopt a built-in industry default;
- customize it with their own pricing, compliance, and negotiation rules;
- scaffold a pack for a new industry;
- reset to the pristine template at any time.

Industry packs are local capabilities. They shape how the AI reasons; they do not change the chain by themselves, and they cannot alter ownership, permissions, Guard truth, or fund flow.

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

A business that adopts no pack is still supported. In that case the agent works from the structural questions above and from the account's persona, rather than from an industry default.

→ [MCP server](mcp.md) · [Where the truth lives](reference/README.md)
