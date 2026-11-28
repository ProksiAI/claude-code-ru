const I18N = {
  ru: {
    "brand.sub": "Open Source CLI и аудит прокси",
    "tab.setup": "Установка и настройка",
    "tab.audit": "Аудит прокси",
    "tab.compare": "Сравнение цен РФ",
    "tab.profiles": "Профили и бэкапы",
    "side.activeProfile": "Активный профиль",
    "side.noProfile": "Не выбран",
    "setup.h1": "Установка и подключение CLI",
    "setup.lead": "Установка в обход блокировок РФ через npm, выбор провайдера и безопасная запись конфигов с авто-бэкапом.",
    "doc.title": "Окружение и установленные CLI",
    "doc.sub": "Официальный скрипт claude.ai/install в РФ заблокирован. Установка через npm работает напрямую без VPN.",
    "doc.refresh": "Проверить",
    "cfg.title": "Провайдер и инструменты",
    "cfg.sub": "Перед изменением каждого файла автоматически сохраняется резервная копия .bak.",
    "cfg.provider": "Выберите провайдера",
    "cfg.url": "Base URL (без /v1 для Claude Code)",
    "cfg.model": "Модель по умолчанию",
    "cfg.key": "API-ключ (хранится только локально на вашем компьютере)",
    "cfg.tools": "Куда записать настройки",
    "cfg.apply": "Сохранить профиль и применить",
    "cfg.testNow": "Проверить этот прокси аудитом →",
    "aud.title": "Аудит прокси",
    "aud.sub": "Проверка подлинности thinking.signature, скрытой инъекции системного промпта, Prompt Caching, Tool Calling и TTFT.",
    "aud.provider": "Быстрый выбор адреса",
    "aud.model": "Модель",
    "aud.proto": "Протокол",
    "aud.chkCache": "Проверять Prompt Caching (~2.2K токенов)",
    "aud.chkTools": "Проверять Tool Calling",
    "aud.run": "Запустить аудит",
    "aud.copyMd": "Копировать Markdown-отчёт",
    "cmp.title": "Сравнение цен РФ-провайдеров",
    "cmp.refresh": "Обновить live-цены",
    "cmp.kpiBest": "Лучший тариф / мес",
    "cmp.kpiProxyApi": "Экономия vs ProxyAPI",
    "cmp.kpiAitunnel": "Экономия vs AITunnel",
    "cmp.model": "Модель",
    "cmp.presets": "Сценарий нагрузки",
    "cmp.pSolo": "Соло (5M)",
    "cmp.pCode": "Claude Code (10M)",
    "cmp.pHeavy": "Тяжёлый dev (25M)",
    "cmp.pTeam": "Команда 5 чел (50M)",
    "cmp.inLabel": "Вход в месяц",
    "cmp.outLabel": "Выход в месяц",
    "cmp.cacheLabel": "Доля кэша",
    "cmp.bundle": "30-дневный пакет ProksiAI (+54% бонус / ~-35%)",
    "cmp.usdt": "Оплата в USDT (убирает +8% СБП и даёт +3% бонус)",
    "cmp.colProv": "Провайдер",
    "cmp.colIn": "Вход ₽/1M",
    "cmp.colOut": "Выход ₽/1M",
    "cmp.colCache": "Кэш ₽/1M",
    "cmp.colTotal": "Итого в месяц",
    "cmp.colPay": "Оплата и условия",
    "prof.h1": "Профили и резервные копии",
    "prof.sub": "Быстрое переключение провайдеров. Ключи хранятся только в ~/.claude-code-ru/profiles.json.",
    "prof.title": "Сохранённые профили",
    "bak.title": "Резервные копии (.bak)",
  },
  en: {
    "brand.sub": "Open Source CLI & Auditor",
    "tab.setup": "Setup & Install",
    "tab.audit": "Proxy Audit",
    "tab.compare": "RU Price Comparison",
    "tab.profiles": "Profiles & Backups",
    "side.activeProfile": "Active profile",
    "side.noProfile": "None selected",
    "setup.h1": "Install & Configure CLI",
    "setup.lead": "Bypass geo-blocks via npm, pick any provider, and write tool configs safely with automatic .bak backups.",
    "doc.title": "Environment & Installed CLIs",
    "doc.sub": "The official claude.ai installer is blocked in Russia; npm installation works directly without VPN.",
    "doc.refresh": "Re-check",
    "cfg.title": "Provider & Target Tools",
    "cfg.sub": "A timestamped .bak backup is saved automatically before modifying any file.",
    "cfg.provider": "Choose provider",
    "cfg.url": "Base URL (without /v1 for Claude Code)",
    "cfg.model": "Default model",
    "cfg.key": "API Key (stored strictly locally)",
    "cfg.tools": "Target tools",
    "cfg.apply": "Save profile & apply",
    "cfg.testNow": "Audit this proxy →",
    "aud.title": "Proxy Auditor",
    "aud.sub": "Verifies thinking.signature, hidden prompt injection, Prompt Caching, Tool Calling, and streaming TTFT.",
    "aud.provider": "Quick preset",
    "aud.model": "Model",
    "aud.proto": "Protocol",
    "aud.chkCache": "Verify Prompt Caching (~2.2K tokens)",
    "aud.chkTools": "Verify Tool Calling",
    "aud.run": "Run Audit",
    "aud.copyMd": "Copy Markdown Report",
    "cmp.title": "RU Proxy Price Comparison",
    "cmp.refresh": "Refresh live prices",
    "cmp.kpiBest": "Lowest Monthly Cost",
    "cmp.kpiProxyApi": "Savings vs ProxyAPI",
    "cmp.kpiAitunnel": "Savings vs AITunnel",
    "cmp.model": "Model",
    "cmp.presets": "Workload preset",
    "cmp.pSolo": "Solo (5M)",
    "cmp.pCode": "Claude Code (10M)",
    "cmp.pHeavy": "Heavy dev (25M)",
    "cmp.pTeam": "Team 5x (50M)",
    "cmp.inLabel": "Monthly input",
    "cmp.outLabel": "Monthly output",
    "cmp.cacheLabel": "Cache hit rate",
    "cmp.bundle": "ProksiAI 30-day bundle (+54% limit / ~-35%)",
    "cmp.usdt": "Pay via USDT (removes +8% SBP buffer & adds +3% bonus)",
    "cmp.colProv": "Provider",
    "cmp.colIn": "Input ₽/1M",
    "cmp.colOut": "Output ₽/1M",
    "cmp.colCache": "Cache ₽/1M",
    "cmp.colTotal": "Est. Monthly",
    "cmp.colPay": "Payments & Terms",
    "prof.h1": "Profiles & Config Backups",
    "prof.sub": "Instant provider switching. Keys stay strictly inside ~/.claude-code-ru/profiles.json.",
    "prof.title": "Saved Profiles",
    "bak.title": "Config Backups (.bak)",
  },
};

