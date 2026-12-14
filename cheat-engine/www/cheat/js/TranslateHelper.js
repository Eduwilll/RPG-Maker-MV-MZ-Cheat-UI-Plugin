// @ts-check

import { Alert } from "./AlertHelper.js";
import {
  BATCH_TRANSLATION,
  DEFAULT_END_POINTS,
  END_POINT_URL_PATTERN_TEXT_SYMBOL,
  MAX_CHUNK_SIZE,
  MAX_PARALLEL_REQUESTS,
  RECOMMEND_CHUNK_SIZE,
} from "./translation/TranslationConfig.js";
import {
  createBatches as createTranslationBatches,
  getAdaptiveChunkSize as getAdaptiveTranslationChunkSize,
  translateBatch as runTranslationBatch,
  translateBatchedChunk as runBatchedTranslationChunk,
  translateBulkOriginal as runOriginalBulkTranslation,
} from "./translation/TranslationBatching.js";
import { translateWithBasicEndpoint } from "./translation/TranslationBasicRequest.js";
import { collectTranslationTargets } from "./translation/TranslationExtractors.js";
import {
  fetchLibreLanguages,
  translateWithLibreEndpoint,
  translateWithLibreEndpointBatch,
} from "./translation/TranslationLibreRequest.js";
import { translateWithLlmEndpoint } from "./translation/TranslationLlmRequest.js";
import { buildUncachedTranslationPool } from "./translation/TranslationPool.js";
import { translateUncachedSets } from "./translation/TranslationWorkflow.js";
import { TRANSLATE_PROGRESS } from "./translation/TranslateProgress.js";
import { TRANSLATE_SETTINGS } from "./translation/TranslateSettings.js";
import {
  TRANSLATION_BANK,
  TRANSLATION_METRICS,
} from "./translation/TranslationBank.js";
import { t } from "./i18n/I18n.js";

export {
  BATCH_TRANSLATION,
  DEFAULT_END_POINTS,
  END_POINT_URL_PATTERN_TEXT_SYMBOL,
  MAX_CHUNK_SIZE,
  MAX_PARALLEL_REQUESTS,
  RECOMMEND_CHUNK_SIZE,
} from "./translation/TranslationConfig.js";
export { TRANSLATE_PROGRESS } from "./translation/TranslateProgress.js";
export { TRANSLATE_SETTINGS } from "./translation/TranslateSettings.js";
export {
  TRANSLATION_BANK,
  TRANSLATION_METRICS,
} from "./translation/TranslationBank.js";

// Keep cache entries separated by output language. English keeps the legacy
// keys so translation banks created before this setting stay valid.
TRANSLATION_BANK.setScopeResolver(() =>
  TRANSLATE_SETTINGS.getTranslationCacheScope(),
);

class Translator {
  /**
   * @param {import("./translation/TranslateSettings.js").TranslateSettings} settings
   */
  constructor(settings) {
    /** @type {import("./translation/TranslateSettings.js").TranslateSettings} */
    this.settings = settings;
  }

  async isAvailable() {
    const epData = this.settings.getEndPointData();

    if (epData.isLibreTranslate) {
      if (epData.requiresApiKey && !epData.apiKey) {
        return false;
      }

      try {
        const languages = await fetchLibreLanguages(epData);
        return languages.length > 0;
      } catch (e) {
        return false;
      }
    }

    try {
      await this.__translate("test");
      return true;
    } catch (e) {
      return false;
    }
  }

  async __translate(text) {
    const epData = this.settings.getEndPointData();

    if (epData.isLibreTranslate) {
      return await this.__translateLibre(text);
    }

    if (epData.isLLM) {
      return await this.__translateLLM(text);
    }

    return await translateWithBasicEndpoint(epData, text);
  }

  async __translateLibre(text) {
    const result = await translateWithLibreEndpoint(
      this.settings.getEndPointData(),
      text,
      this._rrIndex,
    );
    this._rrIndex = result.rrIndex;
    return result.translated;
  }

