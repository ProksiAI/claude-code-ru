import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getBackupsIndexPath, getProfilesPath, getStateDir } from "./paths.mjs";
import { atomicWriteUtf8WithBackup } from "./jsonc.mjs";

export function maskApiKey(key) {
  const s = String(key || "").trim();
  if (!s) return "";
  if (s.length <= 10) return `${s.slice(0, 3)}***`;
  return `${s.slice(0, 6)}...${s.slice(-4)}`;
}

function readJsonFile(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return raw.trim() ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(tmp, filePath);
}

export function loadProfilesState() {
  const state = readJsonFile(getProfilesPath(), { activeId: null, profiles: [] });
  if (!Array.isArray(state.profiles)) state.profiles = [];
  return state;
}

export function listProfiles({ redacted = true } = {}) {
  const state = loadProfilesState();
  return {
    activeId: state.activeId || null,
    profiles: state.profiles.map((p) => ({
      ...p,
      apiKey: redacted ? maskApiKey(p.apiKey) : p.apiKey,
      hasKey: !!p.apiKey,
    })),
  };
}

export function getProfileById(id) {
  const state = loadProfilesState();
  return state.profiles.find((p) => p.id === id) || null;
}

export function saveProfile(input) {
  const state = loadProfilesState();
  const id = String(input.id || "").trim() || crypto.randomUUID().slice(0, 8);
  const now = new Date().toISOString();
  const existing = state.profiles.find((p) => p.id === id);
  const next = {
    id,
    name: String(input.name || input.providerId || "Profile").trim(),
    providerId: String(input.providerId || "custom").trim(),
    baseUrl: String(input.baseUrl || "").trim().replace(/\/+$/, ""),
    apiKey: String(input.apiKey || existing?.apiKey || "").trim(),
    model: String(input.model || "claude-sonnet-5-5").trim(),
    opusModel: String(input.opusModel || "").trim(),
    sonnetModel: String(input.sonnetModel || "").trim(),
    haikuModel: String(input.haikuModel || "").trim(),
    updatedAt: now,
    createdAt: existing?.createdAt || now,
  };
  const idx = state.profiles.findIndex((p) => p.id === id);
  if (idx >= 0) state.profiles[idx] = next;
  else state.profiles.push(next);
  if (input.activate !== false) state.activeId = id;
  writeJsonFile(getProfilesPath(), state);
  return { ...next, apiKey: maskApiKey(next.apiKey), hasKey: !!next.apiKey };
}

export function deleteProfile(id) {
  const state = loadProfilesState();
  const before = state.profiles.length;
  state.profiles = state.profiles.filter((p) => p.id !== id);
  if (state.activeId === id) {
    state.activeId = state.profiles[0]?.id || null;
  }
  writeJsonFile(getProfilesPath(), state);
  return state.profiles.length < before;
}

export function recordBackupEntry({ tool, targetPath, backupPath }) {
  if (!backupPath) return null;
  const list = readJsonFile(getBackupsIndexPath(), []);
  const entry = {
    id: crypto.randomUUID().slice(0, 10),
    tool,
    targetPath: path.resolve(targetPath),
    backupPath: path.resolve(backupPath),
    createdAt: new Date().toISOString(),
  };
  list.unshift(entry);
  writeJsonFile(getBackupsIndexPath(), list.slice(0, 100));
  return entry;
}

export function listBackups() {
  const list = readJsonFile(getBackupsIndexPath(), []);
  return list.filter((item) => item && item.backupPath && fs.existsSync(item.backupPath));
}

export function restoreBackup(backupId) {
  const list = listBackups();
  const entry = list.find((b) => b.id === backupId);
  if (!entry) {
    throw new Error("Backup not found");
  }
  const stateDir = path.resolve(getStateDir());
  const content = fs.readFileSync(entry.backupPath, "utf8");
  if (!entry.targetPath || entry.targetPath === stateDir) {
    throw new Error("Invalid backup target");
  }
  const safetyBackup = atomicWriteUtf8WithBackup(entry.targetPath, content);
  if (safetyBackup) {
    recordBackupEntry({ tool: `${entry.tool}-pre-restore`, targetPath: entry.targetPath, backupPath: safetyBackup });
  }
  return { restoredTo: entry.targetPath, fromBackup: entry.backupPath };
}
