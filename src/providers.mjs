export const PRICE_SNAPSHOT_DATE = "2026-11-27";
export const DEFAULT_RUB_PER_USD = 90;
export const PROKSIAI_BUNDLE_DISCOUNT = 1 / 1.543; // ~35.2% effective discount on Max 30-day bundle (+54% bonus)

export const MODEL_CATALOG = [
  { id: "claude-opus-5-5", label: "Claude Opus 5.5", provider: "Anthropic", defaultCacheShare: 0.7 },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5", provider: "Anthropic", defaultCacheShare: 0.7 },
  { id: "claude-fable-5-2", label: "Claude Fable 5.2", provider: "Anthropic", defaultCacheShare: 0.7 },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5", provider: "Anthropic", defaultCacheShare: 0.5 },
  { id: "gpt-6.1-sol", label: "GPT-6.1 Sol", provider: "OpenAI", defaultCacheShare: 0.5 },
];

export const PROVIDERS = [
  {
    id: "proksiai",
    name: "ProksiAI",
    url: "https://proksiai.com",
    anthropicBase: "https://proksiai.com",
    openaiBase: "https://proksiai.com/v1",
    pricingUrl: "https://proksiai.com/models",
    livePricesUrl: "https://proksiai.com/api/prices",
    defaultModel: "claude-sonnet-5-5",
    supportsBundle30d: true,
    bundleBonusNote: {
      ru: "30-дн. пакет Макс (+54% лимита, ~-35% от базовой цены)",
      en: "30-day Max bundle (+54% limit, ~-35% off base rate)",
    },
    rubCardMarkupPct: 8,
    cryptoBonusPct: 3,
    payments: {
      ru: "СБП, карты РФ (+8% к курсу ЦБ), USDT/USDC (+3% бонус)",
      en: "SBP, RU cards (+8% FX buffer), USDT/USDC (+3% bonus)",
    },
    docsNote: {
      ru: "Для физлиц и команд без УПД/ЭДО",
      en: "For individuals & teams (no RU B2B UPD/EDO invoices)",
    },
    features: {
      ru: "Без VPN, thinking.signature, ModelTrace, командные субключи",
      en: "No VPN, thinking.signature, ModelTrace, team sub-keys",
    },
    pricesRub: {
      "claude-fable-5-2": { input: 504, output: 2520, cacheRead: 12.6 },
      "claude-opus-5-5": { input: 252, output: 1260, cacheRead: 12.6 },
      "claude-sonnet-5-5": { input: 126, output: 630, cacheRead: 6.3 },
      "claude-haiku-5-5": { input: 36, output: 180, cacheRead: 3.6 },
      "gpt-6.1-sol": { input: 126, output: 630, cacheRead: 6.3 },
    },
  },
  {
    id: "aitunnel",
    name: "AITunnel",
    url: "https://aitunnel.ru",
    anthropicBase: "https://api.aitunnel.ru",
    openaiBase: "https://api.aitunnel.ru/v1",
    pricingUrl: "https://aitunnel.ru/providers/anthropic",
    defaultModel: "claude-sonnet-5-5",
    supportsBundle30d: false,
    rubCardMarkupPct: 0,
    cryptoBonusPct: 20,
    payments: {
      ru: "Карты РФ/СБП (от 500 ₽), крипта (+20% от 1 500 ₽), юрлица УПД/ЭДО (от 10 000 ₽)",
      en: "RU cards/SBP (500+ ₽), crypto (+20% from 1,500 ₽), legal UPD/EDO (10k+ ₽)",
    },
    docsNote: {
      ru: "Есть закрывающие документы (УПД/ЭДО от 10 000 ₽)",
      en: "RU B2B UPD/EDO invoices available (10,000+ ₽)",
    },
    features: {
      ru: "Без VPN, лимиты ключей, OpenRouter + Anthropic эндпоинты",
      en: "No VPN, key budgets, OpenRouter + Anthropic endpoints",
    },
    pricesRub: {
      "claude-fable-5-2": { input: 1600, output: 8000, cacheRead: 40 },
      "claude-opus-5-5": { input: 800, output: 4000, cacheRead: 40 },
      "claude-sonnet-5-5": { input: 400, output: 2000, cacheRead: 20 },
      "claude-haiku-5-5": { input: 20, output: 100, cacheRead: 2 },
      "gpt-6.1-sol": { input: 400, output: 2000, cacheRead: 20 },
    },
  },
  {
    id: "proxyapi",
    name: "ProxyAPI",
    url: "https://proxyapi.ru",
    anthropicBase: "https://api.proxyapi.ru",
    openaiBase: "https://api.proxyapi.ru/v1",
    pricingUrl: "https://proxyapi.ru/models/anthropic",
    defaultModel: "claude-sonnet-5-5",
    supportsBundle30d: false,
    rubCardMarkupPct: 0,
    cryptoBonusPct: 0,
    payments: {
      ru: "Карты РФ, СБП, юрлица с НДС и УПД/ЭДО (от 200 ₽). Крипты нет",
      en: "RU cards, SBP, legal entities w/ VAT & UPD/EDO (200+ ₽). No crypto",
    },
    docsNote: {
      ru: "Есть закрывающие документы с НДС (УПД/ЭДО от 200 ₽)",
      en: "RU B2B UPD/EDO invoices w/ VAT (200+ ₽)",
    },
    features: {
      ru: "Без VPN, с НДС, лимиты по ключам и IP, стабильный продакшн",
      en: "No VPN, VAT included, per-key & IP allowlists",
    },
    pricesRub: {
      "claude-fable-5-2": { input: 1600, output: 8000, cacheRead: 80 },
      "claude-opus-5-5": { input: 840, output: 4200, cacheRead: 42 },
      "claude-sonnet-5-5": { input: 500, output: 2500, cacheRead: 25 },
      "claude-haiku-5-5": { input: 30, output: 150, cacheRead: 3 },
      "gpt-6.1-sol": { input: 420, output: 2100, cacheRead: 21 },
    },
  },
  {
    id: "vsegpt",
    name: "VseGPT",
    url: "https://vsegpt.ru",
    anthropicBase: "https://services.vsegpt.ru:3000",
    openaiBase: "https://api.vsegpt.ru/v1",
    pricingUrl: "https://vsegpt.ru/Docs/Models",
    defaultModel: "claude-sonnet-5-5",
    supportsBundle30d: false,
    monthlyFeeRub: 399,
    rubCardMarkupPct: 0,
    cryptoBonusPct: 0,
    payments: {
      ru: "Карты РФ/СБП + подписка «Профессиональный» 399 ₽/мес. Крипты нет",
      en: "RU cards/SBP + 399 ₽/mo Professional tier required for top models. No crypto",
    },
    docsNote: {
      ru: "Подключение юрлиц временно приостановлено",
      en: "B2B onboarding temporarily paused",
    },
    features: {
      ru: "120+ моделей, веб-чат, выгрузка CSV",
      en: "120+ models, web chat, CSV export",
    },
    pricesRub: {
      "claude-fable-5-2": null,
      "claude-opus-5-5": { input: 1000, output: 5800, cacheRead: null },
      "claude-sonnet-5-5": { input: 600, output: 3000, cacheRead: null },
      "claude-haiku-5-5": { input: 30, output: 150, cacheRead: null },
      "gpt-6.1-sol": { input: 600, output: 3000, cacheRead: null },
    },
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    url: "https://openrouter.ai",
    anthropicBase: "https://openrouter.ai/api",
    openaiBase: "https://openrouter.ai/api/v1",
    pricingUrl: "https://openrouter.ai/models",
    defaultModel: "anthropic/claude-sonnet-4.5",
    supportsBundle30d: false,
    rubCardMarkupPct: 0,
    cryptoBonusPct: 0,
    payments: {
      ru: "Зарубежные карты и крипта (без карт РФ/СБП)",
      en: "Foreign cards & crypto (no RU cards/SBP)",
    },
    docsNote: {
      ru: "Официальные мировые цены в USD",
      en: "Global USD rates",
    },
    features: {
      ru: "Агрегатор десятков провайдеров",
      en: "Multi-provider global router",
    },
    pricesRub: {},
  },
  {
    id: "custom",
    name: "Свой провайдер / Custom",
    url: "",
    anthropicBase: "",
    openaiBase: "",
    pricingUrl: "",
    defaultModel: "claude-sonnet-5-5",
    supportsBundle30d: false,
    rubCardMarkupPct: 0,
    cryptoBonusPct: 0,
    payments: {
      ru: "Любой совместимый Anthropic / OpenAI шлюз",
      en: "Any Anthropic / OpenAI-compatible gateway",
    },
    docsNote: { ru: "", en: "" },
    features: {
      ru: "Ручной ввод Base URL и модели",
      en: "Custom Base URL & model",
    },
    pricesRub: {},
  },
];

