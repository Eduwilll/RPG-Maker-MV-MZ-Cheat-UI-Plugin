"""Installer UI localization.

English source strings are the catalog keys. Unknown keys and unsupported
locales fall back to English so a missing translation never hides a control.
"""

import json
import os
from pathlib import Path
import sys

DEFAULT_LOCALE = "en"
SUPPORTED_LOCALES = (
    ("en", "English"),
    ("pt-BR", "Português (Brasil)"),
    ("es", "Español"),
    ("fr", "Français"),
    ("de", "Deutsch"),
    ("ru", "Русский"),
    ("pl", "Polski"),
    ("tr", "Türkçe"),
    ("zh-CN", "简体中文"),
    ("ja", "日本語"),
    ("ko", "한국어"),
)

_current = DEFAULT_LOCALE
_catalogs = {}


def _locale_dir():
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS) / "tools" / "installer" / "locales"
    return Path(__file__).resolve().parent / "locales"


def _read_catalog(locale):
    if locale in _catalogs:
        return _catalogs[locale]
    catalog = {}
    if locale != DEFAULT_LOCALE:
        path = _locale_dir() / f"{locale}.json"
        try:
            with open(path, encoding="utf-8") as stream:
                data = json.load(stream)
            if isinstance(data, dict):
                catalog = {
                    str(key): str(value)
                    for key, value in data.items()
                    if isinstance(value, str)
                }
        except (OSError, ValueError):
            catalog = {}
    _catalogs[locale] = catalog
    return catalog


def normalize_locale(value):
    """Map a platform language tag onto a supported locale, or None."""
    if not value:
        return None
    tag = str(value).replace("_", "-").strip().lower()
    if not tag or tag in {"c", "posix"}:
        return None
    if tag.startswith("pt"):
        return "pt-BR"
    if tag.startswith("es"):
        return "es"
    if tag.startswith("fr"):
        return "fr"
    if tag.startswith("de"):
        return "de"
    if tag.startswith("ru"):
        return "ru"
    if tag.startswith("pl"):
        return "pl"
    if tag.startswith("tr"):
        return "tr"
    if tag.startswith("en"):
        return "en"
    if tag in {"zh", "zh-cn", "zh-hans"} or tag.startswith("zh-hans-"):
        return "zh-CN"
    if tag.startswith("ja"):
        return "ja"
    if tag.startswith("ko"):
        return "ko"
    return None


def detect_locale():
    """Detect the operating-system UI language without touching Tk."""
    for name in ("LANGUAGE", "LC_ALL", "LC_MESSAGES", "LANG"):
        value = os.environ.get(name)
        if not value:
            continue
        for part in str(value).split(":"):
            locale = normalize_locale(part)
            if locale:
                return locale
    if os.name == "nt":
        try:
            import ctypes
            import locale as locale_module

            language_id = ctypes.windll.kernel32.GetUserDefaultUILanguage()
            locale = normalize_locale(
                locale_module.windows_locale.get(language_id)
            )
            if locale:
                return locale
        except (AttributeError, OSError, ValueError):
            pass
    try:
        import locale as locale_module

        tag = locale_module.getlocale()[0]
        if not tag:
            tag = locale_module.getdefaultlocale()[0]
        locale = normalize_locale(tag)
        if locale:
            return locale
    except (AttributeError, OSError, ValueError):
        pass
    return DEFAULT_LOCALE


def _settings_path():
    app_data = os.environ.get("APPDATA")
    if app_data:
        root = Path(app_data) / "RPGMakerCheatUI"
    else:
        root = Path.home() / ".config" / "rpg-maker-cheat-ui"
    return root / "installer.json"


def read_saved_locale():
    try:
        with open(_settings_path(), encoding="utf-8") as stream:
            data = json.load(stream)
        return normalize_locale(data.get("locale"))
    except (OSError, ValueError, AttributeError):
        return None


def write_saved_locale(locale):
    path = _settings_path()
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        with open(path, "w", encoding="utf-8") as stream:
            json.dump({"locale": locale}, stream, ensure_ascii=False, indent=2)
    except OSError:
        pass


def init_locale(locale=None):
    """Pick the startup locale, or force one without changing the saved choice."""
    global _current
    if locale is not None:
        _current = normalize_locale(locale) or DEFAULT_LOCALE
        return _current
    saved = read_saved_locale()
    _current = saved if saved in dict(SUPPORTED_LOCALES) else detect_locale()
    if _current not in dict(SUPPORTED_LOCALES):
        _current = DEFAULT_LOCALE
    return _current


def get_locale():
    return _current


def set_locale(locale):
    global _current
    normalized = normalize_locale(locale) or DEFAULT_LOCALE
    _current = normalized
    write_saved_locale(normalized)
    return normalized


def locale_name(locale=None):
    for code, name in SUPPORTED_LOCALES:
        if code == (locale or _current):
            return name
    return dict(SUPPORTED_LOCALES)[DEFAULT_LOCALE]


def locale_code(name):
    for code, label in SUPPORTED_LOCALES:
        if label == name:
            return code
    return None


def locale_codes():
    return [code for code, _name in SUPPORTED_LOCALES]


def t(key, **params):
    text = _read_catalog(_current).get(key, key)
    for name, value in params.items():
        text = text.replace("{" + name + "}", str(value))
    return text


def tp(singular, plural, count, **params):
    """Pick a plural form; English, Portuguese and Spanish all use count != 1."""
    options = params.copy()
    options["count"] = count
    return t(singular if count == 1 else plural, **options)
