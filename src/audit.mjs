import { maskApiKey } from "./profiles.mjs";
import { normalizeUrls } from "./providers.mjs";

export const DET_PROMPT = "List the first 8 prime numbers separated by commas, nothing else.";
export const TRACE_PROMPT = "Explain in one concise sentence why 1 is not a prime number, then write E=mc^2.";
export const SIG_PROMPT =
  "A train leaves at 09:17 and arrives at 14:52 the same day. A second train leaves at 10:05; its trip is 38 minutes shorter, then it waits 1 h 26 min and returns on a trip 12 minutes longer than the first train's. When is it back? Reply with the time only.";

const PRIMES = ["2", "3", "5", "7", "11", "13", "17", "19"];
const SIG_THINKING = [{ type: "adaptive" }, { type: "enabled", budget_tokens: 1024 }];

// Deterministic ~2200-token block (>2048 tokens) to trigger Anthropic ephemeral prompt caching reliably.
function buildCacheContextBlock() {
  const unit =
    "Module diagnostics record: latency_budget=250ms, retry_policy=exponential_backoff, cache_mode=ephemeral, signature_verification=strict, endpoint_protocol=anthropic_messages, token_accounting=exact. ";
  return unit.repeat(68).trim();
}

function tokenizeWords(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}=]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function checkPrimesAnswer(content) {
  const toks = tokenizeWords(content);
  if (toks.length < PRIMES.length) return false;
  for (let i = 0; i < PRIMES.length; i++) {
    if (toks[i] !== PRIMES[i]) return false;
  }
  return true;
}

async function httpJson(url, headers, body, timeoutMs = 25000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const t0 = performance.now();
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const text = await res.text();
    const elapsedMs = Math.round(performance.now() - t0);
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text.slice(0, 400) };
    }
    return { status: res.status, json, text, elapsedMs, headers: Object.fromEntries(res.headers.entries()) };
  } catch (err) {
    return { status: 0, json: { error: err?.message || "network error" }, text: "", elapsedMs: Math.round(performance.now() - t0), headers: {} };
  } finally {
    clearTimeout(timer);
  }
}

async function httpStream(url, headers, body, protocol, timeoutMs = 30000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const t0 = performance.now();
  let ttftMs = null;
  let textOut = "";
  let chunks = 0;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify({ ...body, stream: true }),
      signal: ctrl.signal,
    });
    if (res.status !== 200 || !res.body) {
      const errText = await res.text().catch(() => "");
      return { status: res.status, ttftMs: null, totalMs: Math.round(performance.now() - t0), text: "", error: errText.slice(0, 300) };
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const ev = JSON.parse(data);
          let delta = "";
          if (protocol === "anthropic") {
            if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") {
              delta = ev.delta.text || "";
            }
          } else {
            delta = ev.choices?.[0]?.delta?.content || "";
          }
          if (delta) {
            if (ttftMs === null) ttftMs = Math.round(performance.now() - t0);
            textOut += delta;
            chunks++;
          }
        } catch {
          // ignore partial/non-JSON SSE frames
        }
      }
    }
    const totalMs = Math.round(performance.now() - t0);
    return { status: 200, ttftMs: ttftMs ?? totalMs, totalMs, text: textOut, chunks };
  } catch (err) {
    return { status: 0, ttftMs: null, totalMs: Math.round(performance.now() - t0), text: "", error: err?.message || "stream error" };
  } finally {
    clearTimeout(timer);
  }
}

function anthropicHeaders(apiKey) {
  return {
    "x-api-key": apiKey,
    authorization: `Bearer ${apiKey}`,
    "anthropic-version": "2023-06-01",
  };
}

function openaiHeaders(apiKey) {
  return {
    authorization: `Bearer ${apiKey}`,
  };
}

function extractError(json, status) {
  if (!json) return `HTTP ${status}`;
  if (typeof json.error === "string") return json.error;
  if (json.error?.message) return json.error.message;
  if (json.message) return json.message;
  if (json.raw) return json.raw;
  return `HTTP ${status}`;
}

