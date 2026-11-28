# claude-code-ru

> [Русская версия README](README.md)

Open-source (MIT), zero-dependency launcher, profile switcher, authenticity auditor (`thinking.signature`, Prompt Caching, prompt injection, Tool Calling, TTFT), and RUB price comparator for **Claude Code**, **OpenAI Codex**, **OpenCode**, **OpenClaw**, **Hermes**, and **Cursor** tailored for Russian-speaking developers.

## Features

- **Bypass geo-blocked installers**: Installs `@anthropic-ai/claude-code`, `@openai/codex`, and `opencode-ai` directly via `npm` without relying on region-blocked web installers.
- **5-Point Proxy Authenticity Audit**:
  1. Connectivity & latency
  2. Streaming TTFT (ms)
  3. Anthropic `thinking.signature` verification (detects model substitution/downgrade)
  4. Prompt-token injection audit (`input_tokens` check on short deterministic prompt)
  5. Ephemeral Prompt Caching verification (`cache_creation_input_tokens` / `cache_read_input_tokens`) & Tool Calling passthrough
- **Transparent RUB Price Comparator**: Compares verified Nov 27, 2026 Russian proxy rates (`ProksiAI`, `AITunnel`, `ProxyAPI`, `VseGPT`) with live `/api/prices` updates and interactive monthly workload sliders.
- **Safe Local Configs**: Binds strictly to `127.0.0.1`, validates `Host`/`Origin`, stores keys only locally (`~/.claude-code-ru/profiles.json`), creates `.bak.YYYYMMDD-HHMMSS` backups before every edit, and provides 1-click restore.

## Quick Start

```bash
node bin/claude-code-ru.mjs         # Start local Web UI (http://127.0.0.1:3847)
node bin/claude-code-ru.mjs doctor  # Check installed CLIs
node bin/claude-code-ru.mjs compare # Terminal RUB price table
node bin/claude-code-ru.mjs audit --url https://proksiai.com --key sk-... --markdown
```

## Build Standalone Bundle (Node SEA)

```bash
node scripts/build-bundle.mjs
node dist/claude-code-ru.cjs --help
```

GitHub Actions (`.github/workflows/release.yml`) packages standalone binaries for Windows (`x64`), macOS (`arm64` / `x64`), and Linux (`x64`) on `v*` tags.

## License

MIT
