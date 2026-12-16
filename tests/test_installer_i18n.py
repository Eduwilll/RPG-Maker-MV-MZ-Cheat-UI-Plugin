"""Installer locale detection, fallback and catalog parity."""

import json
from pathlib import Path
import re
import unittest

from tools.installer import i18n


LOCALE_DIR = Path(__file__).resolve().parents[1] / "tools" / "installer" / "locales"


def placeholders(text):
    return sorted(re.findall(r"\{\w+\}", text))


class LocaleTests(unittest.TestCase):
    def tearDown(self):
        i18n.init_locale("en")

    def test_normalizes_platform_tags_and_rejects_unknown_languages(self):
        self.assertEqual(i18n.normalize_locale("pt_BR"), "pt-BR")
        self.assertEqual(i18n.normalize_locale("pt-PT"), "pt-BR")
        self.assertEqual(i18n.normalize_locale("es-MX"), "es")
        self.assertEqual(i18n.normalize_locale("fr-FR"), "fr")
        self.assertEqual(i18n.normalize_locale("de-DE"), "de")
        self.assertEqual(i18n.normalize_locale("ru-RU"), "ru")
        self.assertEqual(i18n.normalize_locale("pl-PL"), "pl")
        self.assertEqual(i18n.normalize_locale("tr-TR"), "tr")
        self.assertEqual(i18n.normalize_locale("en-US"), "en")
        self.assertEqual(i18n.normalize_locale("zh"), "zh-CN")
        self.assertEqual(i18n.normalize_locale("zh_CN"), "zh-CN")
        self.assertEqual(i18n.normalize_locale("zh-Hans"), "zh-CN")
        self.assertEqual(i18n.normalize_locale("ja-JP"), "ja")
        self.assertEqual(i18n.normalize_locale("ko-KR"), "ko")
        self.assertIsNone(i18n.normalize_locale("zh-TW"))
        self.assertIsNone(i18n.normalize_locale("zh-Hant"))
        self.assertIsNone(i18n.normalize_locale("C"))
        self.assertEqual(i18n.locale_code("Polski"), "pl")
        self.assertEqual(i18n.locale_code("Türkçe"), "tr")
        self.assertIsNone(i18n.locale_code("Klingon"))

    def test_forced_locale_does_not_persist_and_missing_keys_fall_back(self):
        i18n.init_locale("pt-BR")
        self.assertEqual(i18n.get_locale(), "pt-BR")
        self.assertEqual(i18n.t("About"), "Sobre")
        self.assertEqual(i18n.t("unknown installer key"), "unknown installer key")
        self.assertEqual(
            i18n.t("Opened {label} in your browser", label="documentação"),
            "Abrimos documentação no seu navegador",
        )
        i18n.init_locale("en")
        self.assertEqual(i18n.get_locale(), "en")
        self.assertEqual(i18n.t("About"), "About")

    def test_each_supported_locale_loads_its_catalog(self):
        expected = {
            "fr": "À propos",
            "de": "Über",
            "ru": "О программе",
            "pl": "O programie",
            "tr": "Hakkında",
            "zh-CN": "关于",
            "ja": "情報",
            "ko": "정보",
        }
        for locale, about in expected.items():
            i18n.init_locale(locale)
            self.assertEqual(i18n.get_locale(), locale)
            self.assertEqual(i18n.t("About"), about)
            self.assertNotEqual(i18n.t("Save editor"), "Save editor")
        i18n.init_locale("en")

    def test_plural_helper_uses_singular_only_for_one(self):
        i18n.init_locale("en")
        self.assertEqual(
            i18n.tp("{count} save file.", "{count} save files.", 1),
            "1 save file.",
        )
        self.assertEqual(
            i18n.tp("{count} save file.", "{count} save files.", 2),
            "2 save files.",
        )
        i18n.init_locale("ru")
        self.assertEqual(
            i18n.tp(
                "{count} save file. Select it and choose Load.",
                "{count} save files. Select one and choose Load.",
                2,
            ),
            "Сохранений: 2. Выберите нужное и нажмите «Загрузить».",
        )
        i18n.init_locale("pl")
        self.assertEqual(
            i18n.tp(
                "{count} save file. Select it and choose Load.",
                "{count} save files. Select one and choose Load.",
                2,
            ),
            "Zapisów: 2. Wybierz jeden i kliknij Wczytaj.",
        )
        i18n.init_locale("tr")
        self.assertEqual(
            i18n.tp(
                "{count} save file. Select it and choose Load.",
                "{count} save files. Select one and choose Load.",
                2,
            ),
            "Kayıt dosyaları: 2. Birini seçip Yükle'ye basın.",
        )


