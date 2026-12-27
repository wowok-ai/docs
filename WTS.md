# WTS — Witness Timestamped Sequence

---

## Overview

**WTS** (Witness Timestamped Sequence) is a JSON-based file format for creating **self-proving, tamper-proof records of encrypted conversations** from the WoWok Messenger. It captures the complete message history between two parties, including server-attested Merkle proofs, timestamps, and digital seals.

A WTS file serves as an **evidence package**. Its internal consistency can be verified offline without encryption keys, but `verify_wts` only reports `valid: true` when the packet is **sealed** (`meta.signature` present and valid) and its server keys are **official** — confirmed against the chain-anchored keybook or a locally pinned keybook snapshot. If neither is reachable, verification fails closed (self-consistent packet with `officialness: "none"` is not evidence). No original encryption keys are needed.

### Key Properties

| Property | Mechanism |
|----------|-----------|
| **Server Attestation** | Each message includes an ML-DSA-65 server signature over its Merkle tree position |
| **Merkle Chain Integrity** | Consecutive messages are linked via `prevRoot` → `merkleRoot` chains |
| **Tamper Detection** | SHA-256 hash covers the schema identifier, session, and entire message payload |
| **Non-Repudiation / Seal** | Required packet seal: ML-DSA-65 (FIPS 204) signature over SHA-256 of canonical metadata; high-assurance seals may append ML-DSA-87 or SLH-DSA signatures (ML-DSA-65/87/SLH-DSA-* all versioned by `algorithm`) |
| **Self-Verifiable** | Structure, hash, Merkle chain, server signatures and seal are verifiable offline; officialness requires chain keybook or pinned snapshot (fail-closed) |
| **Cross-Validation** | Metadata fields (`messageCount`, `merkleRoot`) are cross-checked against actual payload content |

---

## Schema

### JSON Structure

```
{
  "wts": "https://github.com/wowok-ai/docs/blob/main/WTS.md",
  "payload": {
    "session": { ... },
    "messages": [ ... ]
  },
  "meta": { ... }
}
```

---

## Field Reference

### Root Level

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `wts` | `string` | **Yes** | Schema identifier URL. Fixed value: `"https://github.com/wowok-ai/docs/blob/main/WTS.md"` |
| `payload` | `object` | **Yes** | The conversation data (session info + messages) |
| `meta` | `object` | **Yes** | Metadata including integrity hash, summary stats, and optional signatures |

---

### `payload` — Conversation Payload

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `payload.session` | `object` | **Yes** | Session identifier and participant information |
| `payload.messages` | `array` | **Yes** | Ordered array of WTS messages |