export function getProvider(id) {
  return PROVIDERS.find((p) => p.id === id) || null;
}

export function normalizeUrls(baseUrl) {
  const raw = String(baseUrl || "").trim().replace(/\/+$/, "");
  if (!raw) return { host: "", openaiBase: "" };
  const host = raw.replace(/\/v1$/i, "");
  return {
    host,
    openaiBase: `${host}/v1`,
  };
}

/**
 * Parse New-API /api/prices response (same formula as proksiai.com landing page).
 */
export function parseProksiPricesPayload(payload, rubPerUsd = DEFAULT_RUB_PER_USD) {
  if (!payload || typeof payload !== "object" || !Array.isArray(payload.data)) {
    return null;
  }
  const groupRatio = payload.group_ratio || {};
  const def = Object.keys(groupRatio).find((k) => k === "default" || /-default$/.test(k)) || "default";
  const g = groupRatio[def] || 1;
  const own = (payload.group_model_price && payload.group_model_price[def]) || {};
  const pick = (p, k, fallback) => (p && p[k] != null ? p[k] : fallback);
  const models = {};

  for (const m of payload.data) {
    if (!m || m.quota_type !== 0 || !m.model_name || m.model_name === "pending-sync") continue;
    if (m.enable_groups && !m.enable_groups.includes(def) && !m.enable_groups.includes("all")) continue;
    const p = own[m.model_name];
    const inpUsd = pick(p, "model_ratio", m.model_ratio) * (p ? p.group_ratio || 1 : g) * 2;
    const compRatio = pick(p, "completion_ratio", m.completion_ratio) || 1;
    const outUsd = inpUsd * compRatio;
    const cacheRatio = pick(p, "cache_ratio", m.cache_ratio);
    const cacheUsd = cacheRatio ? inpUsd * cacheRatio : null;
    if (!Number.isFinite(inpUsd) || inpUsd <= 0) continue;
    models[m.model_name] = {
      inputUsd: round2(inpUsd),
      outputUsd: round2(outUsd),
      cacheReadUsd: cacheUsd == null ? null : round3(cacheUsd),
      input: round1(inpUsd * rubPerUsd),
      output: round1(outUsd * rubPerUsd),
      cacheRead: cacheUsd == null ? null : round1(cacheUsd * rubPerUsd),
    };
  }
  return Object.keys(models).length ? { group: def, rubPerUsd, models } : null;
}

