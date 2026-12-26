# TypeScript SDK

`@wowok/wowok` is the TypeScript SDK for the WoWok network. It is the layer the MCP server itself uses, exposed for developers who build clients, backends, or custom agents.

## When to use the SDK

| Use the SDK when you… | Use the MCP server when you… |
|-----------------------|------------------------------|
| Build a custom UI or wallet | Want an AI assistant to operate WoWok |
| Run a backend service or bot | Need guided, role-aware workflows |
| Need fine-grained control over transactions | Want schema and safety handling built in |
| Integrate WoWok into an existing application | Prefer natural-language interaction |

The two are complementary: an application can use the SDK for deterministic operations and the MCP server for AI-driven ones.

## Installation

```bash
npm install @wowok/wowok
```

**Requirement:** Node.js 22 or newer for the SDK; the MCP server (`@wowok/agent-mcp`) requires Node.js 22.5 or newer. The package is ESM-first.

## What it covers

The package is organized as subpath exports so you only load what you need:

| Area | Examples |
|------|----------|
| **Transport** | `client`, `graphql`, `grpc`, `jsonRpc` |
| **Cryptography** | `cryptography`, `verify`, `multisig` |
| **Keys** | `keypairs/mldsa65` (native PQ-only account key), plus `cryptography` evidence helpers (`MLDSA65`, `MLDSA87`, `SLHDSA-SHA2-128s`, `SLHDSA-SHA2-192s`). `keypairs/passkey` exists but is disabled (throws `PasskeyNotSupportedError`); classical modules (`keypairs/ed25519`, `keypairs/secp256k1`, `keypairs/secp256r1`) are compatibility/decoding only and are rejected for on-chain transaction auth |
| **Transactions** | `transactions`, `bcs`, `utils` |
| **Local state** | `w/local/account`, `w/local/token`, `w/local/cache`, `w/local/secure-storage` |
| **Commitments and evidence** | `w/local/wip` (WIP; includes `append_wip_signature`), WTS functions (`generate_wts`, `verify_wts`, `sign_wts`, `append_wts_signature`, `wts2html`) exported from `w/messenger` |
| **Object calls** | `w/call/service`, `w/call/machine`, `w/call/progress`, `w/call/guard`, `w/call/allocation`, `w/call/treasury`, `w/call/arbitration`, `w/call/repository`, `w/call/reward`, `w/call/payment`, `w/call/demand`, `w/call/permission`, `w/call/passport`, `w/call/base` |
| **Messaging** | `w/messenger`, including post-quantum session modules |
| **Queries** | `w/query`, `w/query/object` |

The export list is the stable surface; individual function signatures follow the chain's current contracts.

## Design notes

- **Post-quantum by default.** Chain signing and default WIP/WTS seals use **ML-DSA-65** (NIST FIPS 204). WIP/WTS verification is algorithm-agile and accepts `MLDSA65`, `MLDSA87`, `SLHDSA-SHA2-128s`, and `SLHDSA-SHA2-192s`; use `append_wip_signature` / `append_wts_signature` to add a high-assurance ML-DSA-87 or SLH-DSA hybrid seal. Messenger uses hybrid PQXDH (X25519 + ML-KEM-768) with ML-DSA-65 signatures. Classical keypair modules are compatibility/decoding only and rejected for on-chain auth; passkey is disabled.
- **Local-first.** Account and secure-storage modules are designed to keep keys on the device.
- **Evidence-native.** WIP and WTS creation and verification are first-class.
- **Contract-aligned.** Object call modules mirror the on-chain modules they target.

### High-assurance evidence (hybrid seal)

Native evidence seals use the account's ML-DSA-65 key. For long-lived, high-value evidence, append a second signature from an independent assumption (`SLHDSA-SHA2-192s`, FIPS 205) or higher lattice category (`MLDSA87`, FIPS 204 category 5) over the exact bytes to sign, and require both on verification:

```typescript
import {
  generateEvidenceKeyPair,
  signEvidence,
} from "@wowok/wowok/cryptography";
import {
  append_wip_signature,
  verify_wip,
} from "@wowok/wowok/w/local/wip";

const slh = generateEvidenceKeyPair("SLHDSA-SHA2-192s", /* 32-byte seed */ seed);
const sealed = await append_wip_signature(signedWipPath, {
  algorithm: "SLHDSA-SHA2-192s",
  publicKey: slh.publicKey,
  sign: (message) => signEvidence("SLHDSA-SHA2-192s", message, slh.secretKey),
});
const result = await verify_wip(sealed, undefined, true, [
  "MLDSA65",
  "SLHDSA-SHA2-192s",
]);
```

The same `signer` shape works with `append_wts_signature` (message is `UTF8(metaHash)`). High-assurance Messenger parameters (ML-KEM-1024 + ML-DSA-87) are exposed as low-level primitives (`generateMLKEMKeyPair(1024)`, `generateMLDSA87KeyPair`, `mldsa87Sign/Verify`) and require a versioned client/server wire profile before production rollout.

## Getting exact APIs

TypeScript types are shipped with the package. Treat the installed `.d.ts` files and the npm release notes as the authoritative API reference; this page does not duplicate function signatures.

```bash
npm view @wowok/wowok version
```

- Package: [npm: @wowok/wowok](https://www.npmjs.com/package/@wowok/wowok)
- Homepage: [wowok.net](https://wowok.net)

## Next

- [MCP server](mcp.md) — the AI-facing interface.
- [Capabilities](capabilities.md) — the object model the SDK exposes.
- [Trust and security](trust-and-security.md) — key and evidence handling.
