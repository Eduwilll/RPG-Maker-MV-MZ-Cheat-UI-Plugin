// @ts-check

export const DEFAULT_LIBRE_TARGET_LANG = "en";

/**
 * Languages supported by LibreTranslate's public instance. Local Docker nodes
 * expose only the languages installed with LT_LOAD_ONLY, so the panel replaces
 * this list with the server's /languages response when one is available.
 *
 * @type {ReadonlyArray<{ value: string, name: string }>}
 */
export const LIBRE_TARGET_LANGUAGES = Object.freeze([
  { value: "sq", name: "Albanian" },
  { value: "ar", name: "Arabic" },
  { value: "az", name: "Azerbaijani" },
  { value: "eu", name: "Basque" },
  { value: "bn", name: "Bengali" },
  { value: "bg", name: "Bulgarian" },
  { value: "ca", name: "Catalan" },
  { value: "zh-Hans", name: "Chinese (Simplified)" },
  { value: "zh-Hant", name: "Chinese (Traditional)" },
  { value: "cs", name: "Czech" },
  { value: "da", name: "Danish" },
  { value: "nl", name: "Dutch" },
  { value: "en", name: "English" },
  { value: "eo", name: "Esperanto" },
  { value: "et", name: "Estonian" },
  { value: "fi", name: "Finnish" },
  { value: "fr", name: "French" },
  { value: "gl", name: "Galician" },
  { value: "de", name: "German" },
  { value: "el", name: "Greek" },
  { value: "he", name: "Hebrew" },
  { value: "hi", name: "Hindi" },
  { value: "hu", name: "Hungarian" },
  { value: "id", name: "Indonesian" },
  { value: "ga", name: "Irish" },
  { value: "it", name: "Italian" },
  { value: "ja", name: "Japanese" },
  { value: "ko", name: "Korean" },
  { value: "ky", name: "Kyrgyz" },
  { value: "lv", name: "Latvian" },
  { value: "lt", name: "Lithuanian" },
  { value: "ms", name: "Malay" },
  { value: "nb", name: "Norwegian" },
  { value: "fa", name: "Persian" },
  { value: "pl", name: "Polish" },
  { value: "pt", name: "Portuguese" },
  { value: "pt-BR", name: "Portuguese (Brazil)" },
  { value: "ro", name: "Romanian" },
  { value: "ru", name: "Russian" },
  { value: "sr", name: "Serbian" },
  { value: "sk", name: "Slovak" },
  { value: "sl", name: "Slovenian" },
  { value: "es", name: "Spanish" },
  { value: "sw", name: "Swahili" },
  { value: "sv", name: "Swedish" },
  { value: "tl", name: "Tagalog" },
  { value: "th", name: "Thai" },
  { value: "tr", name: "Turkish" },
  { value: "uk", name: "Ukrainian" },
  { value: "ur", name: "Urdu" },
  { value: "vi", name: "Vietnamese" },
]);

/**
 * Lingva/Google language codes that differ from LibreTranslate's ISO codes.
 * @type {Record<string, string>}
 */
const LEGACY_CODE_ALIASES = Object.freeze({
  zh: "zh-Hans",
  "zh-cn": "zh-Hans",
  zh_cn: "zh-Hans",
  "zh-hans": "zh-Hans",
  zh_hans: "zh-Hans",
  "zh-tw": "zh-Hant",
  zh_tw: "zh-Hant",
  "zh-hk": "zh-Hant",
  zh_hk: "zh-Hant",
  "zh-hant": "zh-Hant",
  zh_hant: "zh-Hant",
  iw: "he",
  in: "id",
  no: "nb",
  fil: "tl",
  "pt-pt": "pt",
  pt_pt: "pt",
  "pt-br": "pt-BR",
  pt_br: "pt-BR",
});

/**
 * @param {string} code
 * @returns {string}
 */
function canonicalizeLibreCode(code) {
  const lower = code.toLowerCase();
  const alias = LEGACY_CODE_ALIASES[lower];
  if (alias) return alias;

  const known = LIBRE_TARGET_LANGUAGES.find(
    (lang) => lang.value.toLowerCase() === lower,
  );
  return known ? known.value : code;
}

/**
 * Normalize a LibreTranslate language code. Known codes are returned in their
 * canonical casing; legacy Lingva/Google codes are mapped; unknown but
 * syntactically valid codes are preserved so newer server languages work
 * without a plugin update.
 *
 * @param {string | undefined} code
 * @returns {string}
 */
export function normalizeLibreLanguageCode(code) {
  if (!code || typeof code !== "string") {
    return DEFAULT_LIBRE_TARGET_LANG;
  }

  const trimmed = code.trim();
  if (!trimmed) {
    return DEFAULT_LIBRE_TARGET_LANG;
  }

  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) {
    return DEFAULT_LIBRE_TARGET_LANG;
  }

  return canonicalizeLibreCode(trimmed);
}

/**
 * @param {string | undefined} code
 * @returns {boolean}
 */
export function isKnownLibreLanguage(code) {
  const normalized = normalizeLibreLanguageCode(code);
  return LIBRE_TARGET_LANGUAGES.some((lang) => lang.value === normalized);
}

/**
 * Migration is stricter than runtime normalization: a saved Lingva language
 * that LibreTranslate does not support falls back to English instead of
 * leaving a value the server cannot translate into.
 *
 * @param {string | undefined} code
 * @returns {string}
 */
export function migrateLibreTargetLanguage(code) {
  const normalized = normalizeLibreLanguageCode(code);
  return isKnownLibreLanguage(normalized)
    ? normalized
    : DEFAULT_LIBRE_TARGET_LANG;
}

/**
 * @param {string | undefined} code
 * @param {ReadonlyArray<{ value: string, name: string }>} [languages]
 * @returns {string}
 */
export function getLibreLanguageName(code, languages) {
  const normalized = normalizeLibreLanguageCode(code);
  const list =
    Array.isArray(languages) && languages.length > 0
      ? languages
      : LIBRE_TARGET_LANGUAGES;
  const known =
    list.find((lang) => lang.value === normalized) ||
    LIBRE_TARGET_LANGUAGES.find((lang) => lang.value === normalized);

  return known ? known.name : normalized;
}

/**
 * @param {string} value
 * @returns {string | null}
 */
function getFriendlyLanguageName(value) {
  const known = LIBRE_TARGET_LANGUAGES.find((lang) => lang.value === value);
  return known ? known.name : null;
}

/**
 * Convert a LibreTranslate /languages response into sorted autocomplete items.
 *
 * @param {any} data
 * @returns {Array<{ value: string, name: string }>}
 */
export function normalizeLibreLanguagesResponse(data) {
  if (!Array.isArray(data)) return [];

  /** @type {Set<string>} */
  const seen = new Set();
  /** @type {Array<{ value: string, name: string }>} */
  const languages = [];

  for (const item of data) {
    if (!item || typeof item !== "object") continue;

    const rawCode = typeof item.code === "string" ? item.code.trim() : "";
    if (!rawCode || !/^[A-Za-z0-9_-]+$/.test(rawCode)) continue;

    const value = canonicalizeLibreCode(rawCode);
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const serverName =
      typeof item.name === "string" && item.name.trim()
        ? item.name.trim()
        : value;

    languages.push({
      value,
      name: getFriendlyLanguageName(value) || serverName,
    });
  }

  languages.sort((left, right) => {
    const a = left.name.toLowerCase();
    const b = right.name.toLowerCase();
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  });

  return languages;
}