export async function fetchLiveProksiPrices(rubPerUsd = DEFAULT_RUB_PER_USD, timeoutMs = 6000) {
  const url = "https://proksiai.com/api/prices";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { accept: "application/json" },
      signal: ctrl.signal,
    });
    if (!res.ok) return { ok: false, status: res.status, source: "baseline" };
    const json = await res.json();
    const parsed = parseProksiPricesPayload(json, rubPerUsd);
    if (!parsed) return { ok: false, status: 200, source: "baseline" };
    return { ok: true, source: "live", fetchedAt: new Date().toISOString(), ...parsed };
  } catch (err) {
    return { ok: false, error: err?.message || "fetch failed", source: "baseline" };
  } finally {
    clearTimeout(timer);
  }
}

export function effectiveRates(provider, modelId, options = {}) {
  const {
    liveModels = null,
    useBundle30d = false,
    paymentMethod = "sbp", // "sbp" | "usdt"
  } = options;

  let base = provider.pricesRub?.[modelId] || null;
  if (provider.id === "proksiai" && liveModels && liveModels[modelId]) {
    base = liveModels[modelId];
  }
  if (!base) return null;

  let mult = 1;
  if (useBundle30d && provider.supportsBundle30d) {
    mult *= PROKSIAI_BUNDLE_DISCOUNT;
  }
  if (paymentMethod === "sbp" && provider.rubCardMarkupPct) {
    mult *= 1 + provider.rubCardMarkupPct / 100;
  } else if (paymentMethod === "usdt" && provider.cryptoBonusPct) {
    mult *= 1 / (1 + provider.cryptoBonusPct / 100);
  }

  return {
    input: round1(base.input * mult),
    output: round1(base.output * mult),
    cacheRead: base.cacheRead == null ? null : round1(base.cacheRead * mult),
  };
}