  async __translateLLM(text) {
    return await translateWithLlmEndpoint(
      this.settings.getEndPointData(),
      this.settings.getLLMConfig(),
      text,
    );
  }

  async __translateBulk(texts) {
    return (await this.translate(texts.join("\n"))).split("\n");
  }

  async translate(text) {
    try {
      const cached = TRANSLATION_BANK.get(text);
      if (cached) {
        return cached.translated;
      }

      const translated = await this.__translate(text);

      if (translated && translated !== text) {
        TRANSLATION_BANK.set(text, translated);
      }

      return translated;
    } catch (err) {
      return text;
    }
  }

  getAdaptiveChunkSize(requestedSize, endPointId) {
    return getAdaptiveTranslationChunkSize(
      this.settings.getEndPointData().isLibreTranslate,
      requestedSize,
      endPointId,
    );
  }

  async translateBulk(texts) {
    if (!texts || !Array.isArray(texts) || texts.length === 0) {
      console.warn("translateBulk: Invalid or empty texts array");
      return [];
    }

    const cleanedTexts = texts.map((text) => (text ? text.trim() : text));
    const epData = this.settings.getEndPointData();
    const requestedChunkSize = this.settings.getBulkTranslateChunkSize();
    const isJpToKr =
      epData.id === "ezTransWeb" || epData.id === "ezTransServer";

    if (isJpToKr) {
      console.log(
        `Using original translation method for JP->KR endpoint: ${epData.id}`,
      );
      return await this.translateBulkOriginal(cleanedTexts);
    }

    const safeChunkSize = this.getAdaptiveChunkSize(
      requestedChunkSize,
      epData.id || "unknown",
    );

    const translatedChunks = [];

    for (let i = 0; i < cleanedTexts.length; i += safeChunkSize) {
      const chunk = cleanedTexts.slice(
        i,
        Math.min(cleanedTexts.length, i + safeChunkSize),
      );

      if (epData.isLibreTranslate) {
        translatedChunks.push(await this.translateBatchedChunk(chunk));
      } else {
        translatedChunks.push(await this.__translateBulk(chunk));
      }
    }

    return [].concat(...translatedChunks);
  }

  async translateBulkOriginal(texts) {
    return await runOriginalBulkTranslation(
      texts,
      this.settings.getBulkTranslateChunkSize(),
      async (chunk) => this.__translateBulk(chunk),
    );
  }

  createBatches(texts, endPointId) {
    return createTranslationBatches(texts, endPointId);
  }

  async translateBatch(batch) {
    return await runTranslationBatch(batch, async (text) =>
      this.translate(text),
    );
  }

  async translateBatchedChunk(chunk) {
    const epData = this.settings.getEndPointData();
    const endPointId = epData.id || this.settings.getEndPointSelection();

    // Use native batch API for LibreTranslate to avoid delimiter issues
    if (epData.isLibreTranslate) {
      return await this.translateBatchLibre(chunk);
    }

    return await runBatchedTranslationChunk(chunk, endPointId, async (batch) =>
      this.translateBatch(batch),
    );
  }

