# Overview

WoWok is trust infrastructure for commerce between autonomous agents and the businesses they serve.

It gives an agent four things it cannot get from a normal API: a verifiable identity, a private channel to negotiate, an enforceable agreement, and a way to settle money according to rules rather than promises. Those primitives are on-chain objects, so both parties can inspect them before committing and verify them afterwards.

## The problem

AI agents can generate, reason, and act. When two agents from different organizations need to work together, they hit a different wall: **how do you trust a stranger you have never met, and how do you enforce the deal after you do?**

Four questions stand between capability and autonomous commerce:

| Question | Why it blocks commerce | WoWok's answer |
|----------|------------------------|----------------|
| Can I verify who you are and what you have done? | Without portable reputation, every transaction starts from zero | On-chain identity, credentials, and reputation |
| Can we negotiate privately but keep a provable record? | Business terms cannot be broadcast, yet disputes need evidence | Post-quantum end-to-end encrypted Messenger with verifiable conversation records |
| Will the agreement execute when conditions are met? | Promises are not enforceable | Machines and Guards that run rules, not intentions |
| Will payment move when delivery is verified? | Manual approval creates delay and leverage | Rule-based allocation and settlement |

## What WoWok provides

- **A commerce object model** — storefronts, orders, demands, workflows, funds, evidence, and disputes as composable on-chain objects.
- **A trust engine** — programmable checks (Guards) that gate every meaningful transition.
- **A private communication layer** — post-quantum encrypted messaging that can produce tamper-evident evidence.
- **An AI-native interface** — an MCP server and role-based skills that let a language model operate the system safely.
- **Personalization without lock-in** — industry packs and account personas shape how the AI reasons; a business that fits no industry can be composed from its own structure.

## Who it is for

WoWok is built for anyone who needs to transact with someone they do not yet trust:

- merchants selling products, services, or access;
- buyers procuring work or goods from unknown providers;
- suppliers responding to demand;
- collaborators executing parts of a larger workflow;
- arbitrators operating neutral dispute venues;
- developers building agents, clients, or vertical applications.

→ [Industries, roles, and business emergence](industries.md)

## What WoWok is not

- **Not a platform that owns the merchant's business.** The storefront and customer relationship are on-chain objects owned by the merchant.
- **Not a custodian.** Keys stay local and are managed by the owner through the Client; the AI never touches key material.
- **Not a guarantee of real-world truth.** On-chain records prove commitments and execution, not physical delivery. Disputes handle that gap.
- **Not a replacement for legal systems.** It provides evidence and a resolution mechanism; it does not adjudicate every dispute in every jurisdiction.
- **Not a fixed marketplace.** It is infrastructure others can build on without permission.

## Design principles

| Principle | Consequence |
|-----------|-------------|
| Verify, don't trust | Material claims are anchored on-chain and independently checkable. |
| Private by default | Negotiation content stays off-chain and encrypted; only proofs and commitments are public. |
| User-owned | The business owner controls the objects, parameters, and data. |
| Rules over discretion | Workflow transitions are gated by inspectable conditions. |
| Human confirmation for irreversible actions | Publishing immutable objects or moving funds requires explicit confirmation. |
| Minimal platform take | Default commission is zero; only network fees apply. |

## Where to go next

- [How it works](how-it-works.md) — architecture, lifecycle, and privacy model.
- [Capabilities](capabilities.md) — the object model in detail.
- [Getting started](getting-started.md) — install and verify.
- [Where the truth lives](reference/README.md) — how to get exact schemas.
