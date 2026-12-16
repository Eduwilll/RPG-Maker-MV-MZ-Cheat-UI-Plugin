// @ts-check

/**
 * Small, dependency-free i18n runtime for the cheat UI.
 *
 * English source strings are the dictionary keys. A missing translation falls
 * back to the English key, so adding a locale never blocks the UI.
 *
 * The current locale is mirrored into a `Vue.observable` object by
 * `bindReactiveState`. Templates call `$cheatT(...)`, which reads that object
 * during render, so changing the language re-renders every mounted component.
 */

import { KEY_VALUE_STORAGE } from "../storage/KeyValueStorage.js";
import ptBR from "./locales/pt-BR.js";
import es from "./locales/es.js";
import fr from "./locales/fr.js";
import de from "./locales/de.js";
import ru from "./locales/ru.js";
import pl from "./locales/pl.js";
import tr from "./locales/tr.js";
import zhCN from "./locales/zh-CN.js";
import ja from "./locales/ja.js";
import ko from "./locales/ko.js";

export const DEFAULT_LOCALE = "en";
export const UI_LOCALE_SETTING = "ui.locale";

/** @type {ReadonlyArray<{ id: string, label: string, shortLabel: string }>} */
export const SUPPORTED_LOCALES = Object.freeze([
  { id: "en", label: "English", shortLabel: "EN" },
  { id: "pt-BR", label: "Português (Brasil)", shortLabel: "PT" },
  { id: "es", label: "Español", shortLabel: "ES" },
  { id: "fr", label: "Français", shortLabel: "FR" },
  { id: "de", label: "Deutsch", shortLabel: "DE" },
  { id: "ru", label: "Русский", shortLabel: "RU" },
  { id: "pl", label: "Polski", shortLabel: "PL" },
  { id: "tr", label: "Türkçe", shortLabel: "TR" },
  { id: "zh-CN", label: "简体中文", shortLabel: "ZH" },
  { id: "ja", label: "日本語", shortLabel: "JA" },
  { id: "ko", label: "한국어", shortLabel: "KO" },
]);

/** @type {Record<string, Record<string, string>>} */
const CATALOGS = Object.freeze({
  "pt-BR": ptBR,
  es,
  fr,
  de,
  ru,
  pl,
  tr,
  "zh-CN": zhCN,
  ja,
  ko,
});

/** @type {{ locale: string } | null} */
let reactiveState = null;
let currentLocale = DEFAULT_LOCALE;
let boundWindow = null;
let boundGameWindow = null;

/**
 * Resolve the game window without pulling the full feature runtime in here.
 *
 * @returns {any}
 */
function getHostWindow() {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const host = /** @type {any} */ (window);
    return (
      host.__cheatOpener ||
      (host.opener && host.opener.__cheatFeatures ? host.opener : window)
    );
  } catch (error) {
    return window;
  }
}

/**
 * Map a BCP 47 tag or a loose language name to a supported locale.
 *
 * @param {unknown} value
 * @returns {string | null}
 */
export function normalizeLocale(value) {
  if (value === null || value === undefined) {
    return null;
  }

  const tag = String(value).trim().replace(/_/g, "-").toLowerCase();
  if (!tag) {
    return null;
  }

  if (tag === "pt" || tag.startsWith("pt-")) {
    return "pt-BR";
  }
  if (tag === "es" || tag.startsWith("es-")) {
    return "es";
  }
  if (tag === "fr" || tag.startsWith("fr-")) {
    return "fr";
  }
  if (tag === "de" || tag.startsWith("de-")) {
    return "de";
  }
  if (tag === "ru" || tag.startsWith("ru-")) {
    return "ru";
  }
  if (tag === "pl" || tag.startsWith("pl-")) {
    return "pl";
  }
  if (tag === "tr" || tag.startsWith("tr-")) {
    return "tr";
  }
  if (tag === "en" || tag.startsWith("en-")) {
    return "en";
  }
  if (
    tag === "zh" ||
    tag === "zh-cn" ||
    tag === "zh-hans" ||
    tag.startsWith("zh-hans-")
  ) {
    return "zh-CN";
  }
  if (tag === "ja" || tag.startsWith("ja-")) {
    return "ja";
  }
  if (tag === "ko" || tag.startsWith("ko-")) {
    return "ko";
  }

  return null;
}

/**
 * Pick the first supported language exposed by the host.
 *
 * @returns {string}
 */
export function detectLocale() {
  try {
    if (typeof window !== "undefined" && typeof navigator !== "undefined") {
      const candidates = Array.isArray(navigator.languages)
        ? navigator.languages
        : [navigator.language];
      for (let i = 0; i < candidates.length; i += 1) {
        const match = normalizeLocale(candidates[i]);
        if (match) {
          return match;
        }
      }
    }
  } catch (error) {
    // Fall through to the default.
  }

  return DEFAULT_LOCALE;
}

/**
 * Read the active locale. When bound to Vue this property is reactive.
 *
 * @returns {string}
 */
export function getLocale() {
  return reactiveState ? reactiveState.locale : currentLocale;
}

/**
 * Make locale changes observable to Vue render functions.
 *
 * @param {any} Vue Vue constructor from the host page.
 * @returns {{ locale: string }}
 */
