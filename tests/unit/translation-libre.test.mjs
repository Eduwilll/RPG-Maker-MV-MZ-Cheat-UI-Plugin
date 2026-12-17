import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_LIBRE_TARGET_LANG,
  getLibreLanguageName,
  migrateLibreTargetLanguage,
  normalizeLibreLanguageCode,
  normalizeLibreLanguagesResponse,
} from "../../cheat-engine/www/cheat/js/translation/LibreLanguages.js";
import { DEFAULT_END_POINTS } from "../../cheat-engine/www/cheat/js/translation/TranslationConfig.js";
import {
  buildLibreLanguagesUrl,
  buildLibreTranslateRequestBody,
  buildLibreTranslateUrl,
  getLibreBaseDomains,
} from "../../cheat-engine/www/cheat/js/translation/TranslationLibreUrl.js";
import {
  createDefaultTranslateCredentials,
  createDefaultTranslateSettings,
  getLibreCacheScope,
  hasLegacyTranslateCredentials,
  migrateTranslateCredentials,
  migrateTranslateSettings,
} from "../../cheat-engine/www/cheat/js/translation/TranslateSettingsData.js";

test("LibreTranslate URLs target /translate and /languages", () => {
  assert.equal(
    buildLibreTranslateUrl("http://localhost:5000/"),
    "http://localhost:5000/translate",
  );
  assert.equal(
    buildLibreLanguagesUrl("https://libretranslate.com"),
    "https://libretranslate.com/languages",
  );
});

test("LibreTranslate base domains support local round-robin lists", () => {
  assert.deepEqual(
    getLibreBaseDomains({
      isLocal: true,
      localDomain: "http://localhost:5000, http://localhost:5001/",
    }),
    ["http://localhost:5000", "http://localhost:5001"],
  );
  assert.deepEqual(
    getLibreBaseDomains({ apiBase: "https://libretranslate.com/" }),
    ["https://libretranslate.com"],
  );
  assert.deepEqual(getLibreBaseDomains({}), ["https://libretranslate.com"]);
});

test("LibreTranslate request bodies include the target and optional API key", () => {
  assert.deepEqual(buildLibreTranslateRequestBody("auto", "es", "hello", ""), {
    q: "hello",
    source: "auto",
    target: "es",
    format: "text",
  });
  assert.deepEqual(
    buildLibreTranslateRequestBody("ja", "zh_HANT", "こんにちは", "secret"),
    {
      q: "こんにちは",
      source: "ja",
      target: "zh-Hant",
      format: "text",
      api_key: "secret",
    },
  );
});

test("every LibreTranslate preset defaults to English output", () => {
  for (const [id, endPoint] of Object.entries(DEFAULT_END_POINTS)) {
    if (endPoint.data.isLibreTranslate) {
      assert.equal(endPoint.data.targetLang, DEFAULT_LIBRE_TARGET_LANG, id);
    }
  }
});

test("public LibreTranslate presets require a key and local presets do not", () => {
  assert.equal(DEFAULT_END_POINTS.libre.data.requiresApiKey, true);
  assert.equal(DEFAULT_END_POINTS.libreJa.data.requiresApiKey, true);
  assert.equal(DEFAULT_END_POINTS.libreLocal.data.requiresApiKey, undefined);
  assert.equal(
    DEFAULT_END_POINTS.libreLocalBalanced.data.localDomain,
    "http://localhost:5000,http://localhost:5001,http://localhost:5002",
  );
});

test("new settings default the LibreTranslate target language to English", () => {
  const settings = createDefaultTranslateSettings();
  assert.equal(settings.endPointSelection, "libre");
  assert.equal(settings.libreTargetLang, "en");
  assert.equal("libreApiKey" in settings, false);
  assert.equal(settings.targets.items, true);
  assert.equal("apiKey" in settings.llmConfig, false);
  const credentials = createDefaultTranslateCredentials();
  assert.equal(credentials.libreApiKey, "");
  assert.equal(credentials.llmApiKey, "");
});

