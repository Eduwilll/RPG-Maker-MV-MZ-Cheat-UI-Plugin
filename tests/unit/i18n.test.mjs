import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_LOCALE,
  getLocale,
  install as installI18n,
  normalizeLocale,
  setLocale,
  t,
  tp,
  translate,
} from "../../cheat-engine/www/cheat/js/i18n/I18n.js";
import ptBR from "../../cheat-engine/www/cheat/js/i18n/locales/pt-BR.js";
import es from "../../cheat-engine/www/cheat/js/i18n/locales/es.js";
import fr from "../../cheat-engine/www/cheat/js/i18n/locales/fr.js";
import de from "../../cheat-engine/www/cheat/js/i18n/locales/de.js";
import ru from "../../cheat-engine/www/cheat/js/i18n/locales/ru.js";
import pl from "../../cheat-engine/www/cheat/js/i18n/locales/pl.js";
import tr from "../../cheat-engine/www/cheat/js/i18n/locales/tr.js";
import zhCN from "../../cheat-engine/www/cheat/js/i18n/locales/zh-CN.js";
import ja from "../../cheat-engine/www/cheat/js/i18n/locales/ja.js";
import ko from "../../cheat-engine/www/cheat/js/i18n/locales/ko.js";

function placeholders(value) {
  return (String(value).match(/\{\w+\}/g) || []).sort().join(",");
}

test("normalizeLocale maps host tags onto the supported locales", () => {
  assert.equal(normalizeLocale("pt"), "pt-BR");
  assert.equal(normalizeLocale("pt_BR"), "pt-BR");
  assert.equal(normalizeLocale("pt-PT"), "pt-BR");
  assert.equal(normalizeLocale("ES-mx"), "es");
  assert.equal(normalizeLocale("fr-FR"), "fr");
  assert.equal(normalizeLocale("de-DE"), "de");
  assert.equal(normalizeLocale("ru-RU"), "ru");
  assert.equal(normalizeLocale("pl-PL"), "pl");
  assert.equal(normalizeLocale("tr-TR"), "tr");
  assert.equal(normalizeLocale("en-US"), "en");
  assert.equal(normalizeLocale("zh"), "zh-CN");
  assert.equal(normalizeLocale("zh_CN"), "zh-CN");
  assert.equal(normalizeLocale("zh-Hans"), "zh-CN");
  assert.equal(normalizeLocale("zh-Hans-CN"), "zh-CN");
  assert.equal(normalizeLocale("ja-JP"), "ja");
  assert.equal(normalizeLocale("ko-KR"), "ko");
  assert.equal(normalizeLocale("zh-TW"), null);
  assert.equal(normalizeLocale("zh-Hant"), null);
  assert.equal(normalizeLocale(""), null);
  assert.equal(normalizeLocale(null), null);
});

test("translate falls back to the English key and interpolates parameters", () => {
  setLocale("en", { persist: false });
  assert.equal(translate("Cheat engine"), "Cheat engine");
  assert.equal(
    translate("Missing key {name}", { name: "value" }),
    "Missing key value",
  );
  assert.equal(translate("Missing key {name}"), "Missing key {name}");
});

test("setLocale switches catalogs and normalizes unsupported values", () => {
  setLocale("pt-br", { persist: false });
  assert.equal(t("Interface language"), "Idioma da interface");

  setLocale("es-ES", { persist: false });
  assert.equal(t("Interface language"), "Idioma de la interfaz");

  setLocale("zh-cn", { persist: false });
  assert.equal(t("Interface language"), "界面语言");
  assert.equal(t("Party member"), "队员");

  setLocale("ja", { persist: false });
  assert.equal(t("Interface language"), "表示言語");
  assert.equal(t("Party member"), "パーティメンバー");

  setLocale("ko", { persist: false });
  assert.equal(t("Interface language"), "인터페이스 언어");
  assert.equal(t("Party member"), "파티원");

  setLocale("fr", { persist: false });
  assert.equal(t("Interface language"), "Langue de l'interface");
  assert.equal(t("Party member"), "Membre de l'équipe");

  setLocale("de", { persist: false });
  assert.equal(t("Interface language"), "Oberflächensprache");
  assert.equal(t("Party member"), "Gruppenmitglied");

  setLocale("ru", { persist: false });
  assert.equal(t("Interface language"), "Язык интерфейса");
  assert.equal(t("Party member"), "Член отряда");

  setLocale("pl", { persist: false });
  assert.equal(t("Interface language"), "Język interfejsu");
  assert.equal(t("Party member"), "Członek drużyny");

  setLocale("tr", { persist: false });
  assert.equal(t("Interface language"), "Arayüz dili");
  assert.equal(t("Party member"), "Grup üyesi");

  setLocale(DEFAULT_LOCALE, { persist: false });
});