class CatalogTests(unittest.TestCase):
    def load(self, locale):
        with open(LOCALE_DIR / f"{locale}.json", encoding="utf-8") as stream:
            return json.load(stream)

    def test_catalogs_have_the_same_keys_and_placeholders(self):
        english_keys = set(self.load("pt-BR").keys())
        for locale in ("es", "fr", "de", "ru", "pl", "tr", "zh-CN", "ja", "ko"):
            self.assertEqual(english_keys, set(self.load(locale).keys()))

    def test_catalog_values_keep_their_english_placeholders(self):
        for locale in ("pt-BR", "es", "fr", "de", "ru", "pl", "tr", "zh-CN", "ja", "ko"):
            catalog = self.load(locale)
            for key, value in catalog.items():
                self.assertEqual(
                    placeholders(key),
                    placeholders(value),
                    f"{locale} placeholder mismatch for {key!r}",
                )

    def test_catalogs_do_not_leave_obviously_untranslated_ui_terms(self):
        checks = {
            "pt-BR": {
                "Save editor": "Editor de saves",
                "Save files": "Arquivos de save",
                "Party & actors": "Grupo e atores",
                "Backup error": "Erro de backup",
            },
            "es": {
                "Save editor": "Editor de partidas",
                "Save files": "Archivos de partida",
                "Party & actors": "Grupo y actores",
                "Backup error": "Error de copia de seguridad",
            },
            "fr": {
                "Save editor": "Éditeur de sauvegarde",
                "Save files": "Sauvegardes",
                "Party & actors": "Équipe et acteurs",
                "Backup error": "Erreur de sauvegarde",
            },
            "de": {
                "Save editor": "Spielstand-Editor",
                "Save files": "Spielstanddateien",
                "Party & actors": "Gruppe & Akteure",
                "Backup error": "Backup-Fehler",
            },
            "ru": {
                "Save editor": "Редактор сохранений",
                "Save files": "Сохранения",
                "Party & actors": "Отряд и актёры",
                "Backup error": "Ошибка резервного копирования",
            },
            "pl": {
                "Save editor": "Edytor zapisów",
                "Save files": "Pliki zapisu",
                "Party & actors": "Drużyna i bohaterowie",
                "Backup error": "Błąd kopii zapasowej",
            },
            "tr": {
                "Save editor": "Kayıt Düzenleyici",
                "Save files": "Kayıt dosyaları",
                "Party & actors": "Grup ve karakterler",
                "Backup error": "Yedekleme hatası",
            },
            "zh-CN": {
                "Save editor": "存档编辑器",
                "Save files": "存档文件",
                "Party & actors": "队伍与角色",
                "Backup error": "备份错误",
            },
            "ja": {
                "Save editor": "セーブエディター",
                "Save files": "セーブファイル",
                "Party & actors": "パーティとアクター",
                "Backup error": "バックアップエラー",
            },
            "ko": {
                "Save editor": "세이브 편집기",
                "Save files": "세이브 파일",
                "Party & actors": "파티 및 액터",
                "Backup error": "백업 오류",
            },
        }
        for locale, expected in checks.items():
            catalog = self.load(locale)
            for key, value in expected.items():
                self.assertEqual(catalog[key], value)


if __name__ == "__main__":
    unittest.main()