test("legacy API keys migrate to credentials and are stripped from settings", () => {
  const legacy = {
    enabled: true,
    libreApiKey: "libre-key",
    llmConfig: {
      apiKey: "llm-key",
      model: "model-x",
      apiUrl: "http://localhost:1234",
      systemPrompt: "prompt",
    },
  };

  assert.equal(hasLegacyTranslateCredentials(legacy), true);
  assert.deepEqual(migrateTranslateCredentials(legacy), {
    libreApiKey: "libre-key",
    llmApiKey: "llm-key",
  });

  const migrated = migrateTranslateSettings(legacy);
  assert.equal("libreApiKey" in migrated, false);
  assert.equal("apiKey" in migrated.llmConfig, false);
  assert.equal(migrated.llmConfig.model, "model-x");
  assert.equal(hasLegacyTranslateCredentials(migrated), false);
});

test("older Lingva settings migrate to LibreTranslate", () => {
  const migrated = migrateTranslateSettings({
    enabled: true,
    endPointSelection: "lingvaLocalBalanced",
    lingvaTargetLang: "zh_HANT",
    targets: { items: false },
    bulkTranslateChunkSize: 50,
  });

  assert.equal(migrated.enabled, true);
  assert.equal(migrated.endPointSelection, "libreLocalBalanced");
  assert.equal(migrated.libreTargetLang, "zh-Hant");
  assert.equal("libreApiKey" in migrated, false);
  assert.equal(migrated.targets.items, false);
  assert.equal(migrated.targets.dialogues, true);
  assert.equal(migrated.bulkTranslateChunkSize, 50);
  assert.equal("lingvaTargetLang" in migrated, false);
});

test("all Lingva endpoint selections migrate to LibreTranslate", () => {
  const mappings = {
    lingva: "libre",
    lingvaJa: "libreJa",
    lingvaLocal: "libreLocal",
    lingvaLocalAuto: "libreLocalAuto",
    lingvaLocalBalanced: "libreLocalBalanced",
    lingvaLocalBalancedAuto: "libreLocalBalancedAuto",
  };

  for (const [legacy, expected] of Object.entries(mappings)) {
    assert.equal(
      migrateTranslateSettings({ endPointSelection: legacy }).endPointSelection,
      expected,
      legacy,
    );
  }
});

test("LibreTranslate language codes are normalized", () => {
  assert.equal(normalizeLibreLanguageCode(""), "en");
  assert.equal(normalizeLibreLanguageCode("not a code"), "en");
  assert.equal(normalizeLibreLanguageCode("ES"), "es");
  assert.equal(normalizeLibreLanguageCode("zh"), "zh-Hans");
  assert.equal(normalizeLibreLanguageCode("zh_HANT"), "zh-Hant");
  assert.equal(normalizeLibreLanguageCode("iw"), "he");
  assert.equal(normalizeLibreLanguageCode("no"), "nb");
  assert.equal(normalizeLibreLanguageCode("pt_br"), "pt-BR");
  assert.equal(normalizeLibreLanguageCode("xx"), "xx");
  assert.equal(migrateLibreTargetLanguage("jw"), "en");
  assert.equal(migrateLibreTargetLanguage("zh_HANT"), "zh-Hant");
});

test("LibreTranslate language names are readable", () => {
  assert.equal(getLibreLanguageName("es"), "Spanish");
  assert.equal(getLibreLanguageName("zh-Hant"), "Chinese (Traditional)");
  assert.equal(getLibreLanguageName("xx"), "xx");
  assert.equal(getLibreLanguageName("pt-BR"), "Portuguese (Brazil)");
});

test("server language responses are normalized, deduplicated and sorted", () => {
  const languages = normalizeLibreLanguagesResponse([
    { code: "ES", name: "Spanish" },
    { code: "zh-Hant", name: "Chinese (traditional)" },
    { code: "es", name: "Duplicate" },
    { code: "", name: "Invalid" },
    { code: "xx", name: "Custom" },
  ]);

  assert.deepEqual(languages, [
    { value: "zh-Hant", name: "Chinese (Traditional)" },
    { value: "xx", name: "Custom" },
    { value: "es", name: "Spanish" },
  ]);
});

test("cache scopes keep English backward compatible and separate other languages", () => {
  assert.equal(getLibreCacheScope("en"), "");
  assert.equal(getLibreCacheScope("ES"), "es");
  assert.equal(getLibreCacheScope("zh_HANT"), "zh-Hant");
});
