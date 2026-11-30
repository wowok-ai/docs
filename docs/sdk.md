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

**Requirement:** Node.js 20 or newer. The package is ESM-first.

## What it covers

The package is organized as subpath exports so you only load what you need:

| Area | Examples |
|------|----------|
| **Transport** | `client`, `graphql`, `grpc`, `jsonRpc` |
| **Cryptography** | `cryptography`, `verify`, `multisig` |
| **Keys** | `keypairs/falcon512` (native), plus `keypairs/passkey` and classical-curve modules (`keypairs/ed25519`, `keypairs/secp256k1`, `keypairs/secp256r1`) used only for cross-chain identity bridging |
| **Transactions** | `transactions`, `bcs`, `utils` |
| **Local state** | `w/local/account`, `w/local/token`, `w/local/cache`, `w/local/secure-storage` |
| **Commitments and evidence** | `w/local/wip`, `w/local/wts` |
| **Object calls** | `w/call/service`, `w/call/machine`, `w/call/progress`, `w/call/guard`, `w/call/allocation`, `w/call/treasury`, `w/call/arbitration`, `w/call/repository`, `w/call/reward`, `w/call/payment`, `w/call/demand`, `w/call/permission`, `w/call/passport`, `w/call/base` |
| **Messaging** | `w/messenger`, including post-quantum session modules |
| **Queries** | `w/query`, `w/query/object` |

The export list is the stable surface; individual function signatures follow the chain's current contracts.

## Design notes

- **Post-quantum by default.** WoWok-native signing, commitments (WIP/WTS), and Messenger sessions are built on Falcon-512, a lattice-based NIST post-quantum signature scheme (FN-DSA-512, FIPS 206). Classical-curve keypair modules exist solely to bridge identities from other public chains (e.g., Ethereum); they are outside WoWok's native trust surface.
- **Local-first.** Account and secure-storage modules are designed to keep keys on the device.
- **Evidence-native.** WIP and WTS creation and verification are first-class.
- **Contract-aligned.** Object call modules mirror the on-chain modules they target.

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
