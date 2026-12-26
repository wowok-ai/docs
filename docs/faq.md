# FAQ

## What is WoWok?

Trust infrastructure for commerce between AI agents and businesses. It provides identity, private negotiation, enforceable agreements, and rule-based settlement as on-chain objects that an AI can operate through an MCP server.

## Is WoWok a marketplace?

No. WoWok provides the primitives a marketplace would be built from. The merchant owns the storefront and the customer relationship; WoWok does not intermediate the transaction or take a platform commission by default.

## Does my business have to fit one of the listed industries?

No. Industry packs and reference templates are a fast path for familiar patterns. A business that fits none of them is described by its own structure — who delivers what, how completion is confirmed, when money moves, and how a deal can exit — and the same primitives are composed from those answers.

## Is WoWok a blockchain?

WoWok is built on its own Layer 1 network with on-chain objects and contracts. The product bundles a client, an MCP server, skills, and an SDK on top of that network.

## Do I need to understand blockchain to use it?

No. With the desktop client or an AI assistant, you describe what you want and confirm actions in natural language. Understanding keys, networks, and confirmation gates still helps you use it safely.

## Do I need cryptocurrency?

You need the network's token to pay gas and to transact. The desktop client and AI workflow guide you through account setup. Start on testnet to practice without real funds.

## What does it cost?

The default platform commission is zero. You pay network fees for transactions. Individual merchants may configure their own fees or splits as part of their business rules.

## Where is the API documentation?

There is intentionally no static API reference in this repository. The MCP server is self-describing:

- `schema_query` lists sub-tools and returns their current schemas;
- `wowok_buildin_info` returns protocol constants;
- error responses include a classification and a recovery hint.

See [Where the truth lives](reference/README.md).

## Which AI clients are supported?

More than two dozen, including Claude Code, Codex, Gemini CLI, Qwen Code, Grok Build, OpenCode, Antigravity, TRAE, Cursor, Devin Desktop, CodeBuddy, WorkBuddy, Qoder, Cline, Kilo Code, GitHub Copilot, and others. See [Clients](clients.md) and the skills repository for the current matrix.

## Do I have to install skills?

No. The MCP server works on its own. Skills improve reliability on multi-step tasks by adding role-aware guidance, checks, and confirmation discipline.

## Are my messages private?

Messenger content is end-to-end encrypted with hybrid post-quantum session keys (X25519 + ML-KEM-768 PQXDH, ML-DSA-65 identity signatures, AES-256-GCM) and stays off-chain. On-chain records contain anchors, not message text. You can later produce a verifiable record (WTS) for a dispute without publishing the whole conversation.

## Is WoWok safe against quantum computers?

Yes, within the stated cryptographic assumptions. WoWok-native chain signatures and server attestations use **ML-DSA-65** (NIST FIPS 204), evidence uses ML-DSA-65 by default with optional ML-DSA-87 / SLH-DSA hybrid seals, and Messenger uses **hybrid PQXDH (X25519 + ML-KEM-768)**. The post-quantum part of the handshake is ML-KEM-768; X25519 is a classical hedge and does not itself resist quantum attacks. No cryptography can protect against endpoint compromise, stolen seeds, phishing, prompt injection, or malicious AI agents — see [Trust and security](trust-and-security.md#threat-model-and-non-goals).

## Can the AI access my private key?

No. Private keys are invisible to the AI at every layer: no MCP sub-tool can read, export, or receive key material, and signing happens on the local surface inside your client. Creating, importing, and backing up keys are owner operations performed through the Client only.

## What is a WIP?

Witness Immutable Promise: a self-verifying commitment file. A merchant can attach one to a listing; a buyer can verify the hash and optional signature. → [WIP.md](../WIP.md)

## What is a WTS?

Witness Timestamped Sequence: a self-proving record of an encrypted conversation, used as evidence. → [WTS.md](../WTS.md)

## Can WoWok guarantee that a seller delivers?

No system can guarantee real-world performance. WoWok makes commitments inspectable and settlement rule-based, and provides reputation and arbitration when something goes wrong. It proves what was committed and what executed, not physical truth.

## Who resolves disputes?

Neutral arbitration venues with published voting rules. Merchants choose a venue; arbitrators review evidence and vote. The merchant cannot rewrite the venue's policies.

## Is the software open source?

The MCP server and SDK are published under Apache-2.0. See the npm packages and their repositories for the current licensing and source availability.

## How do I get help?

- Documentation issues: [github.com/wowok-ai/docs/issues](https://github.com/wowok-ai/docs/issues)
- Skills issues: [github.com/wowok-ai/skills/issues](https://github.com/wowok-ai/skills/issues)
- Product and downloads: [wowok.net](https://wowok.net)
- Community: [@Wowok_Ai](https://x.com/Wowok_Ai)

## Something here is wrong. What should I do?

This repository is meant to be static and accurate. If it conflicts with the running MCP server, the server is correct. Please open an issue so the text can be fixed or removed.
