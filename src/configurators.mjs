import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { atomicWriteUtf8WithBackup, deepMerge, safeReadJsonc } from "./jsonc.mjs";
import { getToolPaths } from "./paths.mjs";
import { normalizeUrls } from "./providers.mjs";
import { recordBackupEntry } from "./profiles.mjs";

export const SUPPORTED_TOOLS = [
  { id: "claude-code", name: "Claude Code CLI", mode: "file", file: "~/.claude/settings.json" },
  { id: "codex", name: "OpenAI Codex CLI", mode: "file", file: "~/.codex/config.toml" },
  { id: "opencode", name: "OpenCode", mode: "file", file: "~/.config/opencode/opencode.json" },
  { id: "openclaw", name: "OpenClaw", mode: "file", file: "~/.openclaw/openclaw.json" },
  { id: "hermes", name: "Hermes Agent", mode: "file", file: "~/.hermes/config.yaml" },
  { id: "cursor", name: "Cursor IDE", mode: "manual", file: "Settings → Models" },
  { id: "claude-desktop", name: "Claude Desktop", mode: "manual", file: "Developer → Third-Party Inference" },
  { id: "cc-switch", name: "CC Switch", mode: "deeplink", file: "ccswitch://v1/import" },
  { id: "cherry-studio", name: "Cherry Studio", mode: "deeplink", file: "cherrystudio://providers/api-keys" },
];

function slugify(s) {
  return String(s || "custom")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "custom";
}

