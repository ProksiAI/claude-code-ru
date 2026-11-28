export const STRINGS = {
  ru: {
    appName: "claude-code-ru",
    tagline: "Установщик, аудит прокси и сравнение цен для Claude Code / Codex / OpenCode",
    ok: "Успешно",
    fail: "Ошибка",
    warn: "Внимание",
    na: "Н/Д",
    keyMissing: "Укажите API-ключ",
    urlMissing: "Укажите адрес прокси (Base URL)",
    savedProfile: "Профиль сохранён",
    backupCreated: "Создана резервная копия",
    restoredBackup: "Файл восстановлен из резервной копии",
    noBackups: "Резервных копий пока нет",
    invalidPath: "Недопустимый путь резервной копии",
  },
  en: {
    appName: "claude-code-ru",
    tagline: "Open-source installer, proxy auditor & RUB price comparator for Claude Code / Codex / OpenCode",
    ok: "Passed",
    fail: "Failed",
    warn: "Warning",
    na: "N/A",
    keyMissing: "API key is required",
    urlMissing: "Proxy Base URL is required",
    savedProfile: "Profile saved",
    backupCreated: "Backup created",
    restoredBackup: "File restored from backup",
    noBackups: "No backups yet",
    invalidPath: "Invalid backup path",
  },
};

export function t(lang, key) {
  const dict = STRINGS[lang === "en" ? "en" : "ru"];
  return dict[key] || STRINGS.ru[key] || key;
}

export function normalizeLang(lang) {
  return lang === "en" ? "en" : "ru";
}