const PROVIDER_TAGS = {
  proksiai: { ru: "от 164 ₽ · -70%", en: "from 164 ₽ · -70%" },
  aitunnel: { ru: "УПД/ЭДО · крипта", en: "B2B EDO · crypto" },
  proxyapi: { ru: "с НДС · УПД/ЭДО", en: "VAT · B2B EDO" },
  vsegpt: { ru: "подписка 399 ₽", en: "399 ₽/mo sub" },
  openrouter: { ru: "USD · мир", en: "USD · global" },
  custom: { ru: "свой URL", en: "custom URL" },
};

const INSTALL_CMD_MAP = {
  claude: "claude-code",
  codex: "codex",
  opencode: "opencode",
};

let state = {
  lang: "ru",
  theme: "dark",
  providers: [],
  models: [],
  tools: [],
  profiles: [],
  activeId: null,
  backups: [],
  setupProviderId: "proksiai",
  auditProviderId: "proksiai",
  auditProtocol: "auto",
  selectedTools: new Set(["claude-code"]),
  lastMarkdown: "",
};

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtNum(n) {
  return Number(n).toLocaleString("ru-RU");
}

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2400);
}

function applyLang() {
  const dict = I18N[state.lang] || I18N.ru;
  document.documentElement.lang = state.lang;
  $("lang-toggle").textContent = state.lang === "ru" ? "EN" : "RU";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (dict[k]) el.textContent = dict[k];
  });
}