  /**
   * Translate a chunk using LibreTranslate's native batch API (array input/output).
   * This avoids the delimiter hack which doesn't preserve delimiters in translation.
   *
   * @param {string[]} chunk
   * @returns {Promise<string[]>}
   */
  async translateBatchLibre(chunk) {
    const epData = this.settings.getEndPointData();
    const endPointId = epData.id || this.settings.getEndPointSelection();

    // Create batches for rate limiting / parallel processing
    const batches = createTranslationBatches(chunk, endPointId);

    console.log(
      `[Translator] ${batches.length} batches × ${endPointId} (native batch) — ${chunk.length} strings`,
    );

    const allResults = new Array(batches.length);
    const maxParallel = 5; // Conservative for local nodes
    let currentIndex = 0;
    let completedStrings = 0;
    const totalStrings = chunk.length;
    let lastReportedProgress = -1;

    const worker = async () => {
      while (currentIndex < batches.length) {
        const index = currentIndex++;
        const batch = batches[index];

        try {
          const result = await translateWithLibreEndpointBatch(
            epData,
            batch,
            this._rrIndex,
          );
          this._rrIndex = result.rrIndex;
          const translatedBatch = result.translated;
          allResults[index] = translatedBatch;
          completedStrings += batch.length;

          // Cache each translated string
          batch.forEach((original, i) => {
            const translated = translatedBatch[i];
            if (translated && translated !== original) {
              TRANSLATION_BANK.set(original, translated);
            }
          });

          const progress = Math.min(
            Math.round((completedStrings / totalStrings) * 100),
            99,
          );
          if (progress >= lastReportedProgress + 2) {
            lastReportedProgress = progress;
            TRANSLATE_PROGRESS.update(
              true,
              progress,
              t("Translating... ({done}/{total})", {
                done: completedStrings,
                total: totalStrings,
              }),
            );
          }
        } catch (error) {
          console.error(`[LibreTranslate] Batch ${index} failed:`, error);
          allResults[index] = batch; // Return original on failure
        }
      }
    };

    const workers = [];
    for (let i = 0; i < Math.min(maxParallel, batches.length); i++) {
      workers.push(worker());
    }

    await Promise.all(workers);
    return [].concat(...allResults);
  }

  async translateAllGlobals() {
    const targets = this.settings.getTargets();
    const epData = this.settings.getEndPointData();
    const isJpToKr =
      epData.id === "ezTransWeb" || epData.id === "ezTransServer";
    const chunkSize = this.settings.getBulkTranslateChunkSize();
    const useBatch = localStorage.getItem("useBatchTranslation") !== "false";

    const toTranslate = await collectTranslationTargets(
      targets,
      TRANSLATE_PROGRESS,
    );

    const { uncachedSets, finalPool, totalUncached } =
      buildUncachedTranslationPool(toTranslate, TRANSLATION_BANK);

    if (totalUncached === 0) {
      TRANSLATE_PROGRESS.update(false, 100, t("All Cached"));
      Alert.success(t("All text already translated! Applying to game..."));
      window.dispatchEvent(new CustomEvent("cheat-translate-finish"));
      setTimeout(() => TRANSLATE_PROGRESS.update(false, 0, ""), 2000);
      return;
    }

    console.log(
      `[Translator] Total unique strings to translate: ${totalUncached}`,
    );
    uncachedSets.forEach((list, type) => {
      console.log(`  ${type}: ${list.length} strings`);
    });

    TRANSLATE_PROGRESS.update(
      true,
      0,
      t("Translating Pool ({done}/{total})", {
        done: 0,
        total: totalUncached,
      }),
    );
    TRANSLATION_METRICS.reset();
    TRANSLATION_METRICS.totalStrings = totalUncached;

    try {
      if (epData.isLibreTranslate) {
        await this.translateBulk(finalPool);
      } else {
        await translateUncachedSets(
          uncachedSets,
          totalUncached,
          chunkSize,
          isJpToKr,
          useBatch,
          async (text) => this.translate(text),
          async (chunk) => this.translateBulk(chunk),
        );
      }
    } catch (err) {
      console.error("[Translator] Global translation failed", err);
    }

    TRANSLATION_METRICS.printReport();
    TRANSLATION_BANK.flushCache();

    TRANSLATE_PROGRESS.update(false, 100, t("Complete - Applying to game..."));
    Alert.success(
      t("Translation Complete! Translated {count} unique strings.", {
        count: totalUncached,
      }),
    );
    window.dispatchEvent(new CustomEvent("cheat-translate-finish"));
    setTimeout(() => TRANSLATE_PROGRESS.update(false, 0, ""), 3000);
  }
}

export const TRANSLATOR = new Translator(TRANSLATE_SETTINGS);

setTimeout(() => {
  TRANSLATION_BANK.clearOldEntries();
}, 1000);
