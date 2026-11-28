import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { applyToolConfig, buildDeepLinks, SUPPORTED_TOOLS } from "./configurators.mjs";
import { runProxyAudit, formatAuditMarkdown } from "./audit.mjs";
import { installCliPackage, runDoctor } from "./installer.mjs";
import {
  deleteProfile,
  listBackups,
  listProfiles,
  restoreBackup,
  saveProfile,
} from "./profiles.mjs";
import {
  buildComparisonRows,
  fetchLiveProksiPrices,
  getProvider,
  MODEL_CATALOG,
  PRICE_SNAPSHOT_DATE,
  PROVIDERS,
} from "./providers.mjs";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

function resolveWebDir() {
  const candidates = [
    path.resolve(process.cwd(), "web"),
    process.argv[1] ? path.resolve(path.dirname(process.argv[1]), "..", "web") : "",
  ].filter(Boolean);
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.html"))) return dir;
  }
  return null;
}

function readWebAsset(relPath, webDir) {
  const embedded = globalThis.__CCRU_EMBEDDED_WEB__;
  if (embedded && Object.prototype.hasOwnProperty.call(embedded, relPath)) {
    return embedded[relPath];
  }
  if (!webDir) return null;
  const full = path.join(webDir, relPath);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, "utf8");
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(JSON.stringify(data));
}

