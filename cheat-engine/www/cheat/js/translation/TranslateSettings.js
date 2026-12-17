// @ts-check

import { KeyValueStorage } from "../storage/KeyValueStorage.js";
import { getGameRootDir } from "../runtime/RuntimeEnv.js";
import { DEFAULT_END_POINTS } from "./TranslationConfig.js";
import { normalizeLibreLanguageCode } from "./LibreLanguages.js";
import {
  createDefaultTranslateCredentials,
  createDefaultTranslateSettings,
  getLibreCacheScope,
  hasLegacyTranslateCredentials,
  migrateTranslateCredentials,
  migrateTranslateSettings,
} from "./TranslateSettingsData.js";

export class TranslateSettings {
  constructor() {
    /** @type {KeyValueStorage} */
    this.kvStorage = new KeyValueStorage(
      `./${getGameRootDir()}/cheat-settings/translate.json`,
    );
    /** @type {any} */
    this.data = null;
    /** @type {{ libreApiKey: string, llmApiKey: string }} */
    this.credentials = createDefaultTranslateCredentials();
    this.__readSettings();
  }

  __readSettings() {
    const json = this.kvStorage.getItem("data");
    const rawSettings = json ? JSON.parse(json) : null;
    const storedCredentials = this.kvStorage.getPrivateItem("credentials");
    const legacyCredentials = hasLegacyTranslateCredentials(rawSettings)
      ? migrateTranslateCredentials(rawSettings)
      : null;

    this.data = rawSettings
      ? migrateTranslateSettings(rawSettings)
      : createDefaultTranslateSettings();
    this.credentials = storedCredentials
      ? migrateTranslateCredentials(JSON.parse(storedCredentials))
      : legacyCredentials || createDefaultTranslateCredentials();

    // Rewrite old settings files so API keys no longer stay in the regular
    // settings payload (which is stored in localStorage in browser runtimes).
    if (legacyCredentials) {
      this.__writeSettings();
      this.__writeCredentials();
    }
  }

  __writeSettings() {
    this.kvStorage.setItem("data", JSON.stringify(this.data));
  }

  __writeCredentials() {
    this.kvStorage.setPrivateItem(
      "credentials",
      JSON.stringify(this.credentials),
    );
  }

  getEndPointData() {
    if (this.getEndPointSelection() === "custom") {
      return this.getCustomEndPointData();
    }

    const epData = DEFAULT_END_POINTS[this.getEndPointSelection()].data;

    if (epData.isLibreTranslate) {
      return {
        ...epData,
        targetLang: this.getLibreTargetLang(),
        apiKey: this.getLibreApiKey(),
      };
    }

    if (epData.isLLM) {
      const llm = this.getLLMConfig();
      return {
        ...epData,
        model: llm.model || epData.model,
        apiUrl: llm.apiUrl || epData.apiUrl,
        apiKey: llm.apiKey || "",
      };
    }

    return epData;
  }

  setEnabled(flag) {
    this.data.enabled = flag;
    this.__writeSettings();
  }

  isEnabled() {
    return this.data.enabled;
  }

  getEndPointSelection() {
    return this.data.endPointSelection;
  }

  setEndPointSelection(endPointId) {
    this.data.endPointSelection = endPointId;
    this.__writeSettings();
  }

  getLibreTargetLang() {
    return normalizeLibreLanguageCode(this.data.libreTargetLang);
  }

  setLibreTargetLang(targetLang) {
    const normalized = normalizeLibreLanguageCode(targetLang);
    this.data.libreTargetLang = normalized;
    this.__writeSettings();
    return normalized;
  }

  getLibreApiKey() {
    return typeof this.credentials.libreApiKey === "string"
      ? this.credentials.libreApiKey
      : "";
  }

  setLibreApiKey(apiKey) {
    const normalized = typeof apiKey === "string" ? apiKey.trim() : "";
    this.credentials.libreApiKey = normalized;
    this.__writeCredentials();
    return normalized;
  }

  getTranslationCacheScope() {
    const epData = this.getEndPointData();

    if (!epData || !epData.isLibreTranslate) {
      return "";
    }

    return getLibreCacheScope(epData.targetLang);
  }

  getCustomEndPointData() {
    return this.data.customEndPointData;
  }

  setCustomEndPointMethod(method) {
    this.data.customEndPointData.method = method;
    this.__writeSettings();
  }

  setCustomEndPointUrlPattern(urlPattern) {
    this.data.customEndPointData.urlPattern = urlPattern;
    this.__writeSettings();
  }

  setCustomEndPointBody(body) {
    this.data.customEndPointData.body = body;
    this.__writeSettings();
  }

  getLLMApiKey() {
    return typeof this.credentials.llmApiKey === "string"
      ? this.credentials.llmApiKey
      : "";
  }

  getLLMConfig() {
    const llmConfig = this.data.llmConfig || {
      model: "",
      apiUrl: "",
      systemPrompt: "",
    };
    return {
      apiKey: this.getLLMApiKey(),
      model: llmConfig.model || "",
      apiUrl: llmConfig.apiUrl || "",
      systemPrompt: llmConfig.systemPrompt || "",
    };
  }

  setLLMConfig(config) {
    const incoming = config && typeof config === "object" ? config : {};
    let credentialsChanged = false;

    if (typeof incoming.apiKey === "string") {
      this.credentials.llmApiKey = incoming.apiKey;
      credentialsChanged = true;
    }

    const llmConfig = { ...this.data.llmConfig };
    for (const key of ["model", "apiUrl", "systemPrompt"]) {
      if (Object.prototype.hasOwnProperty.call(incoming, key)) {
        llmConfig[key] = incoming[key];
      }
    }
    this.data.llmConfig = llmConfig;

    this.__writeSettings();
    if (credentialsChanged) {
      this.__writeCredentials();
    }
  }

  getBulkTranslateChunkSize() {
    return this.data.bulkTranslateChunkSize;
  }

  setBulkTranslateChunkSize(chunkSize) {
    this.data.bulkTranslateChunkSize = chunkSize;
    this.__writeSettings();
  }

  getTargets() {
    return this.data.targets;
  }

  setTargets(targets) {
    this.data.targets = targets;
    this.__writeSettings();
  }

  isItemTranslateEnabled() {
    return this.isEnabled() && this.getTargets().items;
  }

  isWeaponTranslateEnabled() {
    return this.isEnabled() && this.getTargets().weapons;
  }

  isArmorTranslateEnabled() {
    return this.isEnabled() && this.getTargets().armors;
  }

  isSkillTranslateEnabled() {
    return this.isEnabled() && this.getTargets().skills;
  }

  isStateTranslateEnabled() {
    return this.isEnabled() && this.getTargets().states;
  }

  isClassTranslateEnabled() {
    return this.isEnabled() && this.getTargets().classes;
  }

  isEnemyTranslateEnabled() {
    return this.isEnabled() && this.getTargets().enemies;
  }

  isVariableTranslateEnabled() {
    return this.isEnabled() && this.getTargets().variables;
  }

  isSwitchTranslateEnabled() {
    return this.isEnabled() && this.getTargets().switches;
  }

  isMapTranslateEnabled() {
    return this.isEnabled() && this.getTargets().maps;
  }

  isActorTranslateEnabled() {
    return this.isEnabled() && this.getTargets().actors;
  }

  isSystemTranslateEnabled() {
    return this.isEnabled() && this.getTargets().system;
  }

  isDialogueTranslateEnabled() {
    return this.isEnabled() && this.getTargets().dialogues;
  }
}

export const TRANSLATE_SETTINGS = new TranslateSettings();
