import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { getGameRootDir } from "../../cheat-engine/www/cheat/js/runtime/RuntimeEnv.js";
import { KeyValueStorage } from "../../cheat-engine/www/cheat/js/storage/KeyValueStorage.js";

const require = createRequire(import.meta.url);
const translateSettingsUrl = new URL(
  "../../cheat-engine/www/cheat/js/translation/TranslateSettings.js",
  import.meta.url,
);

function restoreGlobal(t, name, descriptor) {
  if (descriptor) {
    Object.defineProperty(globalThis, name, descriptor);
  } else {
    delete globalThis[name];
  }
}

function browserStorage(t) {
  const values = new Map();
  const writes = [];
  const previousLocalStorage = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage",
  );
  const previousUtils = Object.getOwnPropertyDescriptor(globalThis, "Utils");

  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: {
      getItem(key) {
        return values.has(key) ? values.get(key) : null;
      },
      setItem(key, value) {
        writes.push([key, String(value)]);
        values.set(key, String(value));
      },
      removeItem(key) {
        values.delete(key);
      },
    },
  });
  Object.defineProperty(globalThis, "Utils", {
    configurable: true,
    writable: true,
    value: undefined,
  });
  t.after(() => {
    restoreGlobal(t, "localStorage", previousLocalStorage);
    restoreGlobal(t, "Utils", previousUtils);
  });

  return { values, writes };
}

let importCount = 0;
async function loadFreshTranslateSettings() {
  importCount += 1;
  return import(
    `${translateSettingsUrl.href}?test=${importCount}-${Date.now()}`
  );
}

test("KeyValueStorage keeps private items out of browser localStorage", (t) => {
  const { values, writes } = browserStorage(t);
  const storage = new KeyValueStorage("./cheat-settings/test.json");

  storage.setItem("regular", "visible");
  storage.setPrivateItem("credentials", "browser-only");

  assert.equal(storage.getItem("regular"), "visible");
  assert.equal(storage.getPrivateItem("credentials"), "browser-only");
  assert.equal(storage.getPrivateItem("missing"), undefined);
  assert.equal(
    writes.some(([, value]) => value.includes("browser-only")),
    false,
  );
  const storageKeys = [...values.keys()];
  assert.equal(
    storageKeys.some((key) => key.endsWith(":credentials")),
    false,
  );
  assert.equal(
    storageKeys.some((key) => key.endsWith(":regular")),
    true,
  );

  const reloaded = new KeyValueStorage("./cheat-settings/test.json");
  assert.equal(reloaded.getItem("regular"), "visible");
  assert.equal(reloaded.getPrivateItem("credentials"), undefined);
});

test("TranslateSettings keeps API keys out of browser localStorage", async (t) => {
  const { values, writes } = browserStorage(t);
  const { TranslateSettings, TRANSLATE_SETTINGS: settings } =
    await loadFreshTranslateSettings();
  const libreKey = "libre-browser-key";
  const llmKey = "llm-browser-key";

  assert.equal(settings.setLibreApiKey(`  ${libreKey}  `), libreKey);
  settings.setLLMConfig({
    apiKey: llmKey,
    model: "model-1",
    apiUrl: "http://localhost:1234",
    systemPrompt: "prompt",
  });

  assert.equal(settings.getLibreApiKey(), libreKey);
  assert.deepEqual(settings.getLLMConfig(), {
    apiKey: llmKey,
    model: "model-1",
    apiUrl: "http://localhost:1234",
    systemPrompt: "prompt",
  });
  assert.equal(
    writes.some(
      ([, value]) => value.includes(libreKey) || value.includes(llmKey),
    ),
    false,
  );
  assert.equal(
    [...values.values()].some(
      (value) => value.includes(libreKey) || value.includes(llmKey),
    ),
    false,
  );

  const reloaded = new TranslateSettings();
  assert.equal(reloaded.getLibreApiKey(), "");
  assert.equal(reloaded.getLLMConfig().apiKey, "");
  assert.equal(reloaded.getLLMConfig().model, "model-1");
});

test("TranslateSettings scrubs legacy browser API keys out of localStorage", async (t) => {
  const { values } = browserStorage(t);
  const filePath = `./${getGameRootDir()}/cheat-settings/translate.json`;
  const dataKey = `${filePath}:data`;
  values.set(
    dataKey,
    JSON.stringify({
      enabled: true,
      libreApiKey: "legacy-libre-key",
      llmConfig: {
        apiKey: "legacy-llm-key",
        model: "legacy-model",
      },
    }),
  );

  const { TRANSLATE_SETTINGS: settings } = await loadFreshTranslateSettings();

  assert.equal(settings.getLibreApiKey(), "legacy-libre-key");
  assert.equal(settings.getLLMConfig().apiKey, "legacy-llm-key");
  assert.equal(settings.getLLMConfig().model, "legacy-model");

  const stored = values.get(dataKey);
  assert.equal(stored.includes("legacy-libre-key"), false);
  assert.equal(stored.includes("legacy-llm-key"), false);
  assert.equal(JSON.parse(stored).enabled, true);
});

test("TranslateSettings persists private items in desktop file storage", (t) => {
  const directory = mkdtempSync(path.join(os.tmpdir(), "cheat-settings-"));
  const previousRequire = Object.getOwnPropertyDescriptor(
    globalThis,
    "require",
  );
  const previousUtils = Object.getOwnPropertyDescriptor(globalThis, "Utils");

  Object.defineProperty(globalThis, "require", {
    configurable: true,
    writable: true,
    value: require,
  });
  Object.defineProperty(globalThis, "Utils", {
    configurable: true,
    writable: true,
    value: {
      RPGMAKER_NAME: "MZ",
      isNwjs: () => true,
    },
  });
  t.after(() => {
    restoreGlobal(t, "require", previousRequire);
    restoreGlobal(t, "Utils", previousUtils);
    rmSync(directory, { recursive: true, force: true });
  });

  const filePath = path.join(directory, "translate.json");
  const storage = new KeyValueStorage(filePath);
  storage.setItem("regular", "visible");
  storage.setPrivateItem("credentials", "desktop-key");

  assert.equal(storage.getItem("regular"), "visible");
  assert.equal(storage.getPrivateItem("credentials"), "desktop-key");

  const persisted = JSON.parse(readFileSync(filePath, "utf8"));
  assert.equal(persisted.regular, "visible");
  assert.equal(persisted.credentials, "desktop-key");
});
