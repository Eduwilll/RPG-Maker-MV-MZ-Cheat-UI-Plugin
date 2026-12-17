// @ts-check

import { END_POINT_URL_PATTERN_TEXT_SYMBOL } from "./TranslationConfig.js";
import {
  DEFAULT_LIBRE_TARGET_LANG,
  migrateLibreTargetLanguage,
  normalizeLibreLanguageCode,
} from "./LibreLanguages.js";

/**
 * Endpoint selections written by the Lingva-based plugin versions.
 * @type {Record<string, string>}
 */
const LEGACY_ENDPOINT_SELECTIONS = Object.freeze({
  lingva: "libre",
  lingvaJa: "libreJa",
  lingvaLocal: "libreLocal",
  lingvaLocalAuto: "libreLocalAuto",
  lingvaLocalBalanced: "libreLocalBalanced",
  lingvaLocalBalancedAuto: "libreLocalBalancedAuto",
});

function isRecord(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

export function createDefaultTranslateSettings() {
  return {
    enabled: false,
    endPointSelection: "libre",
    libreTargetLang: DEFAULT_LIBRE_TARGET_LANG,
    customEndPointData: {
      method: "get",
      urlPattern: `http://localhost:5000/translate?text=${END_POINT_URL_PATTERN_TEXT_SYMBOL}`,
      body: "",
    },
    targets: {
      items: true,
      weapons: true,
      armors: true,
      skills: true,
      states: true,
      classes: true,
      enemies: true,
      variables: true,
      switches: true,
      maps: true,
      actors: true,
      system: true,
      dialogues: true,
    },
    bulkTranslateChunkSize: 10,
    llmConfig: {
      model: "",
      apiUrl: "",
      systemPrompt: "",
    },
  };
}

export function createDefaultTranslateCredentials() {
  return {
    libreApiKey: "",
    llmApiKey: "",
  };
}

/**
 * @param {any} data
 * @returns {boolean}
 */
export function hasLegacyTranslateCredentials(data) {
  if (!isRecord(data)) return false;
  if (hasOwn(data, "libreApiKey")) return true;
  return isRecord(data.llmConfig) && hasOwn(data.llmConfig, "apiKey");
}

/**
 * @param {any} data
 * @returns {{ libreApiKey: string, llmApiKey: string }}
 */
export function migrateTranslateCredentials(data) {
  const defaults = createDefaultTranslateCredentials();

  if (!isRecord(data)) {
    return defaults;
  }

  const llmConfig = isRecord(data.llmConfig) ? data.llmConfig : null;

  return {
    libreApiKey:
      typeof data.libreApiKey === "string"
        ? data.libreApiKey
        : defaults.libreApiKey,
    llmApiKey:
      typeof data.llmApiKey === "string"
        ? data.llmApiKey
        : llmConfig && typeof llmConfig.apiKey === "string"
          ? llmConfig.apiKey
          : defaults.llmApiKey,
  };
}

/**
 * Fill in defaults for settings written by older plugin versions and migrate
 * Lingva selections/languages to their LibreTranslate equivalents.
 *
 * Credentials are intentionally omitted from the returned object. They are
 * migrated and stored separately so they never enter the regular settings
 * payload written to browser localStorage.
 *
 * @param {any} data
 * @returns {any}
 */
export function migrateTranslateSettings(data) {
  const defaults = createDefaultTranslateSettings();

  if (!isRecord(data)) {
    return defaults;
  }

  /** @type {any} */
  const settings = defaults;

  for (const key of ["enabled", "bulkTranslateChunkSize"]) {
    if (hasOwn(data, key)) settings[key] = data[key];
  }

  const endPointSelection =
    typeof data.endPointSelection === "string"
      ? data.endPointSelection
      : defaults.endPointSelection;
  settings.endPointSelection =
    LEGACY_ENDPOINT_SELECTIONS[endPointSelection] || endPointSelection;

  const customEndPointData = isRecord(data.customEndPointData)
    ? data.customEndPointData
    : {};
  for (const key of Object.keys(defaults.customEndPointData)) {
    if (hasOwn(customEndPointData, key)) {
      settings.customEndPointData[key] = customEndPointData[key];
    }
  }

  const targets = isRecord(data.targets) ? data.targets : {};
  for (const key of Object.keys(defaults.targets)) {
    if (hasOwn(targets, key)) settings.targets[key] = targets[key];
  }

  const llmConfig = isRecord(data.llmConfig) ? data.llmConfig : {};
  for (const key of Object.keys(defaults.llmConfig)) {
    if (hasOwn(llmConfig, key)) settings.llmConfig[key] = llmConfig[key];
  }

  const savedTarget =
    typeof data.libreTargetLang === "string"
      ? data.libreTargetLang
      : data.lingvaTargetLang;

  settings.libreTargetLang = migrateLibreTargetLanguage(savedTarget);

  return settings;
}

/**
 * English keeps the legacy cache keys so existing banks stay valid.
 * Other target languages get their own namespace.
 *
 * @param {string | undefined} targetLang
 * @returns {string}
 */
export function getLibreCacheScope(targetLang) {
  const normalized = normalizeLibreLanguageCode(targetLang);
  return normalized === DEFAULT_LIBRE_TARGET_LANG ? "" : normalized;
}
