# Trust and security

WoWok is designed around verifiable actions rather than institutional guarantees. Its native cryptographic surface is **post-quantum end to end**: signatures, commitments, evidence, and messaging all rest on Falcon-512, a lattice-based signature scheme standardized by NIST as FN-DSA-512 (FIPS 206). This page explains the security model, the boundaries, and what you should do before using real funds.

## Key custody

- Accounts are managed by the client or the user, not by a WoWok server.
- Every account holds a **Falcon-512** keypair stored locally.
- **Private keys are invisible to the AI.** No MCP sub-tool can read, export, or receive key material. The AI operates only through the local signing surface: it proposes actions, the surface signs with Falcon-512, and the private key is never exposed at any point in the call path.
- **Key management is a human operation, performed through the Client.** Creating, importing, backing up, and deleting account keys happen only in the desktop client, under the owner's direct control — never through an AI request.
- Back up account credentials according to your client's instructions. Lost keys cannot be recovered by WoWok.

## Post-quantum by default

WoWok-native operations are protected by post-quantum cryptography at every stage of the lifecycle:

| Surface | Cryptography |
|---------|--------------|
| On-chain transactions | Falcon-512 account signatures |
| WIP commitments | Falcon-512 signature over the SHA-256 content hash |
| WTS conversation evidence | Falcon-512 signatures over metadata and server-attested Merkle roots |
| Messenger sessions | End-to-end encryption negotiated with post-quantum session keys |
| Server attestations | Falcon-512 signatures over Merkle tree updates |

No elliptic-curve signature protects any WoWok-native operation. Classical elliptic-curve keys exist **only in cross-chain bridge compatibility**, to link identities from other public chains such as Ethereum. They never sign or encrypt WoWok-native data and are outside WoWok's trust surface.

## Signatures and evidence

| Mechanism | What it proves |
|-----------|----------------|
| **On-chain transaction signature** | A Falcon-512 account key authorized the state transition |
| **WIP signature (optional)** | The signer committed to the exact content at the recorded time |
| **WTS signatures and server attestations** | The message sequence is internally consistent and was attested by the messaging server |
| **On-chain proof objects** | A hash, signature, or root was anchored at a known time |

These mechanisms prove integrity and provenance. They do **not** prove that an off-chain statement is true or that a physical delivery occurred.

## Encryption and privacy

- Messenger content is end-to-end encrypted with post-quantum session keys; only the endpoints hold decryption keys.
- Message content stays off-chain. On-chain records contain only the anchors needed for verification.
- WTS evidence can be shared selectively with an arbitrator or counterparty.
- On-chain objects are public by nature. Never publish secrets, personal data, or confidential terms as on-chain fields.

## Confirmation gates

The system is designed so that an AI cannot silently perform irreversible actions. Confirmation is required for:

- publishing immutable objects (services, machines, guards);
- moving, allocating, or withdrawing funds;
- persisting AI configuration that changes future behavior;
- writes to protected repositories.

Read the confirmation preview. It states what will happen, to which object, on which network.

## Immutability

Some objects cannot be edited after publication. In particular:

- a **Guard** freezes when published;
- a **Machine** freezes its business constants with the workflow graph;
- changing a published workflow usually requires publishing new objects and re-linking dependents.

This is a safety property, not an inconvenience: counterparties can rely on what they inspected. Finalize parameters before publishing.

## Network safety

- The runtime stamps the account's current network on every call and echoes it in the response.
- A mismatch with an explicitly requested network pauses for confirmation.
- Use testnet to practice the full lifecycle.
- Verify the network before any value-moving action.

## What WoWok does not guarantee

- **Real-world delivery.** On-chain execution proves the workflow ran, not that a parcel arrived.
- **Truthfulness of inputs.** A signed commitment can still describe something inaccurate. Disputes and reputation address this over time.
- **Oracle correctness.** External data is only as good as its source.
- **Legal enforceability in every jurisdiction.** WIP and WTS are designed to be strong evidence; they are not a universal legal ruling.
- **AI correctness.** The model can misunderstand intent. Confirmation gates and inspectable rules are the guardrails.

## Operational best practices

1. Start on testnet and run a complete order lifecycle.
2. Inspect Guard conditions and allocation rules before purchasing.
3. Keep business-critical parameters out of immutable objects until finalized.
4. Use the encrypted Messenger for terms and evidence, not public fields.
5. Confirm every transaction preview before approving.
6. Keep independent backups of account credentials.
7. Limit permissions; grant the minimum authority a collaborator needs.
8. Treat rankings and scores as decision aids, not guarantees.

## Reporting issues

Security reports and documentation errors should be raised through the repository issue tracker rather than depend on stale text:

- [github.com/wowok-ai/docs/issues](https://github.com/wowok-ai/docs/issues)
- [github.com/wowok-ai/skills/issues](https://github.com/wowok-ai/skills/issues)

## Next

- [How it works](how-it-works.md) — the lifecycle and evidence model.
- [MCP server](mcp.md) — confirmation and result semantics.
- [FAQ](faq.md) — common security questions.
