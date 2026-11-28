#!/usr/bin/env node
import { applyToolConfig } from "../src/configurators.mjs";
import { formatAuditMarkdown, runProxyAudit } from "../src/audit.mjs";
import { installCliPackage, runDoctor } from "../src/installer.mjs";
import { openBrowser } from "../src/open-browser.mjs";
import { deleteProfile, listBackups, listProfiles, restoreBackup, saveProfile } from "../src/profiles.mjs";
import { buildComparisonRows, fetchLiveProksiPrices, getProvider, PRICE_SNAPSHOT_DATE } from "../src/providers.mjs";
import { startWebServer } from "../src/server.mjs";

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq >= 0) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const key = a.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith("-")) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else if (a === "-h") {
      flags.help = true;
    } else if (a === "-v") {
      flags.version = true;
    } else {
      positionals.push(a);
    }
  }
  return { positionals, flags };
}

function printHelp() {
  console.log(`claude-code-ru (cc-ru) v0.1.0
Открытый установщик, менеджер профилей, аудит подлинности и сравнение цен API-прокси РФ.

Использование:
  claude-code-ru [ui] [--port 3847] [--no-open]    Запустить локальный Web UI (по умолчанию)
  claude-code-ru doctor                            Проверить Node, npm, git, claude, codex, opencode
  claude-code-ru install <claude-code|codex|opencode>
                                                   Установить CLI через npm (без блокировок РФ)
  claude-code-ru setup --provider <id> --key <sk-...> [--tool claude-code] [--model <id>] [--url <base>]
                                                   Записать конфиг инструмента (с авто-бэкапом .bak)
  claude-code-ru audit --url <base> --key <sk-...> [--model claude-sonnet-5-5] [--markdown]
                                                   Проверить подлинность модели (thinking.signature, кэш, инъекции, TTFT)
  claude-code-ru compare [--model claude-opus-5-5] [--input 10] [--output 1.5] [--cache 70] [--bundle] [--usdt] [--offline]
                                                   Сравнить цены РФ-провайдеров в рублях
  claude-code-ru profiles [list|use <id>|delete <id>]
                                                   Управление сохранёнными профилями
  claude-code-ru backups                           Показать бэкапы конфигов
  claude-code-ru restore <backupId>                Восстановить конфиг из бэкапа`);
}

function pad(str, width) {
  const s = String(str);
  return s.length >= width ? s : s + " ".repeat(width - s.length);
}