function tomlQuote(s) {
  return `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function yamlQuote(s) {
  return `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function utf8Base64Url(str) {
  return Buffer.from(String(str), "utf8")
    .toString("base64")
    .replace(/\+/g, "_")
    .replace(/\//g, "-");
}

function upsertMarkedBlock(existing, startMark, endMark, blockLines) {
  const lines = existing ? existing.split(/\r?\n/) : [];
  const out = [];
  let skip = false;
  for (const line of lines) {
    if (line === startMark) {
      skip = true;
      continue;
    }
    if (line === endMark) {
      skip = false;
      continue;
    }
    if (!skip) out.push(line);
  }
  while (out.length && out[out.length - 1].trim() === "") out.pop();
  if (out.length) out.push("");
  out.push(startMark, ...blockLines, endMark, "");
  return out.join("\n");
}

function upsertCodexToml(existing, { slug, providerName, openaiBase, model, envKey }) {
  const startMark = `# >>> claude-code-ru:${slug} >>>`;
  const endMark = `# <<< claude-code-ru:${slug} <<<`;
  const lines = existing ? existing.split(/\r?\n/) : [];
  const rest = [];
  let skipMarked = false;
  let skipTable = false;
  let seenSection = false;
  const tableHeaderRe = new RegExp(`^\\[model_providers\\.${slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]`);

  for (const line of lines) {
    if (line.startsWith("# >>> claude-code-ru:") && line.endsWith(" >>>")) {
      skipMarked = true;
      continue;
    }
    if (line.startsWith("# <<< claude-code-ru:") && line.endsWith(" <<<")) {
      skipMarked = false;
      continue;
    }
    if (skipMarked) continue;
    if (tableHeaderRe.test(line)) {
      skipTable = true;
      continue;
    }
    if (skipTable && /^\[/.test(line)) skipTable = false;
    if (skipTable) continue;
    if (/^\[/.test(line)) seenSection = true;
    if (!seenSection && (/^model\s*=/.test(line) || /^model_provider\s*=/.test(line))) continue;
    rest.push(line);
  }

  const block = [
    startMark,
    `model = ${tomlQuote(model)}`,
    `model_provider = ${tomlQuote(slug)}`,
    "",
    `[model_providers.${slug}]`,
    `name = ${tomlQuote(providerName)}`,
    `base_url = ${tomlQuote(openaiBase)}`,
    `env_key = ${tomlQuote(envKey)}`,
    `wire_api = "responses"`,
    `requires_openai_auth = false`,
    endMark,
  ].join("\n");

  const trimmedRest = rest.join("\n").replace(/^\s+/, "");
  return trimmedRest ? `${block}\n\n${trimmedRest}\n` : `${block}\n`;
}

function upsertHermesYaml(existing, fields) {
  const lines = existing ? existing.split(/\r?\n/) : [];
  const start = lines.findIndex((l) => /^model:/.test(l));
  const applyBlock = (blockLines) => {
    const out = blockLines.slice();
    for (const [k, v] of Object.entries(fields)) {
      const prefix = `  ${k}:`;
      const row = `${prefix} ${yamlQuote(v)}`;
      const idx = out.findIndex((l) => l.startsWith(prefix));
      if (idx >= 0) out[idx] = row;
      else out.push(row);
    }
    return out;
  };
  if (start < 0) {
    const clean = lines.slice();
    while (clean.length && clean[clean.length - 1] === "") clean.pop();
    if (clean.length) clean.push("");
    clean.push("model:", ...applyBlock([]));
    return clean.join("\n") + "\n";
  }
  let end = start + 1;
  while (end < lines.length && (lines[end].startsWith(" ") || lines[end].startsWith("\t") || lines[end].trim() === "")) {
    end++;
  }
  const block = applyBlock(lines.slice(start + 1, end));
  const next = [...lines.slice(0, start + 1), ...block, ...lines.slice(end)];
  return next.join("\n").replace(/\s+$/, "") + "\n";
}

function setUserEnvVar(envKey, value, platform, toolPaths) {
  if (process.env.CCRU_SKIP_SYSTEM_ENV === "1" || process.env.CCRU_HOME) {
    const envFile = path.join(path.dirname(toolPaths.codexConfig), "ccru-env.sh");
    const content = `export ${envKey}=${JSON.stringify(value)}\n`;
    const backup = atomicWriteUtf8WithBackup(envFile, content);
    return { method: "ccru-env-file", path: envFile, backup };
  }
  if (platform === "win32") {
    execFileSync(
      "powershell.exe",
      ["-NoProfile", "-Command", "[Environment]::SetEnvironmentVariable($env:CCRU_K, $env:CCRU_V, 'User')"],
      { env: { ...process.env, CCRU_K: envKey, CCRU_V: value }, stdio: "ignore" }
    );
    return { method: "windows-user-env", key: envKey };
  }
  const start = `# >>> claude-code-ru:${envKey} >>>`;
  const end = `# <<< claude-code-ru:${envKey} <<<`;
  const rcCandidates = toolPaths.shellRcFiles.filter((f) => fs.existsSync(f));
  const targets = rcCandidates.length ? rcCandidates : [toolPaths.shellRcFiles[0]];
  const backups = [];
  for (const rc of targets) {
    const existing = fs.existsSync(rc) ? fs.readFileSync(rc, "utf8") : "";
    const next = upsertMarkedBlock(existing, start, end, [`export ${envKey}='${String(value).replace(/'/g, `'\\''`)}'`]);
    const b = atomicWriteUtf8WithBackup(rc, next);
    if (b) backups.push(b);
  }
  return { method: "shell-rc", targets, backups };
}

export function buildDeepLinks({ providerName, providerSlug, baseUrl, apiKey, model }) {
  const { host, openaiBase } = normalizeUrls(baseUrl);
  const slug = slugify(providerSlug || providerName);
  const qClaude = new URLSearchParams({
    resource: "provider",
    app: "claude",
    name: providerName || "claude-code-ru",
    endpoint: host,
    apiKey,
    model,
    enabled: "true",
    apiFormat: "anthropic",
    haikuModel: model,
    sonnetModel: model,
    opusModel: model,
  });
  const qCodex = new URLSearchParams({
    resource: "provider",
    app: "codex",
    name: providerName || "claude-code-ru",
    endpoint: openaiBase,
    apiKey,
    model,
    enabled: "true",
    apiFormat: "openai_responses",
  });
  const cherryPayload = utf8Base64Url(
    JSON.stringify({
      id: slug,
      name: providerName || "claude-code-ru",
      baseUrl: openaiBase,
      apiKey,
      type: "openai",
    })
  );
  return {
    ccSwitchClaude: `ccswitch://v1/import?${qClaude.toString()}`,
    ccSwitchCodex: `ccswitch://v1/import?${qCodex.toString()}`,
    cherryStudio: `cherrystudio://providers/api-keys?v=1&data=${encodeURIComponent(cherryPayload)}`,
  };
}

export function applyToolConfig({
  toolId,
  providerId = "custom",
  providerName = "Custom",
  baseUrl,
  apiKey,
  model = "claude-sonnet-5-5",
  opusModel = "",
  sonnetModel = "",
  haikuModel = "",
  platform = process.platform,
}) {
  const { host, openaiBase } = normalizeUrls(baseUrl);
  if (!host) throw new Error("Base URL is required");
  if (!String(apiKey || "").trim()) throw new Error("API key is required");
  const slug = slugify(providerId || providerName);
  const paths = getToolPaths(platform);

  if (toolId === "claude-code") {
    const current = safeReadJsonc(paths.claudeCode);
    const patch = {
      env: {
        ANTHROPIC_BASE_URL: host,
        ANTHROPIC_AUTH_TOKEN: apiKey,
        ANTHROPIC_MODEL: model,
        ANTHROPIC_DEFAULT_MODEL: model,
        ANTHROPIC_DEFAULT_OPUS_MODEL: opusModel || model,
        ANTHROPIC_DEFAULT_SONNET_MODEL: sonnetModel || model,
        ANTHROPIC_DEFAULT_HAIKU_MODEL: haikuModel || model,
        ANTHROPIC_DEFAULT_FABLE_MODEL: opusModel || model,
        ANTHROPIC_SMALL_FAST_MODEL: haikuModel || model,
        ANTHROPIC_CUSTOM_MODEL_OPTION: model,
        CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY: "1",
      },
    };
    const merged = deepMerge(current, patch);
    const backup = atomicWriteUtf8WithBackup(paths.claudeCode, JSON.stringify(merged, null, 2) + "\n");
    if (backup) recordBackupEntry({ tool: toolId, targetPath: paths.claudeCode, backupPath: backup });
    return { ok: true, mode: "file", toolId, targetPath: paths.claudeCode, backupPath: backup };
  }

  if (toolId === "codex") {
    const envKey = `CCRU_${slug.toUpperCase().replace(/[^A-Z0-9]/g, "_")}_API_KEY`;
    const existing = fs.existsSync(paths.codexConfig) ? fs.readFileSync(paths.codexConfig, "utf8") : "";
    const nextToml = upsertCodexToml(existing, {
      slug,
      providerName: providerName || slug,
      openaiBase,
      model,
      envKey,
    });
    const backup = atomicWriteUtf8WithBackup(paths.codexConfig, nextToml);
    if (backup) recordBackupEntry({ tool: toolId, targetPath: paths.codexConfig, backupPath: backup });
    const envResult = setUserEnvVar(envKey, apiKey, platform, paths);
    return {
      ok: true,
      mode: "file",
      toolId,
      targetPath: paths.codexConfig,
      backupPath: backup,
      envKey,
      envResult,
    };
  }

  if (toolId === "opencode") {
    const current = safeReadJsonc(paths.opencode);
    const isClaude = /claude/i.test(model);
    const keyId = isClaude ? `${slug}-claude` : slug;
    const providerObj = isClaude
      ? {
          npm: "@ai-sdk/anthropic",
          name: `${providerName || slug} (Claude)`,
          options: {
            baseURL: openaiBase,
            apiKey,
            headers: { Authorization: `Bearer ${apiKey}` },
          },
          models: {
            [model]: { name: model, limit: { context: 200000, output: 32000 } },
          },
        }
      : {
          npm: "@ai-sdk/openai-compatible",
          name: providerName || slug,
          options: { baseURL: openaiBase, apiKey },
          models: {
            [model]: { name: model, limit: { context: 128000, output: 16384 } },
          },
        };
    const patch = {
      $schema: "https://opencode.ai/config.json",
      provider: { [keyId]: providerObj },
      model: `${keyId}/${model}`,
    };
    const merged = deepMerge(current, patch);
    const backup = atomicWriteUtf8WithBackup(paths.opencode, JSON.stringify(merged, null, 2) + "\n");
    if (backup) recordBackupEntry({ tool: toolId, targetPath: paths.opencode, backupPath: backup });
    return {
      ok: true,
      mode: "file",
      toolId,
      targetPath: paths.opencode,
      backupPath: backup,
      warning: fs.existsSync(paths.opencodeJsonc) ? "opencode.jsonc exists and may override model" : null,
    };
  }

  if (toolId === "openclaw") {
    const current = safeReadJsonc(paths.openclaw);
    const patch = {
      models: {
        mode: "merge",
        providers: {
          [slug]: {
            baseUrl: openaiBase,
            apiKey,
            api: "openai-completions",
            authHeader: true,
            models: [{ id: model, name: model }],
          },
        },
      },
      agents: { defaults: { model: { primary: `${slug}/${model}` } } },
    };
    const merged = deepMerge(current, patch);
    const backup = atomicWriteUtf8WithBackup(paths.openclaw, JSON.stringify(merged, null, 2) + "\n");
    if (backup) recordBackupEntry({ tool: toolId, targetPath: paths.openclaw, backupPath: backup });
    return { ok: true, mode: "file", toolId, targetPath: paths.openclaw, backupPath: backup };
  }

  if (toolId === "hermes") {
    const existing = fs.existsSync(paths.hermes) ? fs.readFileSync(paths.hermes, "utf8") : "";
    const nextYaml = upsertHermesYaml(existing, {
      default: model,
      provider: "custom",
      base_url: openaiBase,
      api_key: apiKey,
    });
    const backup = atomicWriteUtf8WithBackup(paths.hermes, nextYaml);
    if (backup) recordBackupEntry({ tool: toolId, targetPath: paths.hermes, backupPath: backup });
    return { ok: true, mode: "file", toolId, targetPath: paths.hermes, backupPath: backup };
  }

  if (toolId === "cursor") {
    return {
      ok: true,
      mode: "manual",
      toolId,
      fields: {
        "OpenAI API Key": apiKey,
        "Override OpenAI Base URL": openaiBase,
        "Model Name": model,
      },
    };
  }

  if (toolId === "claude-desktop") {
    return {
      ok: true,
      mode: "manual",
      toolId,
      fields: {
        "Base URL (без /v1)": host,
        "API Key": apiKey,
        "Model": model,
      },
    };
  }

  if (toolId === "cc-switch" || toolId === "cherry-studio") {
    const links = buildDeepLinks({ providerName, providerSlug: slug, baseUrl: host, apiKey, model });
    return {
      ok: true,
      mode: "deeplink",
      toolId,
      links,
    };
  }

  throw new Error(`Unsupported toolId: ${toolId}`);
}
