# Glossary

Definitions are intentionally short. For exact fields and operations, query the MCP server.

## Core concepts

| Term | Definition |
|------|------------|
| **WoWok** | Trust infrastructure for commerce between AI agents and businesses. |
| **MCP** | Model Context Protocol — the standard an AI client uses to call external tools. |
| **Sub-tool** | A capability invoked through the single `wowok` MCP tool. |
| **Skill** | A role-based guidance package installed into an AI client. |
| **Industry pack** | A distributable unit of industry-specific business knowledge, used as a starting point rather than a constraint. |
| **Business emergence** | Building a business structure from a merchant's own delivery, payment, exit, and redress answers instead of inheriting an industry template. |
| **Role** | The effective part an account plays on a specific object and operation; one account can hold several roles at once. |
| **Persona** | The AI's configured understanding of an account's identity and stance. |

## Objects

| Term | Definition |
|------|------------|
| **Account** | A local identity holding an ML-DSA-65 (FIPS 204) post-quantum keypair derived from a 32-byte seed, used to sign transactions. |
| **ML-DSA-65** | Lattice-based post-quantum signature scheme (NIST FIPS 204) used for WoWok chain signatures, Messenger identity/prekeys, and default WIP/WTS evidence seals. High-assurance evidence can additionally use ML-DSA-87 or SLH-DSA. |
| **Permission** | An access-control object defining who may perform which operations. |
| **Passport** | Verifiable credentials attached to an account. |
| **Personal** | A public on-chain profile. |
| **Service** | A storefront listing with terms, workflow, and settlement rules. |
| **Order** | A purchase bound to a service and its workflow. |
| **Demand** | A public request for goods or services. |
| **Machine** | A reusable workflow template of nodes and transitions. |
| **Progress** | The live execution state of a Machine for an order. |
| **Guard** | An inspectable condition set that gates a transition. |
| **Allocation** | A rule-based distribution of funds among recipients. |
| **Treasury** | A fund owned and governed by a team or project. |
| **Reward** | An incentive pool with claim rules. |
| **Discount** | Conditional discount rules attached to a service or workflow. |
| **Resource** | Metered or consumable resource entitlement. |
| **Payment** | A settlement record tied to an order or workflow. |
| **Engagement** | A credit-settlement anchor: funded pool, maximum liability, and allowlisted arbitration venues. |
| **Repository** | On-chain structured data, often used for evidence or rosters. |
| **Proof** | An immutable on-chain anchor for a hash, signature, or root. |
| **Arbitration** | A neutral dispute-resolution venue with published voting rules. |
| **Contact** | A public contact point for a business or account. |
| **Messenger** | The end-to-end encrypted communication channel using hybrid post-quantum PQXDH (X25519 + ML-KEM-768), ML-DSA-65 signatures, AES-256-GCM, and Double Ratchet + SPQR. |

## Evidence formats

| Term | Definition |
|------|------------|
| **WIP** | Witness Immutable Promise — a self-verifying commitment file. → [WIP.md](../WIP.md) |
| **WTS** | Witness Timestamped Sequence — a self-proving conversation record. → [WTS.md](../WTS.md) |
| **Commitment hash** | A hash covering a schema identifier and payload, used to detect tampering. |

## Lifecycle

| Term | Definition |
|------|------------|
| **Forward** | A transition in a workflow that advances the process when conditions are met. |
| **Node** | A state in a workflow. |
| **Threshold** | The combined weight required to advance a transition. |
| **Settlement** | The release and distribution of funds at the end of an order. |
| **Refund rail** | The order-directed path that returns funds. |
| **Dispute** | A formal challenge filed with an arbitration venue. |

## Operations

| Term | Definition |
|------|------------|
| **Confirmation gate** | A mandatory user approval before an irreversible action. |
| **Immutable** | Cannot be edited after publication; a new object is required to change it. |
| **Testnet** | A practice network using non-production funds. |
| **Mainnet** | The production network. |