#### `payload.session` — Session Info

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string` | **Yes** | Unique session identifier |
| `participants` | `string[]` | **Yes** | Array of participant addresses (hex-encoded, `0x` prefix) |

#### `payload.messages[]` — WTS Message

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string` | **Yes** | Unique message identifier (format: `{fromShort}_{toShort}_{leafIndex}_{random}`) |
| `from` | `string` | **Yes** | Sender address (hex-encoded, `0x` prefix) |
| `to` | `string` | **Yes** | Recipient address (hex-encoded, `0x` prefix) |
| `plaintext` | `string` | No | Decrypted message content. For **reply (quote) messages** this stores the **wire format** `@REPLY@{"messageId":"...","content":"..."}` (see [Reply Messages](#reply-messages)); for all other messages it is the plain text. Omitted when `excludePlaintext` is `true` |
| `plaintextHash` | `string` | **Yes** | SHA-256 hash of the plaintext (hex-encoded, `0x` prefix) |
| `clientTimestamp` | `number` | **Yes** | Client-side timestamp in milliseconds (Unix epoch) |
| `timestamp` | `number` | **Yes** | Server-attested timestamp in milliseconds (Unix epoch) |
| `leafIndex` | `number` | **Yes** | Position in the server's Merkle tree for this conversation |
| `prevRoot` | `string` | **Yes** | Merkle tree root **before** this message was inserted (hex-encoded, `0x` prefix) |
| `merkleRoot` | `string` | **Yes** | Merkle tree root **after** this message was inserted (hex-encoded, `0x` prefix) |
| `serverSignature` | `string` | **Yes** | Server's ML-DSA-65 signature over the Merkle tree update (hex-encoded, `0x` prefix; 3309 bytes / 6618 hex chars) |
| `serverPublicKeyIndex` | `number` | **Yes** | Index into `meta.serverPublicKeys[]` identifying which server key signed this message |
| `guardAddress` | `string` | No | Guard object address if message was verified by a Guard |
| `passportAddress` | `string` | No | Passport address if sender used verified credentials |
| `lastReceivedLeafIndex` | `number` | No | Last message leaf index the sender had received (for sync confirmation) |
| `arkConfirmed` | `object` | No | ARK (Asynchronous Ratchet Key) confirmation data |
| `msgType` | `number` | No | Message type: `1` = normal message, `3` = prekey message (for session establishment) |
| `zipMetadata` | `object` | No | ZIP file metadata for file messages |

##### `arkConfirmed` — ARK Confirmation

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `recipient` | `string` | **Yes** | Recipient address |
| `recipientPublicKey` | `string` | **Yes** | Recipient's public key |
| `signature` | `string` | **Yes** | Signature confirming key receipt |
| `timestamp` | `number` | **Yes** | Confirmation timestamp in milliseconds |

##### `zipMetadata` — File Message Metadata

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `fileName` | `string` | **Yes** | ZIP filename |
| `fileSize` | `number` | **Yes** | File size in bytes |
| `contentType` | `string` | **Yes** | Content type (`"wts"`, `"wip"`, `"zip"`) |
| `fileHash` | `string` | **Yes** | SHA-256 hash of the file content |
| `localCachePath` | `string` | No | Local cache path for the extracted file |
| `downloadedAt` | `number` | No | Download timestamp in milliseconds |

#### Reply Messages (Quotes)

A reply message references a previous message in the same conversation. Because the server only stores ciphertext + `plaintextHash` and never sees plaintext, the quote relationship **must** travel inside the encrypted payload. It is therefore encoded directly in the wire-format plaintext:

```
@REPLY@{"messageId":"...","content":"..."}
```

The format is **NUL-free JSON** (the local SQLite storage layer truncates strings at NUL bytes, so a NUL-delimited wire format cannot be persisted).

Rules:

| Rule | Description |
|------|-------------|
| **Wire format in `plaintext`** | For a reply message, `payload.messages[].plaintext` stores the full wire format above (prefix included), **not** the bare content. `content` is the reply text itself (JSON-escaped, so any chat text is safe). |
| **Hash covers the wire format** | `plaintextHash` is computed over the **wire-format** plaintext (including the `@REPLY@` prefix). Verification (`verify_wts`) recomputes the hash from `plaintext` as stored — do **not** strip the prefix before hashing, or verification fails. |
| **`messageId` uniqueness** | Only `messageId` is transmitted. The referenced message's sender and content are resolved by the reader from the same WTS `payload.messages[]` (by `id`), or from local storage when reading inside a client. |
| **HTML display** | `wts2html` strips the wire prefix for display and renders a quote block with the referenced message's preview (looked up by `messageId` within the payload). If the referenced message is absent from the payload, it renders a "reply message ID not found" notice instead. |
| **Referenced message absent** | If the quoted `messageId` is not present in the payload (e.g. out-of-range export), the reply's own `plaintextHash` still verifies independently; only the quoted preview is unavailable. |

---

### `meta` — Metadata

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `meta.type` | `string` | **Yes** | File type identifier. Fixed value: `"wts"` |
| `meta.version` | `string` | **Yes** | Format version. Current: `"1.0"` |
| `meta.created` | `string` | **Yes** | Creation timestamp in ISO 8601 format |
| `meta.hash` | `string` | **Yes** | SHA-256 hash of `{ wts, session, messages }` as a lowercase hex string (no prefix) |
| `meta.algorithm` | `string` | **Yes** | Hash algorithm identifier. Fixed value: `"sha256"` |
| `meta.startTime` | `number` | **Yes** | Timestamp of the earliest message in the sequence (ms, Unix epoch) |
| `meta.endTime` | `number` | **Yes** | Timestamp of the latest message in the sequence (ms, Unix epoch) |
| `meta.messageCount` | `number` | **Yes** | Total number of messages in the sequence |
| `meta.merkleRoot` | `string` | **Yes** | Merkle root of the **last** message in the sequence (hex-encoded, `0x` prefix) |
| `meta.creator` | `string` | **Yes** | Address of the WTS generator (hex-encoded, `0x` prefix) |
| `meta.participant` | `string` | **Yes** | Address of the conversation peer (hex-encoded, `0x` prefix) |
| `meta.serverPublicKeys` | `array` | No | Array of server public keys referenced by messages via `serverPublicKeyIndex` |
| `meta.signature` | `object` or `array` | No | Digital signature(s). Single object or array for multi-signature support |

#### `meta.serverPublicKeys[]` — Server Public Key Entry

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `publicKey` | `string` | **Yes** | Server's ML-DSA-65 public key (hex-encoded, `0x` prefix; 1952 bytes / 3904 hex chars) |
| `keyId` | `string` | No | Optional key identifier |
| `validFrom` | `number` | **Yes** | Timestamp from which this key is valid (ms, Unix epoch) |
| `validUntil` | `number` | No | Timestamp until which this key is valid (ms, Unix epoch) |
| `algorithm` | `string` | No | Key algorithm identifier (default `MLDSA65`; server keys are currently ML-DSA-65) |

> **Design Note:** Server public keys are stored in a deduplicated array in `meta` rather than inline in each message. Messages reference keys by index (`serverPublicKeyIndex`), significantly reducing file size since server keys rarely change during a conversation.

#### `meta.signature` — Signature Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `value` | `string` | **Yes** | Base64-encoded signature bytes |
| `publicKey` | `string` | **Yes** | Base64-encoded raw public key. ML-DSA-65: 1952 bytes (verification also accepts the 1953-byte 0x07 scheme-flag form); ML-DSA-87: 2592 bytes; SLH-DSA-SHA2-128s: 32 bytes; SLH-DSA-SHA2-192s: 48 bytes |
| `algorithm` | `string` | **Yes** | Signature algorithm: `"MLDSA65"` (default/native), `"MLDSA87"`, `"SLHDSA-SHA2-128s"`, or `"SLHDSA-SHA2-192s"` |
| `address` | `string` | No | Signer's blockchain address (hex-encoded, `0x` prefix) |

---

## Integrity Model

### Hash Computation

The `meta.hash` is computed as:

```
hash = SHA-256( canonicalizeJson({ wts: schemaUrl, session: session, messages: messages }) )
```

This covers the schema identifier, session info, and all messages, preventing tampering with any of these components.

### Signature Computation

`meta.signature` is **required for `valid: true`** (the packet seal). It is an ML-DSA-65 signature over the **UTF-8 bytes of the lowercase hex string `metaHash`**:

```
metaHash = SHA-256( canonicalizeJson(meta_without_signature) )   // lowercase hex
signature = MLDSA65.sign( UTF8(metaHash) )
```

Where `meta_without_signature` is the `meta` object with the `signature` field excluded. This covers all metadata fields including `serverPublicKeys`. Note: the signed message is the hex string's UTF-8 bytes, not the raw 32-byte digest.

High-assurance hybrid seals: after `sign_wts` produces the native ML-DSA-65 seal, `append_wts_signature` appends an external signature (e.g. `SLHDSA-SHA2-192s` or `MLDSA87`) over the same `UTF8(metaHash)` message. Verification checks every embedded signature; callers requiring hybrid assurance must require both algorithms.

### Verification Chain

```
{ wts, session, messages }  ──SHA-256──►  meta.hash  ──(part of)──►  meta
                                                                       │
meta (excluding signature)  ──canonical JSON──SHA-256──►  metaHash hex string
                                                                       │
                                                                  UTF-8 bytes
                                                                       │
                                                                  ML-DSA-65 ──► meta.signature
```

### Cross-Validation

During verification, the following cross-checks are performed:

| Check | Description |
|-------|-------------|
| `meta.messageCount` vs `payload.messages.length` | Ensures the declared count matches actual messages |
| `meta.merkleRoot` vs last message's `merkleRoot` | Ensures the summary root matches the final message |

### Merkle Chain Validation

Each message's integrity is verified through the Merkle chain:

1. For message at index `i` (where `i > 0`):
   - `messages[i].prevRoot` must equal `messages[i-1].merkleRoot`
2. The server signature on each message attests to the `(prevRoot, merkleRoot)` transition
3. This creates an unbroken chain of cryptographic proofs from the first to the last message

### Tamper Detection Matrix

| Tampered Field | Detected By |
|----------------|-------------|
| `wts` (schema URL) | Hash mismatch |
| `payload.session` | Hash mismatch |
| Any message field | Hash mismatch |
| Message insertion/deletion | Hash mismatch **+** `messageCount` cross-validation |
| Message reordering | Merkle chain break (`prevRoot` mismatch) |
| `meta.type` | Signature mismatch |
| `meta.version` | Signature mismatch |
| `meta.created` | Signature mismatch |
| `meta.hash` | Hash mismatch **+** Signature mismatch |
| `meta.startTime` / `meta.endTime` | Signature mismatch |
| `meta.messageCount` | Signature mismatch **+** Cross-validation |
| `meta.merkleRoot` | Signature mismatch **+** Cross-validation |
| `meta.serverPublicKeys[]` | Signature mismatch |
| `meta.signature` | Signature mismatch |

---

## Canonical JSON Serialization

To ensure deterministic hash computation, all JSON objects are serialized using **canonical JSON** before hashing:

1. Object keys are sorted alphabetically
2. No whitespace between tokens
3. Strings use standard JSON escaping
4. `undefined` values are excluded from serialization
5. Numbers are serialized without unnecessary precision

---

## Examples

### Minimal WTS (Self-Consistent Only — Not Valid Evidence)

> Without `meta.signature` (and official server attestations) this packet is **not** valid evidence: `verify_wts` returns `valid: false` (`WTS packet is not sealed` / officialness check). It only illustrates the wire shape; long key/signature blobs below are abbreviated placeholders. A real ML-DSA-65 server signature is 3309 bytes (`0x` + 6618 hex chars) and a server public key is 1952 bytes (`0x` + 3904 hex chars).

```json
{
  "wts": "https://github.com/wowok-ai/docs/blob/main/WTS.md",
  "payload": {
    "session": {
      "id": "alice_bob_session_001",
      "participants": [
        "0x1bb68192908d41c470248646cb1b3e9133f310b1bab81878177f20871de9d523",
        "0x463242c3893498318e3b7fa43f4693d3191fd3f819be3792fd9e1573c2608523"
      ]
    },
    "messages": [
      {
        "id": "463242c3_1bb68192_0_5f6190e2c9fab488",
        "from": "0x463242c3893498318e3b7fa43f4693d3191fd3f819be3792fd9e1573c2608523",
        "to": "0x1bb68192908d41c470248646cb1b3e9133f310b1bab81878177f20871de9d523",
        "plaintextHash": "0xcd4f50fbe31b75b66c1669153c50f9201150d67e10e2fb2c44d6460a78179d95",
        "clientTimestamp": 1784063229403,
        "timestamp": 1784063229479,
        "leafIndex": 0,
        "prevRoot": "0x0000000000000000000000000000000000000000000000000000000000000000",
        "merkleRoot": "0xa63a9f2e727b6755af88acbb81e78d0261061e02d265373f8e786e7b8c5fc16e",
        "serverSignature": "0x39b7…(placeholder: MLDSA65 3309-byte signature, 6618 hex chars)",
        "serverPublicKeyIndex": 0,
        "msgType": 3,
        "plaintext": "[S3] Hello Bob! First message sent by Alice. 2026-07-14T21:07:09.401Z",
        "guardAddress": "0xc0be3891a0f1fa417205f498cc0c2af2ac5f88c2a56bc4f31b80d71750863c28",
        "passportAddress": "0xff84d7dbf6e55b163ec4b5463a014f8b43c35ddfae4a219071f7474e515d45be"
      },
      {
        "id": "1bb68192_463242c3_1_9c68e006c97f1baa",
        "from": "0x1bb68192908d41c470248646cb1b3e9133f310b1bab81878177f20871de9d523",
        "to": "0x463242c3893498318e3b7fa43f4693d3191fd3f819be3792fd9e1573c2608523",
        "plaintextHash": "0xe85dbb67a3120a8cc8c76aed01d4f2362b8c3998d8f2f2f09df9cc6e782dc297",
        "clientTimestamp": 1784063231046,
        "timestamp": 1784063231081,
        "leafIndex": 1,
        "prevRoot": "0xa63a9f2e727b6755af88acbb81e78d0261061e02d265373f8e786e7b8c5fc16e",
        "merkleRoot": "0x39fefa08ab2da02151dffc8e118fa15b0f90208cf58dccc354a2fc4d053d1d14",
        "serverSignature": "0x39b7…(placeholder: MLDSA65 3309-byte signature, 6618 hex chars)",
        "serverPublicKeyIndex": 0,
        "msgType": 1,
        "plaintext": "[S3] Hi Alice! Reply message from Bob. 2026-07-14T21:07:11.046Z",
        "guardAddress": "0xc0be3891a0f1fa417205f498cc0c2af2ac5f88c2a56bc4f31b80d71750863c28",
        "passportAddress": "0xff84d7dbf6e55b163ec4b5463a014f8b43c35ddfae4a219071f7474e515d45be",
        "lastReceivedLeafIndex": 0
      },
      {
        "id": "463242c3_1bb68192_2_4e817d972b59379a",
        "from": "0x463242c3893498318e3b7fa43f4693d3191fd3f819be3792fd9e1573c2608523",
        "to": "0x1bb68192908d41c470248646cb1b3e9133f310b1bab81878177f20871de9d523",
        "plaintextHash": "0x18edebc205f58dd6a440e76b00bd4b2a653303fc1ba1b845d1a4246ba4242b81",
        "clientTimestamp": 1784063232734,
        "timestamp": 1784063232752,
        "leafIndex": 2,
        "prevRoot": "0x39fefa08ab2da02151dffc8e118fa15b0f90208cf58dccc354a2fc4d053d1d14",
        "merkleRoot": "0x0293345d66b10a25a08422f52b93c44783ab3046986921563e2488b7317bf6db",
        "serverSignature": "0x39b7…(placeholder: MLDSA65 3309-byte signature, 6618 hex chars)",
        "serverPublicKeyIndex": 0,
        "msgType": 1,
        "plaintext": "UEsDBBQACAgIAOYo71wAAAAAAAAAAAAAAAAQAC0AczQtdGVzdC1maWxlLnR4dFVUBQABAKVWagoAIAAAAAAAAQAYABCTqr3UE90BEJOqvdQT3QEQk6q91BPdAYsONolVeLF/5rMZ65/saHiyY9Wzrd0v1k99Nq39ye5tjxuauJ62tT5dt/P9nlkQoWfbOp41roco4no2fdvL6Vve75llZGBkpmtgrmtoEmJkaGVgbmVopGdmZhTFBQA1WW3pXgAAAF8AAABQSwECAAMUAAgICADmKO9cNVlt6V4AAABfAAAAEAAtAAAAAAAAAAAApAEAAAAAczQtdGVzdC1maWxlLnR4dFVUBQABAKVWagoAIAAAAAAAAQAYABCTqr3UE90BEJOqvdQT3QEQk6q91BPdAVBLBQYAAAAAAQABAGsAAADFAAAAAAA=",
        "guardAddress": "0xc0be3891a0f1fa417205f498cc0c2af2ac5f88c2a56bc4f31b80d71750863c28",
        "passportAddress": "0xff84d7dbf6e55b163ec4b5463a014f8b43c35ddfae4a219071f7474e515d45be",
        "zipMetadata": {
          "fileName": "s4-test-file.txt.zip",
          "fileSize": 326,
          "fileHash": "0xb3a26eae014ada21b5e3b97f07389d5022942dab685dcb0f24da7be36ad87658",
          "contentType": "zip"
        },
        "lastReceivedLeafIndex": 1
      }
    ]
  },
  "meta": {
    "type": "wts",
    "version": "1.0",
    "created": "2026-07-14T21:07:31.715Z",
    "hash": "2bafa460c489742bd3d0270dc51143ec202dfa36fb5782d24e2fe16303808be1",
    "algorithm": "sha256",
    "startTime": 1784063229403,
    "endTime": 1784063232734,
    "messageCount": 3,
    "merkleRoot": "0x0293345d66b10a25a08422f52b93c44783ab3046986921563e2488b7317bf6db",
    "creator": "0x463242c3893498318e3b7fa43f4693d3191fd3f819be3792fd9e1573c2608523",
    "participant": "0x1bb68192908d41c470248646cb1b3e9133f310b1bab81878177f20871de9d523",
    "serverPublicKeys": [
      {
        "publicKey": "0x…(placeholder: MLDSA65 1952-byte public key, 3904 hex chars)",
        "validFrom": 0
      }
    ]
  }
}
```

### Signed WTS (With Plaintext + Signature)

```json
{
  "wts": "https://github.com/wowok-ai/docs/blob/main/WTS.md",
  "payload": {
    "session": {
      "id": "alice_bob_session_001",
      "participants": [
        "0x3a15ed45...",
        "0x478a79a2..."
      ]
    },
    "messages": [
      {
        "id": "3a15ed45_478a79a2_0_0744",
        "from": "0x3a15ed45...",
        "to": "0x478a79a2...",
        "plaintext": "Hello Bob! Let's discuss the contract.",
        "plaintextHash": "0xabc123...",
        "clientTimestamp": 1776863000000,
        "timestamp": 1776863002578,
        "leafIndex": 0,
        "prevRoot": "0x0000...",
        "merkleRoot": "0xbf23...",
        "serverSignature": "0x248a...",
        "serverPublicKeyIndex": 0
      }
    ]
  },
  "meta": {
    "type": "wts",
    "version": "1.0",
    "created": "2026-05-06T03:20:00Z",
    "hash": "f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6",
    "algorithm": "sha256",
    "startTime": 1776863000000,
    "endTime": 1776863000000,
    "messageCount": 1,
    "merkleRoot": "0xbf23...",
    "creator": "0x3a15ed45...",
    "participant": "0x478a79a2...",
    "serverPublicKeys": [
      {
        "publicKey": "0xa723...",
        "validFrom": 0
      }
    ],
    "signature": {
      "value": "base64EncodedSignatureValueHere...",
      "publicKey": "Bwl0UgpjuBhHXtrC09LAW30exFURxRBB...",
      "algorithm": "MLDSA65",
      "address": "0x3a15ed459db7b7bcd9e1c7cd49c8a58aed5e1fd169cc2a99ead2201fa3ee54a4"
    }
  }
}
```

---

## API Reference

### `generate_wts(params)`

Generates a WTS file from the conversation history between two accounts.

**Parameters:** `WtsGenerationParams`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `myAccount` | `string` | **Yes** | Account name or address of the requesting party |
| `peerAccount` | `string` \| `object` | **Yes** | Account name/address of the conversation peer |
| `range` | `object` | No | Message range filter. If omitted, all messages are included |
| `excludePlaintext` | `boolean` | No | If `true`, plaintext is excluded from messages (default: `false`) |
| `outputDir` | `string` | **Yes** | Directory path for the generated WTS file(s) |

#### `range` — Range Filter

Three range types are supported:

**Time Range** (by client timestamp):

| Field | Type | Description |
|-------|------|-------------|
| `type` | `"time"` | Range type |
| `start` | `number` | Start timestamp (ms, Unix epoch) |
| `end` | `number` | End timestamp (ms, Unix epoch) |

**Message ID Range:**

| Field | Type | Description |
|-------|------|-------------|
| `type` | `"messageId"` | Range type |
| `start` | `string` | Starting message ID |
| `end` | `string` | Ending message ID |

**Sequence Index Range** (by `leafIndex`):

| Field | Type | Description |
|-------|------|-------------|
| `type` | `"seqIndex"` | Range type |
| `start` | `number` | Starting leaf index |
| `end` | `number` | Ending leaf index |

**Returns:** `Promise<WtsFileResult>`

| Field | Type | Description |
|-------|------|-------------|
| `files` | `string[]` | Paths to generated WTS files |
| `htmlFiles` | `string[]` | Paths to generated HTML preview files |
| `totalMessageCount` | `number` | Total messages across all generated files |
| `timeRange` | `object` | `{ start: number, end: number }` — Time span of captured messages |

---

### `verify_wts(wtsFilePath)`

Verifies a WTS file's integrity, Merkle chain, cross-validation fields, server signatures, officialness, and packet seal.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `wtsFilePath` | `string` | **Yes** | Path to the WTS file |

**Returns:** `Promise<WtsVerificationResult>`

| Field | Type | Description |
|-------|------|-------------|
| `valid` | `boolean` | True only when self-consistent, every message has a verifying server signature, `meta.signature` seals the packet, and server keys are official (`officialness !== "none"`) |
| `selfValid` | `boolean` | Offline self-consistency (structure, digest, Merkle chain, server signatures under packet keys, seal) |
| `officialness` | `"chain" \| "snapshot" \| "none"` | Trust tier confirming server key officialness; `"none"` is not evidence |
| `serverKeysOfficial` | `boolean` | Every message server key exists in official history with validity covering its timestamp |
| `serverKeysOfficialNetwork` | `string` | Network partition officialness was scored against |
| `serverKeyAnchor` | `object` | `{ verified, network, anchoredHash?, computedHash?, reason? }` on-chain keybook anchor verdict |
| `error` | `string` | Error message if verification failed |
| `hashValid` | `boolean` | Whether the content hash matches |
| `hasSignature` | `boolean` | Whether the file contains any signature |
| `signatureValid` | `boolean` | Whether all embedded signatures are valid |
| `signatures` | `WtsSignatureVerification[]` | Per-signature details (`publicKey`, `address?`, `algorithm?`, `valid`) |
| `attestedCount` | `number` | Messages verified by a server signature under a packet-supplied key |
| `unattestedCount` | `number` | Messages with no verifying server signature |

**Verification Steps (fail-closed):**

1. **Structure & type validation** — Checks `wts`, `payload`, `meta`, `meta.type === "wts"`, non-empty messages
2. **Merkle chain validation** — Verifies `prevRoot` continuity across all messages
3. **Hash verification** — Recomputes `SHA-256({ wts, session, messages })` and compares with `meta.hash`
4. **Cross-validation** — Checks `meta.messageCount` vs actual message count, `meta.merkleRoot` vs last message's `merkleRoot`, session id/leaf index rules
5. **Server attestation** — Every message must carry a verifying ML-DSA-65 `serverSignature` under a key in `meta.serverPublicKeys`
6. **Official keybook check** — Server keys must match the official key history and validity windows (chain keybook records or local pinned snapshot); else fail closed
7. **Seal verification (mandatory)** — `meta.signature` must be present and every embedded signature must verify (UTF-8 of hex `metaHash`); algorithm is dispatched by the `algorithm` field (`MLDSA65`, `MLDSA87`, `SLHDSA-SHA2-128s`, `SLHDSA-SHA2-192s`). A missing seal returns `WTS packet is not sealed`. `valid` requires `selfValid && officialness !== "none"`

---

### `sign_wts(wtsFilePath, account, outputPath?)`

Adds the native ML-DSA-65 packet seal to an existing WTS file. Supports multi-signature — if the file already has signatures, the new one is appended (or replaces an existing signature from the same algorithm + public key).

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `wtsFilePath` | `string` | **Yes** | Path to the WTS file |
| `account` | `string` | No | Account name or address for signing. If omitted, uses the default account |
| `outputPath` | `string` | No | Output path (defaults to the workspace `signed_<name>.wts`) |

**Returns:** `Promise<string>` — Path to the signed WTS file.

---

### `append_wts_signature(wtsFilePath, signer, outputPath?)`

Appends an external evidence signature (e.g. `SLHDSA-SHA2-192s` or `MLDSA87`) over `UTF8(metaHash)` for high-assurance hybrid sealing. Call `sign_wts` first for the native ML-DSA-65 seal, then append; `verify_wts` validates every embedded signature.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `wtsFilePath` | `string` | **Yes** | Path to the WTS file |
| `signer.algorithm` | `string` | **Yes** | `MLDSA65`, `MLDSA87`, `SLHDSA-SHA2-128s`, or `SLHDSA-SHA2-192s` |
| `signer.publicKey` | `string \| Uint8Array` | **Yes** | Raw public key or base64/0x-hex encoding |
| `signer.address` | `string` | No | Optional Wow address (only ML-DSA-65 keys derive one automatically) |
| `signer.sign` | `(message: Uint8Array) => Uint8Array \| Promise<Uint8Array>` | **Yes** | Sign callback receiving the UTF-8 bytes of the hex `metaHash` |
| `outputPath` | `string` | No | Output path (defaults to workspace) |

**Returns:** `Promise<string>` — Path to the updated WTS file.

---

### `wts2html(wtsPath, options?)`

Converts a WTS file (or directory of WTS files) to a human-readable HTML page with styled message bubbles, timestamps, and verification status.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `wtsPath` | `string` | **Yes** | Path to a `.wts` file or directory containing `.wts` files |
| `options.title` | `string` | No | Custom HTML page title |
| `options.theme` | `enum` | No | `"light"` or `"dark"` |
| `options.outputPath` | `string` | No | Output file path (for single file) or directory (for batch) |

**Returns:** `Promise<string | string[]>` — Output file path(s).

---

## Use Cases

| Scenario | How WTS Is Used |
|----------|-----------------|
| **Legal Evidence** | Generate a WTS of a conversation and seal it with `sign_wts` (optionally append an SLH-DSA/ML-DSA-87 hybrid seal). Validity also requires official server-key verification against the chain keybook or pinned snapshot. |
| **Dispute Resolution** | In arbitration, both parties can present WTS files of the same conversation. The Merkle chain and server signatures prove message authenticity and order. |
| **Compliance Auditing** | Organizations generate periodic WTS sequences of business communications for compliance records. |
| **Contract Negotiation** | During Messenger-based negotiations, a signed WTS captures the full exchange as an immutable record. |
| **On-Chain Proof** | Individual messages from a WTS can be submitted on-chain via `proof_message` for blockchain-level timestamp verification. |

---

## Relationship with Other Components

| Component | Relationship |
|-----------|-------------|
| **Messenger** | WTS files are generated from Messenger conversation history. They can also be sent as file attachments. |
| **Account** | Native seals are created using local Account keys (ML-DSA-65 keypairs); hybrid seals can append external ML-DSA-87 / SLH-DSA signatures. |
| **Guard** | Messages may reference `guardAddress` if verified by a Guard during sending. |
| **Passport** | Messages may reference `passportAddress` if the sender used verified credentials. |
| **Proof** | Individual WTS messages can be submitted on-chain via `proof_message` for permanent timestamping. |
| **Arbitration** | WTS files serve as primary evidence in dispute resolution workflows. |

---

## File Extension & MIME Type

| Property | Value |
|----------|-------|
| File extension | `.wts` |
| MIME type | `application/json` |
| Encoding | UTF-8 |

---

## Server Public Key Optimization

To minimize file size, server public keys are stored in a deduplicated array (`meta.serverPublicKeys[]`) rather than inline in each message. Messages reference keys by array index via `serverPublicKeyIndex`.

**Example:**

```json
{
  "meta": {
    "serverPublicKeys": [
      { "publicKey": "0xaaaa...", "validFrom": 0 },
      { "publicKey": "0xbbbb...", "validFrom": 1 }
    ]
  },
  "payload": {
    "messages": [
      { "serverPublicKeyIndex": 0, ... },
      { "serverPublicKeyIndex": 0, ... },
      { "serverPublicKeyIndex": 1, ... }
    ]
  }
}
```

This is particularly effective for long conversations where the server key rarely changes — a 1952-byte ML-DSA-65 public key is stored once instead of being repeated in every message.

---

## On-Chain Proof Anchor and `server_pubkey` Commitment

When a message is anchored on chain via `proof_message`, the on-chain `Proof.server_pubkey` field stores a **canonical key commitment**, not the full ML-DSA-65 public key:

```
server_pubkey = "sha256:" + lowercase_hex( sha256( UTF-8( publicKey.trim().toLowerCase() ) ) )
```

- Exactly 71 UTF-8 characters (`sha256:` + 64 lowercase hex) — the digest portion is identical to the official keybook per-key record `key_hash` (same `serverPubkeyDigest` recipe; SDK helper `serverPubkeyHash`).
- The full public key (1952 bytes → 3906 `0x`-hex characters) stays in the WTS packet (`meta.serverPublicKeys[]` / `serverPublicKey`); the chain does not verify signatures, so it only freezes this 32-byte commitment alongside the Merkle root, signer and chain timestamp.
- The Move contract (`proof.move`) hardcodes `MAX_SERVER_PUBKEY_SIZE = 71` and asserts **exact length 71**; it treats the value opaquely and never parses the key or verifies signatures. Raw public keys are rejected — there is no raw-key compatibility path.
- External SDKs enforce the same rule: length must be exactly 71 and the format must match `^sha256:[0-9a-f]{64}$` (`serverPubkeyHash` / `isServerPubkeyHash`). `CallProof` / `gen_proof` reject anything else.
- Verification always uses the **full public key from the WTS packet** for ML-DSA-65 signature checks (and keybook officialness); never pass the `sha256:...` commitment to a signature verifier as if it were a public key.
- The `proof_message` / `submitChainProof` path writes this commitment automatically; direct `CallProof` callers must pass `serverPubkeyHash(serverPublicKey)` themselves.
