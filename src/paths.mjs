import os from "node:os";
import path from "node:path";

export function getHomeDir() {
  const override = process.env.CCRU_HOME;
  if (override && override.trim()) return path.resolve(override.trim());
  return os.homedir();
}

export function getLocalAppDataDir() {
  const override = process.env.CCRU_HOME;
  if (override && override.trim()) return path.join(path.resolve(override.trim()), "AppData", "Local");
  if (process.env.LOCALAPPDATA) return process.env.LOCALAPPDATA;
  return path.join(getHomeDir(), "AppData", "Local");
}

export function getXdgConfigHome() {
  const override = process.env.CCRU_HOME;
  if (override && override.trim()) return path.join(path.resolve(override.trim()), ".config");
  if (process.env.XDG_CONFIG_HOME) return process.env.XDG_CONFIG_HOME;
  return path.join(getHomeDir(), ".config");
}

export function getStateDir() {
  return path.join(getHomeDir(), ".claude-code-ru");
}

export function getProfilesPath() {
  return path.join(getStateDir(), "profiles.json");
}

export function getBackupsIndexPath() {
  return path.join(getStateDir(), "backups.json");
}

export function getToolPaths(platform = process.platform) {
  const home = getHomeDir();
  const xdg = getXdgConfigHome();
  const hermesDir = process.env.HERMES_HOME && !process.env.CCRU_HOME
    ? process.env.HERMES_HOME
    : platform === "win32"
      ? path.join(getLocalAppDataDir(), "hermes")
      : path.join(home, ".hermes");

  return {
    claudeCode: path.join(home, ".claude", "settings.json"),
    codexConfig: path.join(home, ".codex", "config.toml"),
    opencode: path.join(xdg, "opencode", "opencode.json"),
    opencodeJsonc: path.join(xdg, "opencode", "opencode.jsonc"),
    openclaw: path.join(home, ".openclaw", "openclaw.json"),
    hermes: path.join(hermesDir, "config.yaml"),
    shellRcFiles: [
      path.join(home, ".zshrc"),
      path.join(home, ".bashrc"),
      path.join(home, ".bash_profile"),
    ],
  };
}
