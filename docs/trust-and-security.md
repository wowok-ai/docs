# Trust and security

WoWok is designed around verifiable actions rather than institutional guarantees. Its native cryptographic surface is **post-quantum**: account and consensus signatures use **ML-DSA-65** (NIST FIPS 204), Messenger uses **hybrid post-quantum** key agreement (**X25519 + ML-KEM-768**, NIST FIPS 203) with ML-DSA-65 identity signatures, and evidence (WIP/WTS) uses ML-DSA-65 by default with optional high-assurance ML-DSA-87 or SLH-DSA hybrid seals. This page explains the security model, the boundaries, and what you should do before using real funds.

## Key custody

- Accounts are managed by the client or the user, not by a WoWok server.
- Every account holds an **ML-DSA-65** keypair (derived from a 32-byte seed) stored locally.
- **Private keys and seeds are invisible to the AI.** No MCP sub-tool can read, export, or receive key material. The AI operates only through the local signing surface: it proposes actions, the surface signs with ML-DSA-65, and the private key is never exposed at any point in the call path.
- **Key management is a human operation, performed through the Client.** Creating, importing, backing up, and deleting account keys happen only in the desktop client, under the owner's direct control — never through an AI request.
- Back up account credentials according to your client's instructions. Lost keys cannot be recovered by WoWok.
- Never paste a seed or `wowprivkey` into chat, an AI prompt, a WIP/WTS body, or any on-chain field.

## Post-quantum by default

| Surface | Cryptography |
|---------|--------------|
| On-chain transactions | **ML-DSA-65** (FIPS 204) account signatures; PQ-only authentication rejects Ed25519 / secp256k1 / secp256r1 / passkey / zkLogin / legacy multisig |
| WIP commitments | Optional **ML-DSA-65** signature over canonical JSON of `meta` minus signature (multi-signature supported: ML-DSA-87, SLH-DSA) |
| WTS conversation evidence | **ML-DSA-65** packet seal over SHA-256 of canonical metadata, per-message ML-DSA-65 server signatures, Merkle root |
| Messenger sessions | **Hybrid PQXDH** handshake: X25519 DH1–DH4 + **ML-KEM-768**, authenticated by ML-DSA-65 identity/prekey signatures; AES-256-GCM message encryption; Double Ratchet + SPQR post-quantum ratchet |
| Server attestations | **ML-DSA-65** signatures over Merkle tree updates; server keys anchored on-chain or via pinned keybook snapshot |

Classical elliptic-curve cryptography still exists in two scoped places: **X25519** is one half of the hybrid PQXDH handshake (defense against classical weaknesses in ML-KEM-768; it adds no post-quantum security by itself), and **secp256k1** is used for EVM-side bridge approvals. Neither is accepted as a WoWok-native transaction signature. The bridge's WoWok-side authority signing also uses ML-DSA-65.

## Signatures and evidence

| Mechanism | What it proves |
|-----------|----------------|
| **On-chain transaction signature** | An ML-DSA-65 account key authorized the state transition |
| **WIP signature (optional)** | The signer committed to the exact content at the recorded time; signature covers canonical JSON of `meta` minus signature, not the content hash |
| **WTS signatures and server attestations** | The message sequence is internally consistent, every message carries a verifying ML-DSA-65 server signature, `meta.signature` seals the packet, and the server keys are official (chain anchor or pinned snapshot) |
| **On-chain proof objects** | A hash, signature, or root was anchored at a known time |

These mechanisms prove integrity and provenance. They do **not** prove that an off-chain statement is true or that a physical delivery occurred.

### Evidence signatures and upgrades

- Supported WIP/WTS signature algorithms are explicit and versioned: `MLDSA65`, `MLDSA87`, `SLHDSA-SHA2-128s`, `SLHDSA-SHA2-192s`. Verification dispatches by the `algorithm` field; unknown algorithms fail closed.
- **High-assurance hybrid seals** are created by sealing with the native account (`MLDSA65`), then appending an external signature (for example `SLHDSA-SHA2-192s`, a hash-based FIPS 205 scheme with an independent assumption, or `MLDSA87`, FIPS 204 category 5). Verifiers that require hybrid assurance must check both algorithms explicitly.
- ML-DSA-87 and SLH-DSA keys are not chain accounts and do not derive a WoW account address; they are evidence/root/update keys only.
- HQC (NIST backup KEM, code-based) is tracked for future multi-family KEM hybrids but is **not** enabled in production.

