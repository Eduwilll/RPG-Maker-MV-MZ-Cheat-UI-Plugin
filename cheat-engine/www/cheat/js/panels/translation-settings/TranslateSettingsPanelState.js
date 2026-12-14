// @ts-check

import {
  DEFAULT_END_POINTS,
  MAX_CHUNK_SIZE,
  RECOMMEND_CHUNK_SIZE,
  TRANSLATE_SETTINGS,
  TRANSLATION_BANK,
} from "../../TranslateHelper.js";
import { IN_GAME_TRANSLATOR } from "../../translation/in-game/InGameTranslator.js";
import {
  getLibreLanguageName,
  LIBRE_TARGET_LANGUAGES,
} from "../../translation/LibreLanguages.js";
import { deepFreeze } from "../../ui/StaticData.js";
import { t } from "../../i18n/I18n.js";

export { getLibreLanguageName, LIBRE_TARGET_LANGUAGES };

export const TRANSLATE_SETTINGS_REST_API_METHODS = deepFreeze([
  { name: "GET", value: "get" },
  { name: "POST", value: "post" },
]);

export function readTranslationBankStats() {
  const stats = TRANSLATION_BANK.getStats();
  const bankStats = {
    totalEntries: stats.totalEntries,
    ageText: t("No data"),
  };

  if (stats.newestEntry) {
    const age = Date.now() - stats.newestEntry;
    const days = Math.floor(age / (24 * 60 * 60 * 1000));
    bankStats.ageText =
      days > 0 ? t("{count} days old", { count: days }) : t("Recent");
  }

  return bankStats;
}

export function buildChunkSizeWarning(chunkSize, endPointSelection) {
  const numericChunkSize = Number(chunkSize);
  const maxSafe = MAX_CHUNK_SIZE[endPointSelection] || 50;

  if (numericChunkSize <= 0) {
    return {
      message: t("Chunk size must be greater than 0"),
      class: "caption font-weight-bold cheat-text-error",
    };
  }

  if (numericChunkSize > maxSafe) {
    return {
      message: t(
        "Large chunk size ({size}) may cause issues with {endpoint}. Recommended max: {max}",
        { size: numericChunkSize, endpoint: endPointSelection, max: maxSafe },
      ),
      class: "caption font-weight-bold cheat-text-warning",
    };
  }

  if (numericChunkSize > 100) {
    return {
      message: t("Large chunk size may be slower due to rate limiting"),
      class: "caption font-weight-bold cheat-text-warning",
    };
  }

  return {
    message: t("Good chunk size for reliable translation"),
    class: "caption font-weight-bold cheat-text-success",
  };
}

export function buildTranslateEndPointList() {
  const ret = Object.values(DEFAULT_END_POINTS).map((ep) => ({
    id: ep.id,
    name: ep.name,
  }));
  ret.push({ id: "custom", name: t("Custom") });

  return ret;
}

export function isCustomTranslateEndPoint(endPointSelection) {
  return endPointSelection === "custom";
}

export function isLlmTranslateEndPoint(endPointSelection) {
  const ep = DEFAULT_END_POINTS[endPointSelection];
  return !!(ep && ep.data && ep.data.isLLM);
}

export function isLibreTranslateEndPoint(endPointSelection) {
  const ep = DEFAULT_END_POINTS[endPointSelection];
  return !!(ep && ep.data && ep.data.isLibreTranslate);
}

export function getSelectedDefaultTranslateEndPoint(endPointSelection) {
  return DEFAULT_END_POINTS[endPointSelection];
}

export function getRecommendedChunkSizeDescription(endPointSelection) {
  if (
    isCustomTranslateEndPoint(endPointSelection) ||
    !RECOMMEND_CHUNK_SIZE[endPointSelection]
  ) {
    return null;
  }

  const selected = getSelectedDefaultTranslateEndPoint(endPointSelection);
  return t("Recommended chunk size for {provider} : {size}", {
    provider: selected.name,
    size: RECOMMEND_CHUNK_SIZE[endPointSelection],
  });
}

export function isJpToKrTranslateEndPoint(endPointSelection) {
  return (
    endPointSelection === "ezTransWeb" || endPointSelection === "ezTransServer"
  );
}

export function readTranslateSettingsPanelState() {
  const endPointSelection = TRANSLATE_SETTINGS.getEndPointSelection();
  const libreTargetLang = TRANSLATE_SETTINGS.getLibreTargetLang();

  return {
    enabled: TRANSLATE_SETTINGS.isEnabled(),
    targets: TRANSLATE_SETTINGS.getTargets(),
    endPointSelection,
    libreTargetLang,
    libreTargetLanguageName: getLibreLanguageName(libreTargetLang),
    libreApiKey: TRANSLATE_SETTINGS.getLibreApiKey(),
    customEndPointData: TRANSLATE_SETTINGS.getCustomEndPointData(),
    llmConfig: TRANSLATE_SETTINGS.getLLMConfig(),
    bulkTranslateChunkSize: TRANSLATE_SETTINGS.getBulkTranslateChunkSize(),
    useBatchTranslation:
      localStorage.getItem("useBatchTranslation") !== "false",
    bankStats: readTranslationBankStats(),
    chunkSizeWarning: buildChunkSizeWarning(
      TRANSLATE_SETTINGS.getBulkTranslateChunkSize(),
      endPointSelection,
    ),
    isDataPatched: IN_GAME_TRANSLATOR.isDataPatched(),
    inGamePatchCount: /** @type {any} */ (IN_GAME_TRANSLATOR).patchCount || 0,
  };
}
