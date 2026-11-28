import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");

const MODULE_FILES = [
  "src/i18n.mjs",
  "src/paths.mjs",
  "src/jsonc.mjs",
  "src/providers.mjs",
  "src/profiles.mjs",
  "src/configurators.mjs",
  "src/installer.mjs",
  "src/audit.mjs",
  "src/open-browser.mjs",
  "src/server.mjs",
  "bin/claude-code-ru.mjs",
];

function resolveImportTarget(fromFile, spec) {
  if (!spec.startsWith(".")) return spec;
  const fromDir = path.dirname(fromFile);
  const resolved = path.posix.normalize(path.posix.join(fromDir.replace(/\\/g, "/"), spec));
  return resolved;
}

function esmToCjs(source, fileId) {
  let code = source.replace(/^#![^\n]*\n/, "");

  // 1. Named / default / namespace imports (single or multiline)
  code = code.replace(
    /^\s*import\s+([\s\S]*?)\s+from\s+["']([^"']+)["'];?\s*$/gm,
    (_m, specifiers, sourceSpec) => {
      const target = resolveImportTarget(fileId, sourceSpec);
      const req = `__req(${JSON.stringify(target)})`;
      const trimmed = specifiers.trim();
      if (trimmed.startsWith("{")) {
        const mapped = trimmed.replace(/\s+as\s+/g, ": ");
        return `const ${mapped} = ${req};`;
      }
      if (trimmed.startsWith("* as ")) {
        const name = trimmed.slice(5).trim();
        return `const ${name} = ${req};`;
      }
      return `const ${trimmed} = ${req};`;
    }
  );

  // 2. Collect exported declarations cleanly
  const exportedNames = [];
  code = code.replace(/^export\s+(async\s+)?function\s+([A-Za-z0-9_$]+)/gm, (_m, asyncKw, name) => {
    exportedNames.push(name);
    return `${asyncKw || ""}function ${name}`;
  });
  code = code.replace(/^export\s+(const|let|var)\s+([A-Za-z0-9_$]+)/gm, (_m, kind, name) => {
    exportedNames.push(name);
    return `${kind} ${name}`;
  });
  code = code.replace(/^export\s+class\s+([A-Za-z0-9_$]+)/gm, (_m, name) => {
    exportedNames.push(name);
    return `class ${name}`;
  });

  if (exportedNames.length) {
    const assigns = exportedNames.map((n) => `exports.${n} = ${n};`).join("\n");
    code = `${code}\n${assigns}\n`;
  }
  return code;
}

function build() {
  fs.mkdirSync(DIST, { recursive: true });

  const webAssets = {
    "index.html": fs.readFileSync(path.join(ROOT, "web", "index.html"), "utf8"),
    "app.css": fs.readFileSync(path.join(ROOT, "web", "app.css"), "utf8"),
    "app.js": fs.readFileSync(path.join(ROOT, "web", "app.js"), "utf8"),
  };

  const modulesCode = MODULE_FILES.map((fileId) => {
    const src = fs.readFileSync(path.join(ROOT, fileId), "utf8");
    const cjs = esmToCjs(src, fileId);
    return `  ${JSON.stringify(fileId)}: function(exports, module, __req) {\n${cjs}\n  }`;
  }).join(",\n");

  const bundle = `#!/usr/bin/env node
"use strict";
globalThis.__CCRU_EMBEDDED_WEB__ = ${JSON.stringify(webAssets)};
const __modules = {
${modulesCode}
};
const __cache = {};
function __req(id) {
  if (!id.startsWith("src/") && !id.startsWith("bin/")) {
    return require(id);
  }
  if (__cache[id]) return __cache[id].exports;
  const fn = __modules[id];
  if (!fn) throw new Error("Missing bundled module: " + id);
  const mod = { exports: {} };
  __cache[id] = mod;
  fn(mod.exports, mod, __req);
  return mod.exports;
}
__req("bin/claude-code-ru.mjs");
`;

  const outCjs = path.join(DIST, "claude-code-ru.cjs");
  fs.writeFileSync(outCjs, bundle, "utf8");

  const seaConfig = {
    main: "dist/claude-code-ru.cjs",
    output: "dist/sea-prep.blob",
    disableExperimentalSEAWarning: true,
    useSnapshot: false,
    useCodeCache: false,
  };
  const outSea = path.join(DIST, "sea-config.json");
  fs.writeFileSync(outSea, JSON.stringify(seaConfig, null, 2) + "\n", "utf8");

  console.log(`Built ${outCjs} (${Buffer.byteLength(bundle)} bytes) and ${outSea}`);
}

build();