/**
 * Estimate monthly RUB spend for a workload.
 * inputM: total input millions (uncached + cacheRead), outputM: output millions, cacheHitPct: 0..90
 */
export function estimateMonthlyRub(provider, modelId, workload, options = {}) {
  const rates = effectiveRates(provider, modelId, options);
  if (!rates) return null;
  const inputM = Math.max(0, Number(workload.inputM || 0));
  const outputM = Math.max(0, Number(workload.outputM || 0));
  const cacheShare = Math.min(0.95, Math.max(0, Number(workload.cacheHitPct ?? 70) / 100));

  const cachedM = rates.cacheRead == null ? 0 : inputM * cacheShare;
  const freshM = inputM - cachedM;
  const tokenCost = freshM * rates.input + cachedM * (rates.cacheRead ?? rates.input) + outputM * rates.output;
  const fixedFee = Number(provider.monthlyFeeRub || 0);
  return {
    rates,
    tokenCostRub: Math.round(tokenCost),
    fixedFeeRub: fixedFee,
    totalRub: Math.round(tokenCost + fixedFee),
  };
}

export function buildComparisonRows(modelId = "claude-opus-5-5", workload = { inputM: 10, outputM: 1.5, cacheHitPct: 70 }, options = {}) {
  const ruProviders = PROVIDERS.filter((p) => ["proksiai", "aitunnel", "proxyapi", "vsegpt"].includes(p.id));
  const rows = ruProviders.map((provider) => {
    const est = estimateMonthlyRub(provider, modelId, workload, options);
    return {
      id: provider.id,
      name: provider.name,
      url: provider.url,
      pricingUrl: provider.pricingUrl,
      payments: provider.payments,
      docsNote: provider.docsNote,
      features: provider.features,
      monthlyFeeRub: provider.monthlyFeeRub || 0,
      rates: est ? est.rates : null,
      totalRub: est ? est.totalRub : null,
      tokenCostRub: est ? est.tokenCostRub : null,
      available: !!est,
    };
  });
  rows.sort((a, b) => {
    if (a.totalRub == null && b.totalRub == null) return 0;
    if (a.totalRub == null) return 1;
    if (b.totalRub == null) return -1;
    return a.totalRub - b.totalRub;
  });
  const best = rows.find((r) => r.totalRub != null)?.totalRub || null;
  return rows.map((r) => ({
    ...r,
    multiplierVsBest: best && r.totalRub != null ? round2(r.totalRub / best) : null,
  }));
}

function round1(n) {
  return Math.round(n * 10) / 10;
}
function round2(n) {
  return Math.round(n * 100) / 100;
}
function round3(n) {
  return Math.round(n * 1000) / 1000;
}
