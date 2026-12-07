// @ts-check

import { normalizeLibreLanguageCode } from "./LibreLanguages.js";

/**
 * @param {string} baseDomain
 * @returns {string}
 */
function trimBaseDomain(baseDomain) {
  return String(baseDomain || "")
    .trim()
    .replace(/\/+$/, "");
}

/**
 * Base URLs for the selected LibreTranslate endpoint. Local clusters rotate
 * through the comma-separated node list; public presets use one API host.
 *
 * @param {Record<string, any>} endPointData
 * @returns {string[]}
 */
export function getLibreBaseDomains(endPointData) {
  const data = endPointData || {};
  const raw = data.isLocal
    ? data.localDomain || "http://localhost:5000"
    : data.apiBase || "https://libretranslate.com";

  return String(raw).split(",").map(trimBaseDomain).filter(Boolean);
}

/**
 * @param {string} baseDomain
 * @returns {string}
 */
export function buildLibreTranslateUrl(baseDomain) {
  return `${trimBaseDomain(baseDomain)}/translate`;
}

/**
 * @param {string} baseDomain
 * @returns {string}
 */
export function buildLibreLanguagesUrl(baseDomain) {
  return `${trimBaseDomain(baseDomain)}/languages`;
}

/**
 * @param {string} sourceLang
 * @param {string} targetLang
 * @param {string|string[]} text
 * @param {string} [apiKey]
 * @returns {Record<string, any>}
 */
export function buildLibreTranslateRequestBody(
  sourceLang,
  targetLang,
  text,
  apiKey,
) {
  /** @type {Record<string, any>} */
  const body = {
    q: Array.isArray(text) ? text : String(text == null ? "" : text),
    source: sourceLang ? normalizeLibreLanguageCode(sourceLang) : "auto",
    target: normalizeLibreLanguageCode(targetLang),
    format: "text",
  };

  if (apiKey) {
    body.api_key = String(apiKey);
  }

  return body;
}