async function cmdUi(flags) {
  const port = flags.port != null ? Number(flags.port) : 3847;
  const app = await startWebServer({ port: Number.isFinite(port) ? port : 3847 });
  console.log(`claude-code-ru Web UI: ${app.url}`);
  if (!flags["no-open"]) {
    openBrowser(app.url);
  }
  const shutdown = async () => {
    await app.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

function cmdDoctor() {
  const items = runDoctor();
  for (const item of items) {
    const status = item.installed ? `OK (${item.version})` : "NOT INSTALLED";
    console.log(`${pad(item.id, 12)} ${status}`);
  }
}

async function cmdInstall(target) {
  if (!target) {
    console.error("Укажите цель: claude-code | codex | opencode");
    process.exit(1);
  }
  console.log(`Устанавливаем ${target} через npm...`);
  const res = await installCliPackage(target);
  if (res.stdout) process.stdout.write(res.stdout + "\n");
  if (!res.ok) {
    if (res.stderr) process.stderr.write(res.stderr + "\n");
    process.exit(1);
  }
  console.log(`Готово: ${res.pkg}`);
}

function cmdSetup(flags) {
  const providerId = String(flags.provider || "proksiai");
  const preset = getProvider(providerId);
  const baseUrl = String(flags.url || preset?.anthropicBase || preset?.openaiBase || "").trim();
  const providerName = String(flags.name || preset?.name || providerId);
  const apiKey = String(flags.key || "").trim();
  const model = String(flags.model || preset?.defaultModel || "claude-sonnet-5-5");
  const tools = String(flags.tool || "claude-code")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!baseUrl || !apiKey) {
    console.error("Требуются --key <sk-...> и --provider <id> (или --url <base>).");
    process.exit(1);
  }
  saveProfile({ name: providerName, providerId, baseUrl, apiKey, model });
  for (const toolId of tools) {
    const res = applyToolConfig({ toolId, providerId, providerName, baseUrl, apiKey, model });
    console.log(JSON.stringify(res, null, 2));
  }
}

async function cmdAudit(flags) {
  const providerId = flags.provider ? String(flags.provider) : null;
  const preset = providerId ? getProvider(providerId) : null;
  const baseUrl = String(flags.url || preset?.anthropicBase || preset?.openaiBase || "").trim();
  const apiKey = String(flags.key || "").trim();
  const model = String(flags.model || preset?.defaultModel || "claude-sonnet-5-5");
  if (!baseUrl || !apiKey) {
    console.error("Укажите --url (или --provider) и --key <sk-...>");
    process.exit(1);
  }
  const report = await runProxyAudit({
    baseUrl,
    apiKey,
    model,
    protocol: String(flags.protocol || "auto"),
    checkCache: !flags["no-cache"],
    checkTools: !flags["no-tools"],
  });
  if (flags.markdown) {
    console.log(formatAuditMarkdown(report, flags.lang === "en" ? "en" : "ru"));
  } else {
    console.log(`Аудит прокси: ${report.host} (${report.model}, ${report.protocol})`);
    for (const [name, c] of Object.entries(report.checks)) {
      console.log(`- ${pad(name, 14)} [${c.status.toUpperCase()}] ${c.detail}`);
    }
  }
  if (!report.ok) process.exitCode = 2;
}

async function cmdCompare(flags) {
  const model = String(flags.model || "claude-opus-5-5");
  const inputM = Number(flags.input || 10);
  const outputM = Number(flags.output || 1.5);
  const cacheHitPct = Number(flags.cache ?? 70);
  const useBundle30d = !!flags.bundle;
  const paymentMethod = flags.usdt ? "usdt" : "sbp";

  let live = null;
  if (!flags.offline) {
    const res = await fetchLiveProksiPrices();
    if (res.ok) live = res;
  }
  const rows = buildComparisonRows(
    model,
    { inputM, outputM, cacheHitPct },
    { liveModels: live?.models || null, useBundle30d, paymentMethod }
  );

  console.log(`Сравнение цен РФ (${model}) · нагрузка: ${inputM}M in / ${outputM}M out / кэш ${cacheHitPct}%`);
  console.log(`Источник ProksiAI: ${live ? "LIVE (/api/prices)" : `снимок ${PRICE_SNAPSHOT_DATE}`} · оплата: ${paymentMethod.toUpperCase()}${useBundle30d ? " + пакет 30д" : ""}`);
  console.log("");
  console.log(`${pad("Провайдер", 14)} ${pad("Вход ₽/1M", 12)} ${pad("Выход ₽/1M", 12)} ${pad("Кэш ₽/1M", 11)} ${pad("Итого/мес", 12)} Разница`);
  for (const r of rows) {
    if (!r.available) {
      console.log(`${pad(r.name, 14)} ${pad("н/д", 12)} ${pad("н/д", 12)} ${pad("н/д", 11)} ${pad("н/д", 12)} —`);
      continue;
    }
    const mult = r.multiplierVsBest ? `${r.multiplierVsBest}x` : "1x";
    console.log(
      `${pad(r.name, 14)} ${pad(r.rates.input, 12)} ${pad(r.rates.output, 12)} ${pad(r.rates.cacheRead ?? "—", 11)} ${pad(`${r.totalRub} ₽`, 12)} ${mult}`
    );
  }
}

function cmdProfiles(positionals) {
  const sub = positionals[1] || "list";
  if (sub === "list") {
    const st = listProfiles({ redacted: true });
    if (!st.profiles.length) {
      console.log("Сохранённых профилей нет.");
      return;
    }
    for (const p of st.profiles) {
      const mark = p.id === st.activeId ? "*" : " ";
      console.log(`${mark} ${pad(p.id, 10)} ${pad(p.name, 16)} ${pad(p.model, 22)} ${p.baseUrl} (${p.apiKey || "no key"})`);
    }
    return;
  }
  if (sub === "use" && positionals[2]) {
    const st = listProfiles({ redacted: false });
    const prof = st.profiles.find((x) => x.id === positionals[2]);
    if (!prof) {
      console.error("Профиль не найден");
      process.exit(1);
    }
    saveProfile({ ...prof, activate: true });
    const res = applyToolConfig({
      toolId: "claude-code",
      providerId: prof.providerId,
      providerName: prof.name,
      baseUrl: prof.baseUrl,
      apiKey: prof.apiKey,
      model: prof.model,
    });
    console.log("Переключён Claude Code:", res.targetPath);
    return;
  }
  if (sub === "delete" && positionals[2]) {
    const ok = deleteProfile(positionals[2]);
    console.log(ok ? "Удалён" : "Не найден");
  }
}

export async function main(argv = process.argv.slice(2)) {
  const { positionals, flags } = parseArgs(argv);
  if (flags.help) {
    printHelp();
    return;
  }
  if (flags.version) {
    console.log("0.1.0");
    return;
  }
  const cmd = positionals[0] || "ui";
  if (cmd === "ui") return cmdUi(flags);
  if (cmd === "doctor") return cmdDoctor();
  if (cmd === "install") return cmdInstall(positionals[1]);
  if (cmd === "setup") return cmdSetup(flags);
  if (cmd === "audit") return cmdAudit(flags);
  if (cmd === "compare") return cmdCompare(flags);
  if (cmd === "profiles") return cmdProfiles(positionals);
  if (cmd === "backups") {
    console.log(JSON.stringify(listBackups(), null, 2));
    return;
  }
  if (cmd === "restore" && positionals[1]) {
    console.log(JSON.stringify(restoreBackup(positionals[1]), null, 2));
    return;
  }
  printHelp();
  process.exitCode = 1;
}

if (typeof require === "undefined" || (typeof module !== "undefined" && require.main === module)) {
  main().catch((err) => {
    console.error(err?.message || err);
    process.exit(1);
  });
} else {
  main().catch((err) => {
    console.error(err?.message || err);
    process.exit(1);
  });
}