export async function runProxyAudit({
  baseUrl,
  apiKey,
  model = "claude-sonnet-5-5",
  protocol = "auto",
  checkCache = true,
  checkTools = true,
}) {
  const { host, openaiBase } = normalizeUrls(baseUrl);
  if (!host) throw new Error("Base URL is required");
  if (!String(apiKey || "").trim()) throw new Error("API key is required");

  const resolvedProto = protocol === "auto" ? (/claude/i.test(model) ? "anthropic" : "openai") : protocol;
  const endpoint = resolvedProto === "anthropic" ? `${openaiBase}/messages` : `${openaiBase}/chat/completions`;
  const headers = resolvedProto === "anthropic" ? anthropicHeaders(apiKey) : openaiHeaders(apiKey);
  const startedAt = new Date().toISOString();

  const checks = {
    connectivity: { status: "na", detail: "" },
    streaming: { status: "na", ttftMs: null, totalMs: null, detail: "" },
    signature: { status: "na", type: null, preview: null, detail: "" },
    promptAudit: { status: "na", inputTokens: null, answerOk: null, detail: "" },
    promptCache: { status: "na", createdTokens: null, readTokens: null, detail: "" },
    toolCalling: { status: "na", detail: "" },
  };

  // 1) Prompt Audit + Connectivity (deterministic prompt)
  const detReq =
    resolvedProto === "anthropic"
      ? { model, max_tokens: 128, temperature: 0, messages: [{ role: "user", content: DET_PROMPT }] }
      : { model, max_tokens: 128, temperature: 0, seed: 42, messages: [{ role: "user", content: DET_PROMPT }] };

  let detRes = await httpJson(endpoint, headers, detReq);
  if (detRes.status === 400 && /temperature|seed/i.test(extractError(detRes.json, 400))) {
    const cleanReq = { ...detReq };
    delete cleanReq.temperature;
    delete cleanReq.seed;
    detRes = await httpJson(endpoint, headers, cleanReq);
  }

  if (detRes.status !== 200) {
    const msg = extractError(detRes.json, detRes.status);
    checks.connectivity = { status: "fail", httpStatus: detRes.status, detail: msg };
    return {
      ok: false,
      host,
      endpoint,
      protocol: resolvedProto,
      model,
      maskedKey: maskApiKey(apiKey),
      startedAt,
      checks,
    };
  }

  checks.connectivity = {
    status: "pass",
    httpStatus: 200,
    latencyMs: detRes.elapsedMs,
    detail: `HTTP 200 (${detRes.elapsedMs} ms)`,
  };

  const detText =
    resolvedProto === "anthropic"
      ? (Array.isArray(detRes.json?.content)
          ? detRes.json.content.filter((b) => b?.type === "text").map((b) => b.text).join("\n")
          : "")
      : String(detRes.json?.choices?.[0]?.message?.content ?? "");
  const inputTokens =
    resolvedProto === "anthropic"
      ? detRes.json?.usage?.input_tokens ?? null
      : detRes.json?.usage?.prompt_tokens ?? null;
  const answerOk = checkPrimesAnswer(detText);

  if (inputTokens == null) {
    checks.promptAudit = {
      status: answerOk ? "warn" : "fail",
      inputTokens: null,
      answerOk,
      detail: answerOk ? "usage.input_tokens missing" : "Wrong deterministic answer",
    };
  } else if (inputTokens > 60) {
    checks.promptAudit = {
      status: "fail",
      inputTokens,
      answerOk,
      detail: `input_tokens=${inputTokens} (> 60: possible hidden system prompt injection)`,
    };
  } else if (!answerOk) {
    checks.promptAudit = {
      status: "warn",
      inputTokens,
      answerOk,
      detail: `input_tokens=${inputTokens}, answer unexpected: ${detText.slice(0, 60)}`,
    };
  } else {
    checks.promptAudit = {
      status: "pass",
      inputTokens,
      answerOk: true,
      detail: `Clean prompt (${inputTokens} tokens), exact answer`,
    };
  }

  // 2) Streaming TTFT check
  const streamReq =
    resolvedProto === "anthropic"
      ? { model, max_tokens: 160, messages: [{ role: "user", content: TRACE_PROMPT }] }
      : { model, max_tokens: 160, messages: [{ role: "user", content: TRACE_PROMPT }] };
  const streamRes = await httpStream(endpoint, headers, streamReq, resolvedProto);
  if (streamRes.status === 200 && streamRes.text.trim()) {
    checks.streaming = {
      status: "pass",
      ttftMs: streamRes.ttftMs,
      totalMs: streamRes.totalMs,
      detail: `TTFT ${streamRes.ttftMs} ms / total ${streamRes.totalMs} ms`,
    };
  } else {
    checks.streaming = {
      status: "fail",
      ttftMs: streamRes.ttftMs,
      totalMs: streamRes.totalMs,
      detail: streamRes.error || `HTTP ${streamRes.status}`,
    };
  }

  // 3) Thinking Signature check (Claude / Anthropic)
  if (resolvedProto === "anthropic" && /claude/i.test(model)) {
    let sigRes = null;
    for (const thinking of SIG_THINKING) {
      sigRes = await httpJson(endpoint, headers, {
        model,
        max_tokens: 4096,
        thinking,
        messages: [{ role: "user", content: SIG_PROMPT }],
      });
      if (sigRes.status === 200 || sigRes.status === 0 || sigRes.status >= 500) break;
    }
    if (sigRes && sigRes.status === 200) {
      const blocks = Array.isArray(sigRes.json?.content) ? sigRes.json.content : [];
      const thinkBlock = blocks.find((b) => b?.type === "thinking");
      const redactedBlock = blocks.find((b) => b?.type === "redacted_thinking");
      if (thinkBlock && typeof thinkBlock.signature === "string" && thinkBlock.signature.length >= 16) {
        checks.signature = {
          status: "pass",
          type: "thinking.signature",
          preview: `${thinkBlock.signature.slice(0, 20)}...`,
          detail: `Valid signature (${thinkBlock.signature.length} chars)`,
        };
      } else if (redactedBlock && typeof redactedBlock.data === "string" && redactedBlock.data.length > 0) {
        checks.signature = {
          status: "pass",
          type: "redacted_thinking",
          preview: `${redactedBlock.data.slice(0, 20)}...`,
          detail: "Valid redacted_thinking data",
        };
      } else if (!thinkBlock && sigRes.json?.usage?.output_tokens_details?.thinking_tokens === 0) {
        checks.signature = {
          status: "na",
          type: "thinking.signature",
          preview: null,
          detail: "Model skipped adaptive thinking",
        };
      } else {
        checks.signature = {
          status: "fail",
          type: "thinking.signature",
          preview: null,
          detail: "Thinking returned without cryptographic signature (stripped or spoofed model)",
        };
      }
    } else if (sigRes && sigRes.status >= 400 && sigRes.status < 500) {
      checks.signature = {
        status: "na",
        type: "thinking.signature",
        preview: null,
        detail: `Model/endpoint rejected thinking param (HTTP ${sigRes.status})`,
      };
    } else {
      checks.signature = {
        status: "warn",
        type: "thinking.signature",
        preview: null,
        detail: extractError(sigRes?.json, sigRes?.status || 0),
      };
    }
  } else {
    const fp = detRes.json?.system_fingerprint || null;
    checks.signature = {
      status: "na",
      type: fp ? "system_fingerprint" : null,
      preview: fp,
      detail: fp ? `system_fingerprint: ${fp}` : "Only applicable to Anthropic /v1/messages",
    };
  }

  // 4) Prompt Caching check (Anthropic)
  if (checkCache && resolvedProto === "anthropic") {
    const cacheText = buildCacheContextBlock();
    const cacheReq = {
      model,
      max_tokens: 16,
      system: [{ type: "text", text: cacheText, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: "Reply with OK only." }],
    };
    const r1 = await httpJson(endpoint, headers, cacheReq);
    const r2 = await httpJson(endpoint, headers, cacheReq);
    if (r1.status === 200 && r2.status === 200) {
      const created = Number(r1.json?.usage?.cache_creation_input_tokens || 0);
      const read = Number(r2.json?.usage?.cache_read_input_tokens || 0);
      if (read > 0) {
        checks.promptCache = {
          status: "pass",
          createdTokens: created,
          readTokens: read,
          detail: `Cache hit verified (created=${created}, read=${read})`,
        };
      } else {
        checks.promptCache = {
          status: "warn",
          createdTokens: created,
          readTokens: read,
          detail: `No cache hit reported (created=${created}, read=${read})`,
        };
      }
    } else {
      checks.promptCache = {
        status: "warn",
        createdTokens: null,
        readTokens: null,
        detail: extractError(r2.json || r1.json, r2.status || r1.status),
      };
    }
  }

  // 5) Tool Calling check
  if (checkTools) {
    const toolReq =
      resolvedProto === "anthropic"
        ? {
            model,
            max_tokens: 256,
            tools: [
              {
                name: "get_weather",
                description: "Get current weather in a city",
                input_schema: {
                  type: "object",
                  properties: { city: { type: "string" } },
                  required: ["city"],
                },
              },
            ],
            tool_choice: { type: "tool", name: "get_weather" },
            messages: [{ role: "user", content: "What is the weather in Moscow?" }],
          }
        : {
            model,
            max_tokens: 256,
            tools: [
              {
                type: "function",
                function: {
                  name: "get_weather",
                  description: "Get current weather in a city",
                  parameters: {
                    type: "object",
                    properties: { city: { type: "string" } },
                    required: ["city"],
                  },
                },
              },
            ],
            tool_choice: { type: "function", function: { name: "get_weather" } },
            messages: [{ role: "user", content: "What is the weather in Moscow?" }],
          };

    const toolRes = await httpJson(endpoint, headers, toolReq);
    if (toolRes.status === 200) {
      const hasAnthropicTool =
        resolvedProto === "anthropic" &&
        Array.isArray(toolRes.json?.content) &&
        toolRes.json.content.some((b) => b?.type === "tool_use" && b.name === "get_weather");
      const hasOpenAiTool =
        resolvedProto !== "anthropic" &&
        Array.isArray(toolRes.json?.choices?.[0]?.message?.tool_calls) &&
        toolRes.json.choices[0].message.tool_calls.length > 0;
      if (hasAnthropicTool || hasOpenAiTool) {
        checks.toolCalling = { status: "pass", detail: "tool_use / tool_calls passed through intact" };
      } else {
        checks.toolCalling = { status: "fail", detail: "200 OK but model did not return tool call" };
      }
    } else {
      checks.toolCalling = { status: "warn", detail: extractError(toolRes.json, toolRes.status) };
    }
  }

  const statuses = Object.values(checks).map((c) => c.status);
  const ok = !statuses.includes("fail");

  return {
    ok,
    host,
    endpoint,
    protocol: resolvedProto,
    model,
    maskedKey: maskApiKey(apiKey),
    startedAt,
    checks,
  };
}