export function bindReactiveState(Vue) {
  if (!reactiveState) {
    reactiveState = Vue.observable({ locale: currentLocale });
  }
  return reactiveState;
}

/**
 * Load the persisted locale, or detect and persist one on first run.
 *
 * @returns {string}
 */
export function initLocale() {
  let saved = null;
  try {
    saved = KEY_VALUE_STORAGE.getItem(UI_LOCALE_SETTING);
  } catch (error) {
    saved = null;
  }

  const normalized = normalizeLocale(saved);
  if (normalized) {
    currentLocale = normalized;
  } else {
    currentLocale = detectLocale();
    persistLocale(currentLocale);
  }

  if (reactiveState) {
    reactiveState.locale = currentLocale;
  }

  return currentLocale;
}

/**
 * Change the active locale and optionally persist it.
 *
 * @param {string} locale
 * @param {{ persist?: boolean }} [options]
 * @returns {string}
 */
export function setLocale(locale, options) {
  const next = normalizeLocale(locale) || DEFAULT_LOCALE;

  if (!options || options.persist !== false) {
    persistLocale(next);
  }

  if (next === currentLocale) {
    return next;
  }

  currentLocale = next;

  if (reactiveState) {
    reactiveState.locale = next;
  }

  try {
    if (
      typeof window !== "undefined" &&
      typeof window.dispatchEvent === "function"
    ) {
      window.dispatchEvent(
        new CustomEvent("cheat-ui-locale-change", { detail: { locale: next } }),
      );
    }
    const gameWindow = getHostWindow();
    if (
      gameWindow &&
      gameWindow !== (typeof window !== "undefined" ? window : null) &&
      typeof gameWindow.dispatchEvent === "function"
    ) {
      gameWindow.dispatchEvent(
        new gameWindow.CustomEvent("cheat-ui-locale-change", {
          detail: { locale: next },
        }),
      );
    }
  } catch (error) {
    // CustomEvent is always available in supported runtimes; ignore failures.
  }

  return next;
}

/**
 * Follow locale changes made by the other cheat surface.
 *
 * @param {any} event
 */
function onLocaleChange(event) {
  const detail = event && event.detail;
  if (!detail || !detail.locale) {
    return;
  }
  setLocale(detail.locale, { persist: false });
}

/**
 * Listen on this window and the game window so the overlay and the separate
 * window stay in sync while both are open.
 */
function bindLocaleEvents() {
  if (typeof window === "undefined" || !window.addEventListener) {
    return;
  }
  if (boundWindow !== window) {
    window.addEventListener("cheat-ui-locale-change", onLocaleChange);
    boundWindow = window;
  }
  const gameWindow = getHostWindow();
  if (
    gameWindow &&
    gameWindow !== window &&
    gameWindow.addEventListener &&
    boundGameWindow !== gameWindow
  ) {
    gameWindow.addEventListener("cheat-ui-locale-change", onLocaleChange);
    boundGameWindow = gameWindow;
  }
}

/**
 * @param {string} locale
 */
function persistLocale(locale) {
  try {
    KEY_VALUE_STORAGE.setItem(UI_LOCALE_SETTING, locale);
  } catch (error) {
    // A read-only game folder must not break the UI.
  }
}

/**
 * @param {string} template
 * @param {Record<string, unknown> | undefined} params
 * @returns {string}
 */
function interpolate(template, params) {
  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, function (match, name) {
    return Object.prototype.hasOwnProperty.call(params, name)
      ? String(params[name])
      : match;
  });
}

/**
 * Translate a key for a specific locale.
 *
 * @param {string} key English source string.
 * @param {Record<string, unknown>} [params]
 * @param {string} [locale]
 * @returns {string}
 */
export function translate(key, params, locale) {
  if (typeof key !== "string") {
    return key;
  }

  const lang = locale || getLocale();
  const catalog = CATALOGS[lang];
  const value = catalog && catalog[key];
  return interpolate(typeof value === "string" ? value : key, params);
}

/**
 * Translate using the active locale.
 *
 * @param {string} key English source string.
 * @param {Record<string, unknown>} [params]
 * @returns {string}
 */
export function t(key, params) {
  return translate(key, params);
}

/**
 * Pick a singular/plural English key and translate it.
 *
 * @param {string} singular
 * @param {string} plural
 * @param {number} count
 * @param {Record<string, unknown>} [params]
 * @returns {string}
 */
export function tp(singular, plural, count, params) {
  const key = count === 1 ? singular : plural;
  return translate(key, Object.assign({ count: count }, params || {}));
}

/**
 * Expose the runtime for debugging and non-Vue modules.
 *
 * @param {any} Vue
 */
export function install(Vue) {
  initLocale();
  bindLocaleEvents();

  if (Vue && typeof Vue.observable === "function") {
    bindReactiveState(Vue);
  }

  if (!Vue || !Vue.prototype) {
    return;
  }

  Vue.prototype.$cheatT = function (key, params) {
    // Reading the reactive locale is what subscribes the render function.
    void getLocale();
    return translate(key, params);
  };

  Vue.prototype.$cheatLocale = function () {
    return getLocale();
  };
}
