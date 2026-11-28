import { spawnSync, spawn } from "node:child_process";

const CHECK_TOOLS = [
  { id: "node", bin: "node", args: ["--version"], required: true },
  { id: "npm", bin: "npm", args: ["--version"], required: true },
  { id: "git", bin: "git", args: ["--version"], required: false },
  { id: "claude", bin: "claude", args: ["--version"], pkg: "@anthropic-ai/claude-code" },
  { id: "codex", bin: "codex", args: ["--version"], pkg: "@openai/codex" },
  { id: "opencode", bin: "opencode", args: ["--version"], pkg: "opencode-ai" },
];

export const INSTALLABLE_PACKAGES = {
  "claude-code": "@anthropic-ai/claude-code",
  codex: "@openai/codex",
  opencode: "opencode-ai",
};

function runCheck(bin, args) {
  const isWin = process.platform === "win32";
  const res = spawnSync(bin, args, {
    encoding: "utf8",
    timeout: 6000,
    shell: isWin,
    windowsHide: true,
  });
  if (res.error || res.status !== 0) {
    return { installed: false, version: null };
  }
  const out = `${res.stdout || ""}`.trim().split(/\r?\n/)[0] || "";
  return { installed: true, version: out };
}

export function runDoctor() {
  return CHECK_TOOLS.map((tool) => {
    const status = runCheck(tool.bin, tool.args);
    return {
      id: tool.id,
      bin: tool.bin,
      pkg: tool.pkg || null,
      required: !!tool.required,
      ...status,
    };
  });
}

export function installCliPackage(targetId) {
  const pkg = INSTALLABLE_PACKAGES[targetId];
  if (!pkg) {
    return Promise.reject(new Error(`Unknown install target: ${targetId}`));
  }
  return new Promise((resolve) => {
    const isWin = process.platform === "win32";
    const child = spawn("npm", ["install", "-g", pkg], {
      shell: isWin,
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => {
      stdout += d.toString();
    });
    child.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    child.on("error", (err) => {
      resolve({ ok: false, pkg, code: -1, stdout, stderr: err.message });
    });
    child.on("close", (code) => {
      resolve({ ok: code === 0, pkg, code, stdout: stdout.slice(-4000), stderr: stderr.slice(-4000) });
    });
  });
}
