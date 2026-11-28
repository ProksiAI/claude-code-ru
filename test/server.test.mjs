import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { startWebServer } from "../src/server.mjs";

test("local web server enforces 127.0.0.1 Host/Origin CSRF checks and serves UI + API", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ccru-srv-"));
  const prevHome = process.env.CCRU_HOME;
  process.env.CCRU_HOME = tmp;
  const app = await startWebServer({ port: 0, webDir: path.resolve("web") });
  try {
    // HTML + JS + CSS
    const htmlRes = await fetch(`${app.url}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /claude-code-ru/);

    const jsRes = await fetch(`${app.url}/app.js`);
    assert.equal(jsRes.status, 200);

    // API state
    const stateRes = await fetch(`${app.url}/api/state`);
    assert.equal(stateRes.status, 200);
    const stateJson = await stateRes.json();
    assert.equal(stateJson.ok, true);
    assert.ok(stateJson.providers.some((p) => p.id === "proksiai"));

    // Reject foreign Origin on POST (CSRF protection)
    const csrfRes = await fetch(`${app.url}/api/profiles`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://evil.example",
      },
      body: JSON.stringify({ name: "Evil", baseUrl: "https://evil.example", apiKey: "sk-1234567890123456" }),
    });
    assert.equal(csrfRes.status, 403);

    // Allow local Origin and apply config in isolated CCRU_HOME
    const applyRes = await fetch(`${app.url}/api/apply`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: app.url,
      },
      body: JSON.stringify({
        providerId: "proksiai",
        baseUrl: "https://proksiai.com",
        apiKey: "sk-localtest1234567890",
        model: "claude-sonnet-5-5",
        toolIds: ["claude-code"],
      }),
    });
    assert.equal(applyRes.status, 200);
    const applyJson = await applyRes.json();
    assert.equal(applyJson.ok, true);
    assert.equal(applyJson.profiles.profiles.length, 1);
    assert.ok(!applyJson.profiles.profiles[0].apiKey.includes("1234567890"));
  } finally {
    await app.close();
    if (prevHome === undefined) delete process.env.CCRU_HOME;
    else process.env.CCRU_HOME = prevHome;
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
