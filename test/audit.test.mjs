import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";
import { formatAuditMarkdown, runProxyAudit } from "../src/audit.mjs";

async function startMockProxy(mode) {
  let cacheCall = 0;
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");

      if (body.stream) {
        res.writeHead(200, { "content-type": "text/event-stream" });
        res.write('data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"1 is not prime. "}}\n\n');
        res.write('data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"E=mc^2"}}\n\n');
        res.end("data: [DONE]\n\n");
        return;
      }

      // Thinking signature probe
      if (body.thinking) {
        if (mode === "stripped-sig") {
          res.writeHead(200, { "content-type": "application/json" });
          res.end(
            JSON.stringify({
              content: [
                { type: "thinking", thinking: "Step 1..." }, // missing signature!
                { type: "text", text: "16:33" },
              ],
            })
          );
          return;
        }
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            content: [
              { type: "thinking", thinking: "Step 1...", signature: "sig_0123456789abcdef_valid" },
              { type: "text", text: "16:33" },
            ],
          })
        );
        return;
      }

      // Prompt caching probe
      if (Array.isArray(body.system)) {
        cacheCall++;
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            content: [{ type: "text", text: "OK" }],
            usage:
              cacheCall === 1
                ? { input_tokens: 12, cache_creation_input_tokens: 2210, cache_read_input_tokens: 0 }
                : { input_tokens: 12, cache_creation_input_tokens: 0, cache_read_input_tokens: 2210 },
          })
        );
        return;
      }

      // Tool calling probe
      if (Array.isArray(body.tools)) {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            content: [{ type: "tool_use", id: "tool_1", name: "get_weather", input: { city: "Moscow" } }],
          })
        );
        return;
      }

      // DET_PROMPT
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          content: [{ type: "text", text: "2, 3, 5, 7, 11, 13, 17, 19" }],
          usage: { input_tokens: mode === "injected" ? 412 : 21, output_tokens: 20 },
        })
      );
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((r) => server.close(() => r())),
  };
}

test("runProxyAudit passes all checks on honest mock proxy and redacts key in Markdown", async () => {
  const mock = await startMockProxy("clean");
  try {
    const secret = "sk-secret1234567890abcd";
    const report = await runProxyAudit({
      baseUrl: mock.url,
      apiKey: secret,
      model: "claude-sonnet-5-5",
    });
    assert.equal(report.ok, true);
    assert.equal(report.checks.connectivity.status, "pass");
    assert.equal(report.checks.streaming.status, "pass");
    assert.equal(report.checks.signature.status, "pass");
    assert.equal(report.checks.promptAudit.status, "pass");
    assert.equal(report.checks.promptCache.status, "pass");
    assert.equal(report.checks.toolCalling.status, "pass");

    const md = formatAuditMarkdown(report, "ru");
    assert.ok(!md.includes(secret));
    assert.match(md, /sk-sec\.\.\.abcd/);
  } finally {
    await mock.close();
  }
});

test("runProxyAudit detects stripped thinking.signature and hidden prompt injection", async () => {
  const mockStripped = await startMockProxy("stripped-sig");
  try {
    const rep1 = await runProxyAudit({
      baseUrl: mockStripped.url,
      apiKey: "sk-test12345678901234",
      model: "claude-opus-5-5",
    });
    assert.equal(rep1.ok, false);
    assert.equal(rep1.checks.signature.status, "fail");
  } finally {
    await mockStripped.close();
  }

  const mockInjected = await startMockProxy("injected");
  try {
    const rep2 = await runProxyAudit({
      baseUrl: mockInjected.url,
      apiKey: "sk-test12345678901234",
      model: "claude-opus-5-5",
    });
    assert.equal(rep2.ok, false);
    assert.equal(rep2.checks.promptAudit.status, "fail");
    assert.equal(rep2.checks.promptAudit.inputTokens, 412);
  } finally {
    await mockInjected.close();
  }
});
