// @ts-check

import {
  DEFAULT_LIBRE_TARGET_LANG,
  normalizeLibreLanguagesResponse,
} from "./LibreLanguages.js";
import { TRANSLATION_METRICS } from "./TranslationBank.js";
import {
  buildLibreLanguagesUrl,
  buildLibreTranslateRequestBody,
  buildLibreTranslateUrl,
  getLibreBaseDomains,
} from "./TranslationLibreUrl.js";

/** @type {number | undefined} */
let lastPublicRequestAt = undefined;
/** @type {Set<string>} */
const loggedFailures = new Set();

const PUBLIC_MIN_GAP_MS = 1000;

/**
 * @param {number} ms
 * @returns {Promise<void>}
 */
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @param {any} error
 * @returns {number | undefined}
 */
function getErrorStatus(error) {
  return error && error.response && typeof error.response.status === "number"
    ? error.response.status
    : undefined;
}

/**
 * @param {any} error
 * @returns {string}
 */
function getServerErrorMessage(error) {
  const data = error && error.response && error.response.data;
  if (data && typeof data === "object" && typeof data.error === "string") {
    return data.error.trim();
  }
  return "";
}

/**
 * @param {any} error
 * @returns {string}
 */
function describeError(error) {
  const message =
    error && typeof error.message === "string" && error.message
      ? error.message
      : "request failed";
  const detail = getServerErrorMessage(error);
  return detail ? `${message}: ${detail}` : message;
}

/**
 * @param {string} key
 * @param {string} message
 * @returns {void}
 */
function logFailureOnce(key, message) {
  if (loggedFailures.has(key)) return;
  loggedFailures.add(key);
  console.info(message);
}

/**
 * Translate one text segment through a LibreTranslate endpoint. Local clusters
 * rotate across their node list; the public API is rate-limited and retried
 * with backoff when it returns HTTP 429.
 *
 * @param {Record<string, any>} endPointData
 * @param {string} text
 * @param {number | undefined} rrIndex
 * @returns {Promise<{ translated: string, rrIndex: number }>}
 */
export async function translateWithLibreEndpoint(endPointData, text, rrIndex) {
  const result = await translateWithLibreEndpointBatch(endPointData, [text], rrIndex);
  return { translated: result.translated[0] || text, rrIndex: result.rrIndex };
}

/**
 * Translate multiple text segments through a LibreTranslate endpoint using
 * the native batch API (array input/output). This avoids the delimiter hack
 * which doesn't work reliably with machine translation.
 *
 * @param {Record<string, any>} endPointData
 * @param {string[]} texts
 * @param {number | undefined} rrIndex
 * @returns {Promise<{ translated: string[], rrIndex: number }>}
 */
export async function translateWithLibreEndpointBatch(endPointData, texts, rrIndex) {
  const data = endPointData || {};
  const sourceLang = data.sourceLang || "auto";
  const targetLang = data.targetLang || DEFAULT_LIBRE_TARGET_LANG;
  const apiKey = data.apiKey || "";
  const domains = getLibreBaseDomains(data);
  const isLocal = !!data.isLocal;

  let nextIndex = typeof rrIndex === "number" ? rrIndex : 0;
  const maxAttempts = isLocal ? Math.max(domains.length, 1) : 3;

  if (domains.length === 0) {
    return { translated: texts, rrIndex: nextIndex };
  }

  // Filter empty texts but keep track of positions
  const nonEmptyIndices = [];
  const nonEmptyTexts = [];
  texts.forEach((text, i) => {
    if (text && text.trim()) {
      nonEmptyIndices.push(i);
      nonEmptyTexts.push(text);
    }
  });

  if (nonEmptyTexts.length === 0) {
    return { translated: texts, rrIndex: nextIndex };
  }

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const baseDomain = domains[nextIndex % domains.length];
    nextIndex++;

    if (!isLocal) {
      const now = Date.now();
      if (typeof lastPublicRequestAt === "undefined") {
        lastPublicRequestAt = 0;
      }
      const elapsed = now - lastPublicRequestAt;
      if (elapsed < PUBLIC_MIN_GAP_MS) {
        await wait(PUBLIC_MIN_GAP_MS - elapsed);
      }
      lastPublicRequestAt = Date.now();
    }

    const reqStart = Date.now();

    try {
      const response = await axios.post(
        buildLibreTranslateUrl(baseDomain),
        buildLibreTranslateRequestBody(sourceLang, targetLang, nonEmptyTexts, apiKey),
        {
          timeout: 30000,
          headers: { Accept: "application/json" },
        },
      );

      TRANSLATION_METRICS.recordRequest(baseDomain, Date.now() - reqStart);

      const translatedArray =
        response &&
        response.data &&
        typeof response.data === "object" &&
        Array.isArray(response.data.translatedText)
          ? response.data.translatedText
          : [];

      if (translatedArray.length === nonEmptyTexts.length) {
        // Map results back to original positions
        const results = [...texts];
        nonEmptyIndices.forEach((origIndex, idx) => {
          const translated = translatedArray[idx];
          if (translated && translated !== nonEmptyTexts[idx]) {
            results[origIndex] = translated;
          }
        });
        return { translated: results, rrIndex: nextIndex };
      }

      break;
    } catch (error) {
      const latency = Date.now() - reqStart;
      TRANSLATION_METRICS.recordRequest(baseDomain, latency);

      const status = getErrorStatus(error);
      const message = describeError(error);
      const isTimeout =
        (error && error.code === "ECONNABORTED") ||
        message.toLowerCase().includes("timeout");

      if (status === 429) TRANSLATION_METRICS.recordError("429");
      else if (status === 431 || status === 414) {
        TRANSLATION_METRICS.recordError("431");
      } else if (status === 404) {
        TRANSLATION_METRICS.recordError("404");
      } else if (typeof status === "number" && status >= 500) {
        TRANSLATION_METRICS.recordError("500");
      } else if (isTimeout) {
        TRANSLATION_METRICS.recordError("timeout");
      } else {
        TRANSLATION_METRICS.recordError("other");
      }

      if (status === 429 && attempt < maxAttempts - 1) {
        const backoff = Math.min(5000 * Math.pow(2, attempt), 30000);
        await wait(backoff);
        continue;
      }

      if (isLocal) {
        logFailureOnce(
          `local:${baseDomain}:${status || "error"}`,
          `[LibreTranslate] Local node ${baseDomain} failed (${message}); trying next node.`,
        );
        continue;
      }

      logFailureOnce(
        `public:${status || "error"}`,
        `[LibreTranslate] Public API failed (${message}). Check your API key and rate limit.`,
      );
      break;
    }
  }

  return { translated: texts, rrIndex: nextIndex };
}

/**
 * Read the languages installed on a LibreTranslate server. Local clusters try
 * each node until one responds.
 *
 * @param {Record<string, any>} endPointData
 * @returns {Promise<Array<{ value: string, name: string }>>}
 */
export async function fetchLibreLanguages(endPointData) {
  const data = endPointData || {};
  const domains = getLibreBaseDomains(data);
  const apiKey = data.apiKey || "";
  let lastError = null;

  for (const baseDomain of domains) {
    try {
      /** @type {Record<string, any>} */
      const config = {
        timeout: 10000,
        headers: { Accept: "application/json" },
      };

      if (apiKey) {
        config.params = { api_key: apiKey };
      }

      const response = await axios.get(
        buildLibreLanguagesUrl(baseDomain),
        config,
      );
      const languages = normalizeLibreLanguagesResponse(response.data);

      if (languages.length > 0) {
        return languages;
      }
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("LibreTranslate returned no languages");
}
