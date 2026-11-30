# Trust and security

WoWok is designed around verifiable actions rather than institutional guarantees. This page explains the security model, the boundaries, and what you should do before using real funds.

## Key custody

- Accounts are managed by the client or the user, not by a WoWok server.
- Private keys are stored locally. The AI never needs the key material to operate; it operates through the local signing surface.
- The SDK supports multiple key types, including Ed25519, secp256k1, secp256r1, passkey, and Falcon-512.
- Back up account credentials according to your client's instructions. Lost keys cannot be recovered by WoWok.

## Signatures and evidence

| Mechanism | What it proves |
|-----------|----------------|
| **On-chain transaction signature** | The account authorized the state transition |
| **WIP signature (optional)** | The signer committed to the exact content at the recorded time |
| **WTS signatures and server attestations** | The message sequence is internally consistent and was attested by the messaging server |
| **On-chain proof objects** | A hash, signature, or root was anchored at a known time |

These mechanisms prove integrity and provenance. They do **not** prove that an off-chain statement is true or that a physical delivery occurred.

## Encryption and privacy

- Messenger content is end-to-end encrypted; only the endpoints hold decryption keys.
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
