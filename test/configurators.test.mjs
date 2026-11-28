import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { applyToolConfig, buildDeepLinks } from "../src/configurators.mjs";
import { stripJsonc } from "../src/jsonc.mjs";
import { listBackups, restoreBackup } from "../src/profiles.mjs";

function makeTempHome() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "ccru-cfg-"));
}

test("stripJsonc removes BOM, comments, and trailing commas without corrupting strings", () => {
  const raw = '\uFEFF{\n  // line comment\n  "url": "https://proksiai.com//v1", /* block */\n  "a": 1,\n}\n';
  const parsed = JSON.parse(stripJsonc(raw));
  assert.equal(parsed.url, "https://proksiai.com//v1");
  assert.equal(parsed.a, 1);
});

test("configurators write claude-code, codex, opencode, openclaw, hermes in isolated CCRU_HOME with backups & restore", () => {
  const tmp = makeTempHome();
  const prevHome = process.env.CCRU_HOME;
  process.env.CCRU_HOME = tmp;
  try {
    // Seed existing claude settings with custom user keys and JSONC comment
    const claudeDir = path.join(tmp, ".claude");
    fs.mkdirSync(claudeDir, { recursive: true });
    const claudeFile = path.join(claudeDir, "settings.json");
    fs.writeFileSync(claudeFile, '{\n  // keep me\n  "permissions": { "allow": ["Bash(ls)"] },\n  "env": { "FOO": "bar" }\n}\n', "utf8");

    const r1 = applyToolConfig({
      toolId: "claude-code",
      providerId: "proksiai",
      providerName: "ProksiAI",
      baseUrl: "https://proksiai.com/v1",
      apiKey: "sk-test1234567890abcdef",
      model: "claude-opus-5-5",
    });
    assert.equal(r1.ok, true);
    assert.ok(r1.backupPath && fs.existsSync(r1.backupPath));

    const written = JSON.parse(fs.readFileSync(claudeFile, "utf8"));
    assert.equal(written.permissions.allow[0], "Bash(ls)");
    assert.equal(written.env.FOO, "bar");
    assert.equal(written.env.ANTHROPIC_BASE_URL, "https://proksiai.com");
    assert.equal(written.env.ANTHROPIC_AUTH_TOKEN, "sk-test1234567890abcdef");
    assert.equal(written.env.ANTHROPIC_MODEL, "claude-opus-5-5");

    // Codex
    const rCodex = applyToolConfig({
      toolId: "codex",
      providerId: "proksiai",
      providerName: "ProksiAI",
      baseUrl: "https://proksiai.com",
      apiKey: "sk-test1234567890abcdef",
      model: "gpt-6.1-sol",
    });
    assert.equal(rCodex.ok, true);
    const toml = fs.readFileSync(path.join(tmp, ".codex", "config.toml"), "utf8");
    assert.match(toml, /base_url = "https:\/\/proksiai\.com\/v1"/);
    assert.match(toml, /wire_api = "responses"/);

    // OpenCode (Claude uses @ai-sdk/anthropic)
    const rOpenCode = applyToolConfig({
      toolId: "opencode",
      providerId: "proksiai",
      providerName: "ProksiAI",
      baseUrl: "https://proksiai.com",
      apiKey: "sk-test1234567890abcdef",
      model: "claude-sonnet-5-5",
    });
    assert.equal(rOpenCode.ok, true);
    const oc = JSON.parse(fs.readFileSync(path.join(tmp, ".config", "opencode", "opencode.json"), "utf8"));
    assert.equal(oc.provider["proksiai-claude"].npm, "@ai-sdk/anthropic");
    assert.equal(oc.model, "proksiai-claude/claude-sonnet-5-5");

    // OpenClaw & Hermes
    applyToolConfig({
      toolId: "openclaw",
      providerId: "aitunnel",
      providerName: "AITunnel",
      baseUrl: "https://api.aitunnel.ru",
      apiKey: "sk-test1234567890abcdef",
      model: "gpt-6.1-sol",
    });
    const claw = JSON.parse(fs.readFileSync(path.join(tmp, ".openclaw", "openclaw.json"), "utf8"));
    assert.equal(claw.agents.defaults.model.primary, "aitunnel/gpt-6.1-sol");

    applyToolConfig({
      toolId: "hermes",
      providerId: "proksiai",
      providerName: "ProksiAI",
      baseUrl: "https://proksiai.com",
      apiKey: "sk-test1234567890abcdef",
      model: "claude-sonnet-5-5",
      platform: "linux",
    });
    const hermesYaml = fs.readFileSync(path.join(tmp, ".hermes", "config.yaml"), "utf8");
    assert.match(hermesYaml, /base_url: "https:\/\/proksiai\.com\/v1"/);

    // Deep links
    const links = buildDeepLinks({
      providerName: "ProksiAI",
      providerSlug: "proksiai",
      baseUrl: "https://proksiai.com",
      apiKey: "sk-test1234567890abcdef",
      model: "claude-sonnet-5-5",
    });
    assert.ok(links.ccSwitchClaude.startsWith("ccswitch://v1/import?"));
    assert.ok(links.cherryStudio.startsWith("cherrystudio://providers/api-keys?v=1&data="));

    // Backup restore
    const backups = listBackups();
    assert.ok(backups.length >= 1);
    const claudeBackup = backups.find((b) => b.tool === "claude-code");
    assert.ok(claudeBackup);
    restoreBackup(claudeBackup.id);
    const restoredRaw = fs.readFileSync(claudeFile, "utf8");
    assert.match(restoredRaw, /\/\/ keep me/);
  } finally {
    if (prevHome === undefined) delete process.env.CCRU_HOME;
    else process.env.CCRU_HOME = prevHome;
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