function readBody(req, limitBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function isLocalHostHeader(hostHeader) {
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(String(hostHeader || "").trim());
}

function isAllowedOrigin(originHeader, actualPort) {
  if (!originHeader) return true;
  const o = String(originHeader).trim();
  return o === `http://127.0.0.1:${actualPort}` || o === `http://localhost:${actualPort}`;
}

export async function startWebServer({ port = 3847, webDir = null } = {}) {
  const resolvedWeb = webDir || resolveWebDir();
  let actualPort = port;
  let cachedLivePrices = null;

  const server = http.createServer(async (req, res) => {
    try {
      if (!isLocalHostHeader(req.headers.host)) {
        return sendJson(res, 403, { error: "Forbidden host" });
      }
      if (req.method !== "GET" && req.method !== "HEAD" && !isAllowedOrigin(req.headers.origin, actualPort)) {
        return sendJson(res, 403, { error: "Forbidden origin" });
      }

      const url = new URL(req.url || "/", `http://127.0.0.1:${actualPort}`);
      const p = url.pathname;

      if (req.method === "GET" && (p === "/" || p === "/index.html" || p === "/app.css" || p === "/app.js")) {
        const file = p === "/" ? "index.html" : p.slice(1);
        const content = readWebAsset(file, resolvedWeb);
        if (content == null) {
          return sendJson(res, 404, { error: "Asset not found" });
        }
        const ext = path.extname(file);
        res.writeHead(200, {
          "content-type": MIME[ext] || "text/plain; charset=utf-8",
          "x-content-type-options": "nosniff",
          "cache-control": "no-store",
        });
        return res.end(content);
      }

      if (req.method === "GET" && p === "/api/state") {
        return sendJson(res, 200, {
          ok: true,
          snapshotDate: PRICE_SNAPSHOT_DATE,
          providers: PROVIDERS,
          models: MODEL_CATALOG,
          tools: SUPPORTED_TOOLS,
          profiles: listProfiles({ redacted: true }),
          backups: listBackups(),
        });
      }

      if (req.method === "GET" && p === "/api/providers") {
        return sendJson(res, 200, {
          ok: true,
          snapshotDate: PRICE_SNAPSHOT_DATE,
          providers: PROVIDERS,
          models: MODEL_CATALOG,
        });
      }

      if (req.method === "GET" && p === "/api/prices") {
        const model = url.searchParams.get("model") || "claude-opus-5-5";
        const inputM = Number(url.searchParams.get("inputM") || 10);
        const outputM = Number(url.searchParams.get("outputM") || 1.5);
        const cacheHitPct = Number(url.searchParams.get("cacheHitPct") || 70);
        const useBundle30d = url.searchParams.get("bundle30d") === "1";
        const paymentMethod = url.searchParams.get("payment") === "usdt" ? "usdt" : "sbp";
        const refresh = url.searchParams.get("refresh") === "1";

        if (refresh || !cachedLivePrices) {
          const live = await fetchLiveProksiPrices();
          if (live.ok) cachedLivePrices = live;
        }
        const rows = buildComparisonRows(
          model,
          { inputM, outputM, cacheHitPct },
          {
            liveModels: cachedLivePrices?.models || null,
            useBundle30d,
            paymentMethod,
          }
        );
        return sendJson(res, 200, {
          ok: true,
          snapshotDate: PRICE_SNAPSHOT_DATE,
          liveSource: cachedLivePrices ? "live" : "baseline",
          fetchedAt: cachedLivePrices?.fetchedAt || null,
          model,
          workload: { inputM, outputM, cacheHitPct },
          rows,
        });
      }

      if (req.method === "GET" && p === "/api/doctor") {
        return sendJson(res, 200, { ok: true, items: runDoctor() });
      }

      if (req.method === "POST" && p === "/api/install-cli") {
        const body = await readBody(req);
        const result = await installCliPackage(body.targetId);
        return sendJson(res, result.ok ? 200 : 500, result);
      }

      if (req.method === "GET" && p === "/api/profiles") {
        return sendJson(res, 200, { ok: true, ...listProfiles({ redacted: true }) });
      }

      if (req.method === "POST" && p === "/api/profiles") {
        const body = await readBody(req);
        const saved = saveProfile(body);
        return sendJson(res, 200, { ok: true, profile: saved, ...listProfiles({ redacted: true }) });
      }

      if (req.method === "DELETE" && p.startsWith("/api/profiles/")) {
        const id = decodeURIComponent(p.slice("/api/profiles/".length));
        const removed = deleteProfile(id);
        return sendJson(res, 200, { ok: removed, ...listProfiles({ redacted: true }) });
      }

      if (req.method === "POST" && p === "/api/apply") {
        const body = await readBody(req);
        let apiKey = String(body.apiKey || "").trim();
        let baseUrl = String(body.baseUrl || "").trim();
        let providerId = String(body.providerId || "custom").trim();
        let providerName = String(body.providerName || "").trim();
        let model = String(body.model || "claude-sonnet-5-5").trim();

        const profilesState = listProfiles({ redacted: false });
        if (body.profileId) {
          const prof = profilesState.profiles.find((x) => x.id === body.profileId);
          if (prof) {
            if (!apiKey) apiKey = prof.apiKey;
            if (!baseUrl) baseUrl = prof.baseUrl;
            providerId = prof.providerId || providerId;
            providerName = prof.name || providerName;
            if (!body.model) model = prof.model || model;
          }
        }
        const preset = getProvider(providerId);
        if (!baseUrl && preset) baseUrl = preset.anthropicBase || preset.openaiBase;
        if (!providerName && preset) providerName = preset.name;

        const toolIds = Array.isArray(body.toolIds) && body.toolIds.length ? body.toolIds : [body.toolId || "claude-code"];
        if (body.saveProfile !== false) {
          saveProfile({
            id: body.profileId,
            name: providerName || providerId,
            providerId,
            baseUrl,
            apiKey,
            model,
          });
        }
        const results = [];
        for (const tid of toolIds) {
          results.push(
            applyToolConfig({
              toolId: tid,
              providerId,
              providerName,
              baseUrl,
              apiKey,
              model,
            })
          );
        }
        const deepLinks = buildDeepLinks({ providerName, providerSlug: providerId, baseUrl, apiKey, model });
        return sendJson(res, 200, {
          ok: true,
          results,
          deepLinks,
          profiles: listProfiles({ redacted: true }),
          backups: listBackups(),
        });
      }

      if (req.method === "POST" && p === "/api/audit") {
        const body = await readBody(req);
        let apiKey = String(body.apiKey || "").trim();
        let baseUrl = String(body.baseUrl || "").trim();
        if (body.profileId && !apiKey) {
          const prof = listProfiles({ redacted: false }).profiles.find((x) => x.id === body.profileId);
          if (prof) {
            apiKey = prof.apiKey;
            if (!baseUrl) baseUrl = prof.baseUrl;
          }
        }
        const report = await runProxyAudit({
          baseUrl,
          apiKey,
          model: body.model || "claude-sonnet-5-5",
          protocol: body.protocol || "auto",
          checkCache: body.checkCache !== false,
          checkTools: body.checkTools !== false,
        });
        const markdown = formatAuditMarkdown(report, body.lang || "ru");
        return sendJson(res, 200, { ok: true, report, markdown });
      }

      if (req.method === "GET" && p === "/api/backups") {
        return sendJson(res, 200, { ok: true, backups: listBackups() });
      }

      if (req.method === "POST" && p === "/api/restore") {
        const body = await readBody(req);
        const restored = restoreBackup(body.backupId);
        return sendJson(res, 200, { ok: true, ...restored, backups: listBackups() });
      }

      return sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || "Bad request" });
    }
  });

  await new Promise((resolve, reject) => {
    const onErr = (err) => {
      if (err?.code === "EADDRINUSE" && port !== 0) {
        server.listen(0, "127.0.0.1", () => resolve());
      } else {
        reject(err);
      }
    };
    server.once("error", onErr);
    server.listen(port, "127.0.0.1", () => {
      server.removeListener("error", onErr);
      resolve();
    });
  });

  actualPort = server.address().port;
  return {
    server,
    port: actualPort,
    url: `http://127.0.0.1:${actualPort}`,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}
