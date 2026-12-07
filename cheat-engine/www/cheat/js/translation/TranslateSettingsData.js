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

export function createDefaultTranslateSettings() {
  return {
    enabled: false,
    endPointSelection: "libre",
    libreTargetLang: DEFAULT_LIBRE_TARGET_LANG,
    libreApiKey: "",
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
      apiKey: "",
      model: "",
      apiUrl: "",
      systemPrompt: "",
    },
  };
}

/**
 * Fill in defaults for settings written by older plugin versions and migrate
 * Lingva selections/languages to their LibreTranslate equivalents.
 *
 * @param {any} data
 * @returns {any}
 */
export function migrateTranslateSettings(data) {
  const defaults = createDefaultTranslateSettings();

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return defaults;
  }

  const settings = { ...defaults, ...data };
  settings.customEndPointData = {
    ...defaults.customEndPointData,
    ...(data.customEndPointData && typeof data.customEndPointData === "object"
      ? data.customEndPointData
      : {}),
  };
  settings.targets = {
    ...defaults.targets,
    ...(data.targets && typeof data.targets === "object" ? data.targets : {}),
  };
  settings.llmConfig = {
    ...defaults.llmConfig,
    ...(data.llmConfig && typeof data.llmConfig === "object"
      ? data.llmConfig
      : {}),
  };

  if (LEGACY_ENDPOINT_SELECTIONS[settings.endPointSelection]) {
    settings.endPointSelection =
      LEGACY_ENDPOINT_SELECTIONS[settings.endPointSelection];
  }

  const savedTarget =
    typeof data.libreTargetLang === "string"
      ? data.libreTargetLang
      : data.lingvaTargetLang;

  settings.libreTargetLang = migrateLibreTargetLanguage(savedTarget);
  settings.libreApiKey =
    typeof data.libreApiKey === "string" ? data.libreApiKey : "";
  delete settings.lingvaTargetLang;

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
