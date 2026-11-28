import assert from "node:assert/strict";
import test from "node:test";
import { buildComparisonRows, parseProksiPricesPayload } from "../src/providers.mjs";

test("buildComparisonRows orders RU providers by monthly cost and handles bundle/USDT options", () => {
  const baseRows = buildComparisonRows("claude-opus-5-5", { inputM: 10, outputM: 1.5, cacheHitPct: 70 }, { paymentMethod: "sbp" });
  assert.equal(baseRows[0].id, "proksiai");
  assert.equal(baseRows[0].totalRub, 2953);
  const aitunnel = baseRows.find((r) => r.id === "aitunnel");
  const proxyapi = baseRows.find((r) => r.id === "proxyapi");
  const vsegpt = baseRows.find((r) => r.id === "vsegpt");
  assert.equal(aitunnel.totalRub, 8680);
  assert.equal(proxyapi.totalRub, 9114);
  assert.equal(vsegpt.totalRub, 19099);

  const usdtBundleRows = buildComparisonRows(
    "claude-opus-5-5",
    { inputM: 10, outputM: 1.5, cacheHitPct: 70 },
    { paymentMethod: "usdt", useBundle30d: true }
  );
  assert.equal(usdtBundleRows[0].id, "proksiai");
  assert.ok(usdtBundleRows[0].totalRub < 1800);
});

test("parseProksiPricesPayload parses New-API group_ratio & group_model_price payload accurately", () => {
  const payload = {
    group_ratio: { "ru-default": 1.1 },
    group_model_price: {
      "ru-default": {
        "claude-opus-5-5": { model_ratio: 1.4, completion_ratio: 5, cache_ratio: 0.05 },
      },
    },
    data: [
      {
        model_name: "claude-opus-5-5",
        quota_type: 0,
        model_ratio: 2.5,
        completion_ratio: 5,
        cache_ratio: 0.1,
        enable_groups: ["ru-default"],
      },
    ],
  };
  const parsed = parseProksiPricesPayload(payload, 90);
  assert.ok(parsed);
  assert.equal(parsed.models["claude-opus-5-5"].inputUsd, 2.8);
  assert.equal(parsed.models["claude-opus-5-5"].outputUsd, 14);
  assert.equal(parsed.models["claude-opus-5-5"].input, 252);
  assert.equal(parsed.models["claude-opus-5-5"].output, 1260);
  assert.equal(parsed.models["claude-opus-5-5"].cacheRead, 12.6);
});