export function formatAuditMarkdown(report, lang = "ru") {
  const icon = (s) => (s === "pass" ? "PASS" : s === "warn" ? "WARN" : s === "fail" ? "FAIL" : "N/A");
  const isEn = lang === "en";
  const rows = [
    [isEn ? "Connectivity" : "Подключение", icon(report.checks.connectivity.status), report.checks.connectivity.detail],
    [isEn ? "Streaming TTFT" : "Стриминг (TTFT)", icon(report.checks.streaming.status), report.checks.streaming.detail],
    ["thinking.signature", icon(report.checks.signature.status), report.checks.signature.detail],
    [isEn ? "Prompt Injection Audit" : "Аудит инъекций промпта", icon(report.checks.promptAudit.status), report.checks.promptAudit.detail],
    [isEn ? "Prompt Caching" : "Prompt Caching", icon(report.checks.promptCache.status), report.checks.promptCache.detail],
    [isEn ? "Tool Calling" : "Tool Calling", icon(report.checks.toolCalling.status), report.checks.toolCalling.detail],
  ];
  const lines = [
    isEn ? `### Proxy Audit Report — ${report.host}` : `### Отчёт аудита прокси — ${report.host}`,
    "",
    `- **Model:** \`${report.model}\` (\`${report.protocol}\`)`,
    `- **Key:** \`${report.maskedKey}\``,
    `- **Date:** ${report.startedAt}`,
    "",
    isEn ? "| Check | Status | Details |" : "| Проверка | Статус | Детали |",
    "|---|---|---|",
    ...rows.map(([k, st, d]) => `| ${k} | **${st}** | ${String(d || "").replace(/\|/g, "/")} |`),
    "",
    "_Generated by [claude-code-ru](https://github.com/ProksiAI/claude-code-ru)_",
  ];
  return lines.join("\n");
}
