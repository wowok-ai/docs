# Clients

WoWok can be used through a bundled desktop application, through an existing AI assistant, or through a custom MCP client. This page summarizes the options; the authoritative, version-specific matrix lives in the [skills repository](https://github.com/wowok-ai/skills).

## Desktop client

A standalone WoWok workspace with everything bundled:

- built-in MCP server and skills;
- end-to-end encrypted Messenger with post-quantum session keys;
- local key management;
- visual project and store management;
- account and industry personas.

| Platform | Package |
|----------|---------|
| Windows | x64 installer |
| macOS | Intel and Apple Silicon |
| Linux | AppImage |

Download from [wowok.net/products.html](https://wowok.net/products.html).

## AI clients

The skills installer writes to the correct skill directory for each client and registers the MCP server where the client is detected.

| Client | Notes |
|--------|-------|
| **Claude Code** | Native skills and MCP configuration |
| **OpenAI Codex CLI / ChatGPT (Codex mode)** | Cross-client and Codex-specific skill roots |
| **Gemini CLI** | Native skills and MCP settings |
| **Qwen Code** | Native skills and MCP settings |
| **Grok Build (xAI)** | Also reads Claude Code configuration |
| **OpenCode** | Native skills and MCP configuration |
| **Google Antigravity** | Unified MCP config across CLI, app, and IDE |
| **TRAE (Work and IDE)** | Separate CN and international skill roots |
| **Cursor** | Native skills and MCP configuration |
| **Devin Desktop (formerly Windsurf)** | Native skills and MCP configuration |
| **CodeBuddy** | Native skills and MCP configuration |
| **WorkBuddy (Tencent)** | Skills load after an app restart |
| **Qoder** | Native skills and MCP configuration |
| **Cline** | VS Code extension and CLI |
| **Kilo Code** | VS Code extension and CLI |
| **GitHub Copilot** | Native skills and MCP configuration |
| **DeepSeek Harness (dsh)** | Requires the DSH MCP client plugin |
| **Kimi Code (Moonshot)** | Also reads cross-client skills |
| **ZCode (Zhipu GLM)** | MCP servers under `mcp.servers` |
| **MiMo Code (Xiaomi)** | Also scans compatible skill directories |
| **OpenClaw** | JSON5 configuration; comments are preserved |
| **Hermes Agent (Nous Research)** | User-level skill library only |
| **Kiro (AWS)** | Global and workspace skills |
| **goose (Block)** | Reads compatibility skill roots |
| **Factory Droid** | Personal and project skills |

## Cross-client convention

Clients that support the [Agent Skills](https://agentskills.io/specification) convention also read the shared roots:

- `~/.agents/skills/` for user scope;
- `.agents/skills/` for project scope.

This means one installation can serve several clients at once.

## Checking your installation

```bash
wowok-skills doctor
```

The report shows, per client:

- skills present, stale, or missing;
- the MCP registration status;
- the launcher being used.

To install for specific clients only:

```bash
WOWOK_SKILLS_TARGETS=claude,trae npm install -g @wowok/skills
```

To install skills without managing MCP registration:

```bash
WOWOK_SKILLS_NO_MCP=1 npm install -g @wowok/skills
```

## Stability note

Client configuration formats change. Treat the table above as orientation, not as a contract. The current target identifiers and paths are printed by:

```bash
wowok-skills targets
```

and documented in the [skills repository](https://github.com/wowok-ai/skills).

## Next

- [Skills](skills.md) — the guided workflow layer.
- [MCP server](mcp.md) — the protocol layer.
- [Getting started](getting-started.md) — installation paths.