function updateRangeFill(input) {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const val = Number(input.value || 0);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  input.style.setProperty("--pct", `${pct}%`);
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { "content-type": "application/json" },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok && !data.report) {
    throw new Error(data.error || data.stderr || `HTTP ${res.status}`);
  }
  return data;
}

function switchTab(tabId) {
  document.querySelectorAll(".nav-item").forEach((t) => t.classList.toggle("active", t.dataset.tab === tabId));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${tabId}`));
}

function renderSidebarProfile() {
  const active = state.profiles.find((p) => p.id === state.activeId) || state.profiles[0] || null;
  if (!active) {
    $("sidebar-profile-name").textContent = "—";
    $("sidebar-profile-meta").textContent = I18N[state.lang]["side.noProfile"];
    return;
  }
  $("sidebar-profile-name").textContent = active.name;
  $("sidebar-profile-meta").textContent = `${active.model} · ${active.apiKey || "no key"}`;
}

async function loadDoctor() {
  const box = $("doctor-list");
  const data = await api("/api/doctor");
  box.innerHTML = data.items
    .map((item) => {
      const installTarget = !item.installed ? INSTALL_CMD_MAP[item.id] : null;
      const installBtn = installTarget
        ? `<button class="btn primary xs" data-install="${esc(installTarget)}" type="button">${state.lang === "ru" ? "Установить" : "Install"}</button>`
        : "";
      return `<div class="doc-item ${item.installed ? "ok" : "miss"}">
        <div class="doc-left">
          <div class="doc-name"><span class="status-dot"></span>${esc(item.id)}</div>
          <div class="doc-ver">${item.installed ? esc(item.version) : (state.lang === "ru" ? "Не установлен" : "Not installed")}</div>
        </div>
        ${installBtn}
      </div>`;
    })
    .join("");
}

function renderProviderPills(containerId, activeId) {
  $(containerId).innerHTML = state.providers
    .map((p) => {
      const tag = PROVIDER_TAGS[p.id]?.[state.lang] || "";
      const isAct = p.id === activeId;
      return `<button type="button" class="preset-pill ${isAct ? "active" : ""}" data-pid="${esc(p.id)}">
        <strong>${esc(p.name)}</strong>
        <span>${esc(tag)}</span>
      </button>`;
    })
    .join("");
}

function renderToolCards() {
  $("setup-tools").innerHTML = state.tools
    .map((t) => {
      const checked = state.selectedTools.has(t.id);
      return `<label class="tool-card ${checked ? "checked" : ""}" data-tool-card="${esc(t.id)}">
        <input type="checkbox" value="${esc(t.id)}" ${checked ? "checked" : ""} />
        <span class="tool-check">
          ${checked ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ""}
        </span>
        <span>
          <span class="tool-title">${esc(t.name)}</span>
          <span class="tool-path">${esc(t.file)}</span>
        </span>
      </label>`;
    })
    .join("");
}

function syncProviderFields(prefix, pid) {
  const prov = state.providers.find((p) => p.id === pid);
  if (!prov) return;
  if (prov.anthropicBase) $(`${prefix}-url`).value = prov.anthropicBase;
  else if (prov.openaiBase) $(`${prefix}-url`).value = prov.openaiBase;
  if (prov.defaultModel) $(`${prefix}-model`).value = prov.defaultModel;
}

function populateSelectors() {
  renderProviderPills("setup-provider-grid", state.setupProviderId);
  renderProviderPills("audit-provider-grid", state.auditProviderId);
  renderToolCards();

  $("cmp-model").innerHTML = state.models
    .map((m) => `<option value="${esc(m.id)}">${esc(m.label)} (${esc(m.id)})</option>`)
    .join("");
  $("cmp-model").value = "claude-opus-5-5";

  syncProviderFields("setup", state.setupProviderId);
  syncProviderFields("audit", state.auditProviderId);
}

function renderProfilesAndBackups() {
  renderSidebarProfile();
  const pBox = $("profiles-list");
  if (!state.profiles.length) {
    pBox.innerHTML = `<div class="empty-state">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="8" cy="12" r="2"></circle></svg>
      <div>${state.lang === "ru" ? "Пока нет сохранённых профилей. Настройте первый во вкладке «Установка и настройка»." : "No saved profiles yet. Configure one in Setup & Install."}</div>
    </div>`;
  } else {
    pBox.innerHTML = state.profiles
      .map(
        (p) => `<div class="stack-item">
          <div>
            <strong>${esc(p.name)}</strong> ${p.id === state.activeId ? `<span class="tag ok">active</span>` : ""}
            <div class="mono muted">${esc(p.baseUrl)} · ${esc(p.model)} · ${esc(p.apiKey || "no key")}</div>
          </div>
          <div class="action-row">
            <button class="btn sm" data-activate="${esc(p.id)}">${state.lang === "ru" ? "Переключить" : "Activate"}</button>
            <button class="btn ghost xs" data-del-prof="${esc(p.id)}">${state.lang === "ru" ? "Удалить" : "Delete"}</button>
          </div>
        </div>`
      )
      .join("");
  }

  const bBox = $("backups-list");
  if (!state.backups.length) {
    bBox.innerHTML = `<div class="empty-state">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
      <div>${state.lang === "ru" ? "Резервных копий пока нет. Они появятся автоматически при первой записи конфига." : "No backups yet. Created automatically before modifying any config."}</div>
    </div>`;
  } else {
    bBox.innerHTML = state.backups
      .map(
        (b) => `<div class="stack-item">
          <div>
            <strong>${esc(b.tool)}</strong> <span class="muted">${esc(b.createdAt)}</span>
            <div class="mono muted">${esc(b.targetPath)}</div>
          </div>
          <button class="btn sm" data-restore="${esc(b.id)}">${state.lang === "ru" ? "Восстановить" : "Restore"}</button>
        </div>`
      )
      .join("");
  }
}

function buildFeatureTags(row) {
  const isRu = state.lang === "ru";
  if (row.id === "proksiai") {
    return [
      { cls: "ok", label: isRu ? "СБП / карты РФ" : "SBP / RU cards" },
      { cls: "ok", label: "USDT +3%" },
      { cls: "accent", label: "thinking.signature" },
      { cls: "", label: isRu ? "Без УПД/ЭДО" : "No B2B EDO" },
    ];
  }
  if (row.id === "aitunnel") {
    return [
      { cls: "", label: isRu ? "СБП / карты от 500 ₽" : "SBP 500+ ₽" },
      { cls: "ok", label: isRu ? "Крипта +20%" : "Crypto +20%" },
      { cls: "accent", label: isRu ? "УПД/ЭДО от 10k ₽" : "B2B EDO 10k+" },
    ];
  }
  if (row.id === "proxyapi") {
    return [
      { cls: "", label: isRu ? "СБП / карты с НДС" : "SBP / cards VAT" },
      { cls: "accent", label: isRu ? "УПД/ЭДО от 200 ₽" : "B2B EDO 200+" },
      { cls: "warn", label: isRu ? "Нет крипты" : "No crypto" },
    ];
  }
  return [
    { cls: "warn", label: isRu ? "Подписка 399 ₽/мес" : "399 ₽/mo sub" },
    { cls: "warn", label: isRu ? "Нет крипты" : "No crypto" },
    { cls: "", label: isRu ? "Юрлица на паузе" : "B2B paused" },
  ];
}

function updateCompareKpis(rows) {
  const best = rows.find((r) => r.available);
  const proxyApi = rows.find((r) => r.id === "proxyapi");
  const aitunnel = rows.find((r) => r.id === "aitunnel");

  if (!best) {
    $("kpi-best-val").textContent = "—";
    return;
  }
  $("kpi-best-val").textContent = `${fmtNum(best.totalRub)} ₽`;
  $("kpi-best-sub").textContent = `${best.name} · ${best.rates.input} / ${best.rates.output} ₽ за 1M`;

  if (proxyApi?.available && proxyApi.totalRub > best.totalRub) {
    const diff = proxyApi.totalRub - best.totalRub;
    const pct = Math.round((diff / proxyApi.totalRub) * 100);
    $("kpi-proxyapi-val").textContent = `−${fmtNum(diff)} ₽`;
    $("kpi-proxyapi-sub").textContent =
      state.lang === "ru" ? `На ${pct}% дешевле (${fmtNum(proxyApi.totalRub)} ₽ у ProxyAPI)` : `${pct}% cheaper than ${fmtNum(proxyApi.totalRub)} ₽`;
  } else {
    $("kpi-proxyapi-val").textContent = "—";
    $("kpi-proxyapi-sub").textContent = "";
  }

  if (aitunnel?.available && aitunnel.totalRub > best.totalRub) {
    const diff = aitunnel.totalRub - best.totalRub;
    const pct = Math.round((diff / aitunnel.totalRub) * 100);
    $("kpi-aitunnel-val").textContent = `−${fmtNum(diff)} ₽`;
    $("kpi-aitunnel-sub").textContent =
      state.lang === "ru" ? `На ${pct}% дешевле (${fmtNum(aitunnel.totalRub)} ₽ у AITunnel)` : `${pct}% cheaper than ${fmtNum(aitunnel.totalRub)} ₽`;
  } else {
    $("kpi-aitunnel-val").textContent = "—";
    $("kpi-aitunnel-sub").textContent = "";
  }
}

async function loadPrices(refresh = false) {
  const model = $("cmp-model").value || "claude-opus-5-5";
  const inEl = $("cmp-input");
  const outEl = $("cmp-output");
  const cacheEl = $("cmp-cache");
  [inEl, outEl, cacheEl].forEach(updateRangeFill);

  $("val-input").textContent = inEl.value;
  $("val-output").textContent = outEl.value;
  $("val-cache").textContent = cacheEl.value;

  const bundle30d = $("cmp-bundle").checked ? "1" : "0";
  const payment = $("cmp-usdt").checked ? "usdt" : "sbp";

  const data = await api(
    `/api/prices?model=${encodeURIComponent(model)}&inputM=${inEl.value}&outputM=${outEl.value}&cacheHitPct=${cacheEl.value}&bundle30d=${bundle30d}&payment=${payment}&refresh=${refresh ? "1" : "0"}`
  );

  $("cmp-meta").textContent =
    state.lang === "ru"
      ? `Снимок тарифов РФ от ${data.snapshotDate} · ProksiAI: ${data.liveSource === "live" ? "обновлено live (/api/prices)" : "базовый снимок"} · 90 ₽/$`
      : `RU snapshot ${data.snapshotDate} · ProksiAI: ${data.liveSource} · 90 ₽/$`;

  updateCompareKpis(data.rows);
  const maxRub = Math.max(...data.rows.filter((r) => r.available).map((r) => r.totalRub), 1);

  const tbody = $("cmp-table").querySelector("tbody");
  tbody.innerHTML = data.rows
    .map((r, idx) => {
      const cls = idx === 0 && r.available ? "best-row" : "";
      const mult = r.multiplierVsBest && r.multiplierVsBest > 1.05 ? `<span class="tag warn">${r.multiplierVsBest}x</span>` : "";
      const barPct = r.available ? Math.max(8, Math.round((r.totalRub / maxRub) * 100)) : 0;
      const tags = buildFeatureTags(r)
        .map((t) => `<span class="tag ${t.cls}">${esc(t.label)}</span>`)
        .join("");
      return `<tr class="${cls}">
        <td>
          <a class="prov-link" href="${esc(r.pricingUrl)}" target="_blank" rel="noreferrer">${esc(r.name)}</a>
          <div class="muted" style="font-size:11.5px;">${esc(r.features?.[state.lang] || "")}</div>
        </td>
        <td class="mono">${r.available ? `${fmtNum(r.rates.input)} ₽` : "—"}</td>
        <td class="mono">${r.available ? `${fmtNum(r.rates.output)} ₽` : "—"}</td>
        <td class="mono">${r.available && r.rates.cacheRead != null ? `${fmtNum(r.rates.cacheRead)} ₽` : "—"}</td>
        <td class="mono">
          <div style="display:flex;align-items:center;gap:6px;">
            <strong>${r.available ? `${fmtNum(r.totalRub)} ₽` : "н/д"}</strong>
            ${mult}
          </div>
          ${r.available ? `<div class="cost-bar-bg"><div class="cost-bar-fill" style="width:${barPct}%"></div></div>` : ""}
        </td>
        <td><div class="tag-row">${tags}</div></td>
      </tr>`;
    })
    .join("");
}

function renderAuditReport(report) {
  const labels = {
    connectivity: state.lang === "ru" ? "Подключение" : "Connectivity",
    streaming: state.lang === "ru" ? "Стриминг и TTFT" : "Streaming & TTFT",
    signature: "thinking.signature",
    promptAudit: state.lang === "ru" ? "Инъекция промпта" : "Prompt Injection",
    promptCache: "Prompt Caching",
    toolCalling: "Tool Calling",
  };
  const clsMap = { pass: "ok", warn: "warn", fail: "fail", na: "" };
  const entries = Object.entries(report.checks);
  const passedCount = entries.filter(([, c]) => c.status === "pass").length;
  const verdictCls = report.ok ? "ok" : "fail";
  const verdictText = report.ok
    ? (state.lang === "ru" ? `Пройдено (${passedCount}/${entries.length})` : `Passed (${passedCount}/${entries.length})`)
    : (state.lang === "ru" ? "Обнаружены проблемы" : "Issues detected");

  const cardsHtml = entries
    .map(
      ([k, c]) => `<div class="audit-card">
        <div class="audit-card-head">
          <strong>${esc(labels[k] || k)}</strong>
          <span class="tag ${clsMap[c.status] || ""}">${esc(c.status.toUpperCase())}</span>
        </div>
        <div class="audit-detail">${esc(c.detail)}</div>
      </div>`
    )
    .join("");

  const box = $("audit-results");
  box.classList.remove("hidden");
  box.innerHTML = `<div class="card">
    <div class="audit-banner">
      <div>
        <strong>${esc(report.host)}</strong> · <span class="mono">${esc(report.model)}</span> · <span class="mono">${esc(report.maskedKey)}</span>
      </div>
      <span class="tag ${verdictCls}">${esc(verdictText)}</span>
    </div>
    <div class="audit-grid">${cardsHtml}</div>
  </div>`;
}

async function init() {
  applyLang();
  const data = await api("/api/state");
  state.providers = data.providers;
  state.models = data.models;
  state.tools = data.tools;
  state.profiles = data.profiles.profiles;
  state.activeId = data.profiles.activeId;
  state.backups = data.backups;

  populateSelectors();
  renderProfilesAndBackups();
  loadDoctor();
  loadPrices(false);
}

// Navigation
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

$("theme-toggle").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", state.theme);
});

$("lang-toggle").addEventListener("click", () => {
  state.lang = state.lang === "ru" ? "en" : "ru";
  applyLang();
  renderProviderPills("setup-provider-grid", state.setupProviderId);
  renderProviderPills("audit-provider-grid", state.auditProviderId);
  renderProfilesAndBackups();
  loadDoctor();
  loadPrices(false);
});

// Show/Hide key eyes
document.querySelectorAll("[data-toggle-eye]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = $(btn.getAttribute("data-toggle-eye"));
    input.type = input.type === "password" ? "text" : "password";
  });
});

// Provider pill grids
$("setup-provider-grid").addEventListener("click", (e) => {
  const pill = e.target.closest("[data-pid]");
  if (!pill) return;
  state.setupProviderId = pill.getAttribute("data-pid");
  renderProviderPills("setup-provider-grid", state.setupProviderId);
  syncProviderFields("setup", state.setupProviderId);
});

$("audit-provider-grid").addEventListener("click", (e) => {
  const pill = e.target.closest("[data-pid]");
  if (!pill) return;
  state.auditProviderId = pill.getAttribute("data-pid");
  renderProviderPills("audit-provider-grid", state.auditProviderId);
  syncProviderFields("audit", state.auditProviderId);
});

// Tool cards multi-select
$("setup-tools").addEventListener("click", (e) => {
  const card = e.target.closest("[data-tool-card]");
  if (!card) return;
  e.preventDefault();
  const id = card.getAttribute("data-tool-card");
  if (state.selectedTools.has(id)) state.selectedTools.delete(id);
  else state.selectedTools.add(id);
  renderToolCards();
});

// Protocol segmented control
$("audit-proto-seg").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-proto]");
  if (!btn) return;
  state.auditProtocol = btn.getAttribute("data-proto");
  $("audit-proto-seg").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
});

// Workload presets
$("workload-presets").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-in]");
  if (!btn) return;
  $("workload-presets").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
  $("cmp-input").value = btn.getAttribute("data-in");
  $("cmp-output").value = btn.getAttribute("data-out");
  $("cmp-cache").value = btn.getAttribute("data-cache");
  loadPrices(false);
});

$("refresh-doctor").addEventListener("click", loadDoctor);
$("refresh-prices").addEventListener("click", () => loadPrices(true));

["cmp-model", "cmp-input", "cmp-output", "cmp-cache", "cmp-bundle", "cmp-usdt"].forEach((id) => {
  $(id).addEventListener("input", () => loadPrices(false));
  $(id).addEventListener("change", () => loadPrices(false));
});

// Inline doctor install buttons
$("doctor-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-install]");
  if (!btn) return;
  const targetId = btn.getAttribute("data-install");
  const log = $("install-log");
  log.classList.remove("hidden");
  log.textContent = `npm install -g ${targetId}...`;
  btn.disabled = true;
  try {
    const res = await api("/api/install-cli", {
      method: "POST",
      body: JSON.stringify({ targetId }),
    });
    log.textContent = `${res.ok ? "OK" : "ERROR"} (${res.pkg})\n${res.stdout || ""}\n${res.stderr || ""}`;
    await loadDoctor();
  } catch (err) {
    log.textContent = err.message;
  } finally {
    btn.disabled = false;
  }
});

$("apply-setup").addEventListener("click", async () => {
  const toolIds = Array.from(state.selectedTools);
  const box = $("setup-result");
  box.classList.remove("hidden");
  try {
    const res = await api("/api/apply", {
      method: "POST",
      body: JSON.stringify({
        providerId: state.setupProviderId,
        baseUrl: $("setup-url").value,
        apiKey: $("setup-key").value,
        model: $("setup-model").value,
        toolIds,
      }),
    });
    state.profiles = res.profiles.profiles;
    state.activeId = res.profiles.activeId;
    state.backups = res.backups;
    renderProfilesAndBackups();
    const lines = res.results.map((r) => {
      if (r.mode === "file") return `<div class="mono">✔ ${esc(r.toolId)} → ${esc(r.targetPath)}${r.backupPath ? ` (backup: ${esc(r.backupPath)})` : ""}</div>`;
      if (r.mode === "deeplink") return `<div>✔ ${esc(r.toolId)}: <a class="prov-link" href="${esc(r.links.ccSwitchClaude)}">CC Switch</a> · <a class="prov-link" href="${esc(r.links.cherryStudio)}">Cherry Studio</a></div>`;
      return `<div>✔ ${esc(r.toolId)}: <pre class="console-out">${esc(JSON.stringify(r.fields, null, 2))}</pre></div>`;
    });
    box.innerHTML = lines.join("");
    showToast(state.lang === "ru" ? "Настройки применены" : "Configuration applied");
  } catch (err) {
    box.innerHTML = `<span class="tag fail">ERROR</span> ${esc(err.message)}`;
  }
});

$("goto-audit").addEventListener("click", () => {
  state.auditProviderId = state.setupProviderId;
  renderProviderPills("audit-provider-grid", state.auditProviderId);
  $("audit-url").value = $("setup-url").value;
  $("audit-key").value = $("setup-key").value;
  $("audit-model").value = $("setup-model").value;
  switchTab("audit");
});

$("run-audit").addEventListener("click", async () => {
  const btn = $("run-audit");
  btn.disabled = true;
  const box = $("audit-results");
  box.classList.remove("hidden");
  box.innerHTML = `<div class="card"><div class="muted">${state.lang === "ru" ? "Выполняем проверки (5–15 сек)..." : "Running checks (5–15s)..."}</div></div>`;
  try {
    const res = await api("/api/audit", {
      method: "POST",
      body: JSON.stringify({
        baseUrl: $("audit-url").value,
        apiKey: $("audit-key").value,
        model: $("audit-model").value,
        protocol: state.auditProtocol,
        checkCache: $("audit-cache").checked,
        checkTools: $("audit-tools").checked,
        lang: state.lang,
      }),
    });
    state.lastMarkdown = res.markdown;
    $("copy-audit-md").classList.remove("hidden");
    renderAuditReport(res.report);
  } catch (err) {
    box.innerHTML = `<div class="card"><span class="tag fail">ERROR</span> ${esc(err.message)}</div>`;
  } finally {
    btn.disabled = false;
  }
});

$("copy-audit-md").addEventListener("click", async () => {
  if (!state.lastMarkdown) return;
  await navigator.clipboard.writeText(state.lastMarkdown);
  showToast(state.lang === "ru" ? "Markdown-отчёт скопирован" : "Markdown report copied");
});

$("profiles-list").addEventListener("click", async (e) => {
  const actBtn = e.target.closest("[data-activate]");
  const delBtn = e.target.closest("[data-del-prof]");
  if (actBtn) {
    const id = actBtn.getAttribute("data-activate");
    const res = await api("/api/apply", { method: "POST", body: JSON.stringify({ profileId: id, toolIds: ["claude-code"] }) });
    state.profiles = res.profiles.profiles;
    state.activeId = res.profiles.activeId;
    state.backups = res.backups;
    renderProfilesAndBackups();
    showToast(state.lang === "ru" ? "Claude Code переключён" : "Switched Claude Code");
  } else if (delBtn) {
    const id = delBtn.getAttribute("data-del-prof");
    const res = await api(`/api/profiles/${encodeURIComponent(id)}`, { method: "DELETE" });
    state.profiles = res.profiles;
    state.activeId = res.activeId;
    renderProfilesAndBackups();
  }
});

$("backups-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-restore]");
  if (!btn) return;
  const backupId = btn.getAttribute("data-restore");
  const res = await api("/api/restore", { method: "POST", body: JSON.stringify({ backupId }) });
  state.backups = res.backups;
  renderProfilesAndBackups();
  showToast(`Restored: ${res.restoredTo}`);
});

init();
