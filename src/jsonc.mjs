import fs from "node:fs";
import path from "node:path";

/**
 * Strip UTF-8 BOM, line/block comments, and trailing commas outside string literals.
 */
export function stripJsonc(input) {
  let s = String(input ?? "");
  if (s.charCodeAt(0) === 0xfeff) s = s.slice(1);
  let out = "";
  let i = 0;
  const n = s.length;
  let inStr = false;
  let esc = false;

  while (i < n) {
    const ch = s[i];
    if (inStr) {
      out += ch;
      if (esc) {
        esc = false;
      } else if (ch === "\\") {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
      }
      i++;
    } else if (ch === '"') {
      inStr = true;
      out += ch;
      i++;
    } else if (ch === "/" && i + 1 < n && s[i + 1] === "/") {
      i += 2;
      while (i < n && s[i] !== "\n") i++;
    } else if (ch === "/" && i + 1 < n && s[i + 1] === "*") {
      i += 2;
      while (i + 1 < n && !(s[i] === "*" && s[i + 1] === "/")) i++;
      i = Math.min(n, i + 2);
    } else if (ch === ",") {
      let j = i + 1;
      while (j < n) {
        const c = s[j];
        if (c === " " || c === "\t" || c === "\n" || c === "\r") {
          j++;
        } else if (c === "/" && j + 1 < n && s[j + 1] === "/") {
          j += 2;
          while (j < n && s[j] !== "\n") j++;
        } else if (c === "/" && j + 1 < n && s[j + 1] === "*") {
          j += 2;
          while (j + 1 < n && !(s[j] === "*" && s[j + 1] === "/")) j++;
          j = Math.min(n, j + 2);
        } else {
          break;
        }
      }
      if (j < n && (s[j] === "}" || s[j] === "]")) {
        i++;
      } else {
        out += ch;
        i++;
      }
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

export function isPlainObject(v) {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

export function deepMerge(a, b) {
  if (isPlainObject(a) && isPlainObject(b)) {
    const out = { ...a };
    for (const k of Object.keys(b)) {
      out[k] = Object.prototype.hasOwnProperty.call(a, k) ? deepMerge(a[k], b[k]) : deepMerge(undefined, b[k]);
    }
    return out;
  }
  if (Array.isArray(b)) return b.slice();
  if (isPlainObject(b)) return deepMerge({}, b);
  return b;
}

export function safeReadJsonc(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const stat = fs.statSync(filePath);
  if (stat.size === 0) return {};
  const raw = fs.readFileSync(filePath, "utf8");
  const clean = stripJsonc(raw).trim();
  if (!clean) return {};
  const parsed = JSON.parse(clean);
  if (!isPlainObject(parsed)) {
    throw new Error(`Expected JSON object in ${filePath}`);
  }
  return parsed;
}

export function formatBackupStamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    date.getFullYear() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    "-" +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    pad(date.getSeconds())
  );
}

export function createBackupIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const stat = fs.statSync(filePath);
  if (stat.size === 0) return null;
  let backupPath = `${filePath}.bak.${formatBackupStamp()}`;
  let idx = 1;
  while (fs.existsSync(backupPath)) {
    backupPath = `${filePath}.bak.${formatBackupStamp()}-${idx++}`;
  }
  fs.copyFileSync(filePath, backupPath);
  return backupPath;
}

export function atomicWriteUtf8WithBackup(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const backupPath = createBackupIfExists(filePath);
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, content, { encoding: "utf8" });
  fs.renameSync(tmpPath, filePath);
  return backupPath;
}