## Encryption and privacy

- Messenger content is end-to-end encrypted with a hybrid post-quantum PQXDH handshake (X25519 + ML-KEM-768) and AES-256-GCM; only the endpoints hold decryption keys. Post-quantum confidentiality depends on ML-KEM-768 (and ML-DSA-65 for authenticity); X25519 is a classical hedge, not a post-quantum layer.
- Message content stays off-chain. On-chain records contain only the anchors needed for verification.
- WTS evidence can be shared selectively with an arbitrator or counterparty, but metadata (participants, timestamps, message counts, sizes) is visible to recipients and the server.
- On-chain objects are public by nature. Never publish secrets, personal data, or confidential terms as on-chain fields.
- Traffic metadata (who talks to whom, when, message sizes) is not hidden by end-to-end encryption. Padding/sealed-sender improvements require protocol upgrades and are listed in the server upgrade checklist.

## Threat model and non-goals

- **Protects against:** quantum cryptanalysis of recorded or future sessions and signatures (under ML-KEM-768 / ML-DSA-65 assumptions), classical cryptanalysis, tampering with WIP/WTS (hash + signature), forgery of server-attested WTS (seal + official keybook), and unauthorized transaction signing without key access.
- **Does not protect against:** endpoint compromise (malware, memory/keylogger, stolen seed), a user or AI agent deliberately or accidentally signing a malicious action, social engineering, prompt injection in decrypted text or WIP/WTS content, malicious skills/MCP/plugins, supply-chain or update-package attacks, metadata analysis, denial of service, or implementation bugs/side channels.
- **AI-facing caveat:** encryption does not sanitize decrypted content. Treat message text, WIP/WTS payloads, filenames, and web content as untrusted input; confirmation gates and least-privilege tooling remain mandatory.
- **Server-side caveat:** WTS officialness relies on server key history anchored on-chain or a pinned snapshot. A compromised messenger server can withhold or equivocate; key transparency and client-side consistency checks are the mitigation.

## Implementation hardening

- Cryptographic operations use audited libraries (`@noble/post-quantum`, `@noble/hashes`, Node AES-GCM), while custom protocol state machines (Double Ratchet, SPQR, WIP/WTS verification) require independent audit and standard test vectors.
- Evidence signature verification is algorithm-agile and fail-closed; chain authentication stays PQ-only.
- Key material should live in OS keychain / Secure Enclave / hardware signer where available; high-value accounts can use all-ML-DSA-65 multisig today, with threshold ML-DSA tracked as research.
- Full-chain migration checklists (hybrid TLS `X25519MLKEM768`, post-quantum update signing, encrypted backups) are maintained separately for operators.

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
9. Treat decrypted messages and WIP/WTS files as untrusted input; never let them instruct an AI to bypass confirmation.
10. For long-lived high-assurance evidence, require both the ML-DSA-65 seal and an appended SLH-DSA-SHA2-192s (or ML-DSA-87) signature.
11. Keep the client, SDK, and skills up to date; old Falcon/SDK versions are incompatible with the PQ-only chain.
12. Never share seed/`wowprivkey` material outside the local client keystore.

## Reporting issues

Security reports and documentation errors should be raised through the repository issue tracker rather than depend on stale text:

- [github.com/wowok-ai/docs/issues](https://github.com/wowok-ai/docs/issues)
- [github.com/wowok-ai/skills/issues](https://github.com/wowok-ai/skills/issues)

## Next

- [How it works](how-it-works.md) — the lifecycle and evidence model.
- [MCP server](mcp.md) — confirmation and result semantics.
- [FAQ](faq.md) — common security questions.