test("tp selects singular or plural keys and keeps the count", () => {
  setLocale("pt-BR", { persist: false });
  assert.equal(
    tp("{count} feature", "{count} features", 1, { count: 1 }),
    "1 recurso",
  );
  assert.equal(
    tp("{count} feature", "{count} features", 3, { count: 3 }),
    "3 recursos",
  );

  setLocale("es", { persist: false });
  assert.equal(
    tp("{count} match", "{count} matches", 2, { count: 2 }),
    "2 coincidencias",
  );

  setLocale("de", { persist: false });
  assert.equal(
    tp("{count} match", "{count} matches", 2, { count: 2 }),
    "2 Übereinstimmungen",
  );

  setLocale("ru", { persist: false });
  assert.equal(
    tp("{count} feature", "{count} features", 1, { count: 1 }),
    "1 функция",
  );
  assert.equal(
    tp("{count} feature", "{count} features", 2, { count: 2 }),
    "Функций: 2",
  );

  setLocale("pl", { persist: false });
  assert.equal(
    tp("{count} feature", "{count} features", 1, { count: 1 }),
    "1 funkcja",
  );
  assert.equal(
    tp("{count} feature", "{count} features", 2, { count: 2 }),
    "Funkcje: 2",
  );

  setLocale("tr", { persist: false });
  assert.equal(
    tp("{count} feature", "{count} features", 1, { count: 1 }),
    "1 özellik",
  );
  assert.equal(
    tp("{count} feature", "{count} features", 2, { count: 2 }),
    "2 özellik",
  );

  setLocale(DEFAULT_LOCALE, { persist: false });
});

test("all catalogs share the same keys and placeholder sets", () => {
  const catalogs = { "pt-BR": ptBR, es, fr, de, ru, pl, tr, "zh-CN": zhCN, ja, ko };
  const englishKeys = Object.keys(ptBR).sort();

  for (const [locale, catalog] of Object.entries(catalogs)) {
    assert.deepEqual(
      Object.keys(catalog).sort(),
      englishKeys,
      `${locale} key set differs`,
    );
  }

  for (const key of englishKeys) {
    for (const [locale, catalog] of Object.entries(catalogs)) {
      assert.equal(
        placeholders(catalog[key]),
        placeholders(key),
        `${locale} placeholder mismatch for ${JSON.stringify(key)}`,
      );
    }
  }
});

test("locale changes reach the game window while the pop-out is open", () => {
  const gameWindow = new EventTarget();
  gameWindow.CustomEvent = CustomEvent;
  const popout = new EventTarget();
  popout.CustomEvent = CustomEvent;
  popout.__cheatOpener = gameWindow;
  const originalWindow = globalThis.window;
  globalThis.window = popout;
  try {
    installI18n({ observable: (state) => state });
    setLocale("en", { persist: false });

    const seen = [];
    gameWindow.addEventListener("cheat-ui-locale-change", (event) => {
      seen.push(event.detail.locale);
    });

    setLocale("pt-BR", { persist: false });
    assert.deepEqual(seen, ["pt-BR"]);
    assert.equal(getLocale(), "pt-BR");
  } finally {
    setLocale(DEFAULT_LOCALE, { persist: false });
    globalThis.window = originalWindow;
  }
});
