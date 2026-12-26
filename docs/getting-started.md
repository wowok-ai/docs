# Getting started

There are three ways to use WoWok. Pick the one that matches how you work.

## Path 1 — Desktop client (recommended for operators)

A dedicated workspace with the MCP server, skills, encrypted Messenger, project management, and local key management bundled together. No separate AI client is required.

**Platforms:** Windows x64, macOS (Intel and Apple Silicon), Linux (AppImage).

1. Open [wowok.net/products.html](https://wowok.net/products.html).
2. Download the build for your platform.
3. Install and launch.
4. Create or import an account. Keys stay on your device.
5. Start a conversation and describe your business.

→ [wowok.net/downloads.html](https://wowok.net/downloads.html)

## Path 2 — Install skills into your AI client

The skills package installs role-based guidance and registers the MCP server for the AI clients detected on your machine.

**Requirement:** Node.js 22.5 or newer (the SDK itself requires Node.js 22+).

```bash
npm install -g @wowok/skills
wowok-skills doctor
```

`doctor` reports, per client, whether skills are installed and whether the MCP server is registered.

Then:

1. Restart your AI client.
2. Ask: **“Please list all available WoWok tools.”**
3. If a structured list is returned, the setup is complete.

Useful options:

| Command | Purpose |
|---------|---------|
| `wowok-skills doctor` | Check installation and registration |
| `wowok-skills list` | List available skills |
| `wowok-skills role <role>` | List skills for a role |
| `wowok-skills recommend <intent>` | Suggest skills for a task |
| `wowok-skills init` | Install into the current project |
| `wowok-skills uninit` | Remove project skills |

With pnpm 10 or `ignore-scripts=true`, run `wowok-skills init` manually after installing.

→ [Skills](skills.md) · [Supported clients](clients.md)

## Path 3 — MCP server only

If you already have an MCP client and only want the protocol layer:

```bash
npm install -g @wowok/agent-mcp
```

Then register the server in your client's MCP configuration:

```json
{
  "mcpServers": {
    "wowok": {
      "command": "npx",
      "args": ["-y", "@wowok/agent-mcp"]
    }
  }
}
```

**Windows note:** a bare `npx` command may fail to spawn. If so, use:

```json
{
  "mcpServers": {
    "wowok": {
      "command": "cmd",
      "args": ["/c", "npx", "-y", "@wowok/agent-mcp"]
    }
  }
}
```

Restart the client and ask it to list the WoWok tools.

→ [MCP server](mcp.md)

## Verification checklist

After any path:

- [ ] The client reports the `wowok` tool (or can call it).
- [ ] `schema_query` returns a list of sub-tools.
- [ ] An account exists and its address is visible.
- [ ] You are connected to the intended network (testnet or mainnet).

Example prompts:

```
List the WoWok sub-tools and describe what each one does.
Show me the schema for the operation that publishes a service.
What network am I connected to, and what is my account address?
```

## First-run guidance

- **Start on testnet.** Practice the full lifecycle before using real funds.
- **Confirm irreversible actions.** Publishing immutable objects and moving money require explicit approval.
- **Keep keys local.** Never send a private key to an AI model or a remote service.
- **Inspect before you commit.** Read the Guard conditions and allocation rules attached to a service.

## Troubleshooting

| Symptom | Likely cause | Action |
|---------|--------------|--------|
| No WoWok tools in the client | MCP server not registered | Run `wowok-skills doctor`, or register the server manually |
| `npx` fails on Windows | Spawn limitation | Use the `cmd /c npx` form above |
| Skills missing after pnpm install | Lifecycle scripts blocked | Run `wowok-skills init` |
| Tools exist but calls fail | Wrong network or missing account | Check network selection and account setup |
| Stale behavior after upgrade | Old client session | Restart the client |

If the MCP server is missing or broken, the `wowok-mcp-bootstrap` skill provides recovery guidance through the official installer.

## Next

- [Clients](clients.md) — the full support matrix.
- [Skills](skills.md) — what gets installed and why.
- [Trust and security](trust-and-security.md) — what to know before using real funds.
