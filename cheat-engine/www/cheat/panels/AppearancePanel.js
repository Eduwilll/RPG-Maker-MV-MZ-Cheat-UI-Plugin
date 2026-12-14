import { DEFAULT_WINDOW_SIZE } from "../js/ui/LayoutGeometry.js";
import {
  readNumberSetting,
  writeNumberSetting,
  readBooleanSetting,
  writeBooleanSetting,
} from "../js/ui/CheatUiSettings.js";
import { KEY_VALUE_STORAGE } from "../js/storage/KeyValueStorage.js";
import { getGameWindow } from "../js/runtime/FeatureRuntime.js";
import {
  ACCENT_COLOR_OPTIONS,
  readThemeSelection,
  THEME_DARK_MODE,
  THEME_PRIMARY_COLOR,
  THEME_STYLE,
  readThemeStyle,
} from "../js/ui/CheatTheme.js";
import { deepFreeze } from "../js/ui/StaticData.js";
import { getLocale, setLocale, SUPPORTED_LOCALES, t } from "../js/i18n/I18n.js";

const WINDOW_OPACITY_SETTING = "cheatModal.windowOpacity";
const THEME_DARK_MODE_SETTING = THEME_DARK_MODE;
const THEME_STYLES = deepFreeze([
  { text: "Current", value: "current" },
  { text: "Legacy", value: "legacy" },
]);

export default {
  name: "AppearancePanel",

  template: `
<v-card flat class="cheat-panel">
    <div class="cheat-panel__head">
        <div>
            <div class="cheat-panel__title">{{ $cheatT("Appearance") }}</div>
            <div class="cheat-panel__meta">{{ $cheatT("Window size, opacity and color theme") }}</div>
        </div>
    </div>

    <section class="cheat-section">
        <div class="cheat-section__title">{{ $cheatT("Interface language") }}</div>
        <v-select
            v-model="uiLocale"
            :items="languageOptions"
            item-text="label"
            item-value="id"
            :label="$cheatT('Language')"
            dense
            outlined
            hide-details
            @change="onLocaleChange" />
        <div class="caption mt-2">{{ $cheatT("Choose the language used by the cheat UI. This does not change the game translation output.") }}</div>
    </section>

    <section class="cheat-section">
        <div class="cheat-section__title">{{ $cheatT("Window") }}</div>
        <div class="cheat-grid cheat-grid--two">
            <v-text-field
                v-model="overlayWidth"
                type="number"
                :label="$cheatT('Width (px)')"
                dense
                outlined
                hide-details
                @keydown.stop
                @change="onLayoutChange" />
            <v-text-field
                v-model="overlayHeight"
                type="number"
                :label="$cheatT('Height (px)')"
                dense
                outlined
                hide-details
                @keydown.stop
                @change="onLayoutChange" />
        </div>
        <div class="cheat-inline cheat-inline--top">
            <v-btn small outlined @click="resetOverlaySize">{{ $cheatT("Reset to 880 x 660") }}</v-btn>
            <span class="caption">{{ $cheatT("Size is clamped to the game window.") }}</span>
        </div>
    </section>

    <section class="cheat-section">
        <div class="cheat-slider__head">
            <span class="cheat-slider__label">{{ $cheatT("Window opacity") }}</span>
            <span class="cheat-value">{{ Math.round(windowOpacity * 100) }}%</span>
        </div>
        <v-slider
            data-feature="window-opacity"
            v-model="windowOpacity"
            :min="0.1"
            :max="1"
            :step="0.05"
            color="primary"
            hide-details
            @change="onOpacityChange" />
        <div class="caption">{{ $cheatT("The overlay becomes fully opaque while the pointer is over it.") }}</div>
    </section>

    <section class="cheat-section">
        <div class="cheat-section__title">{{ $cheatT("Accent color") }}</div>
        <div class="cheat-swatches" role="radiogroup" :aria-label="$cheatT('Accent colors')">
            <button
                v-for="option in colorOptions"
                :key="option.value"
                type="button"
                role="radio"
                class="cheat-swatch"
                :class="{ 'is-selected': primaryColor === option.value, 'cheat-swatch--default': option.isDefault }"
                :style="{ backgroundColor: option.value }"
                :aria-label="$cheatT(option.text)"
                :aria-checked="primaryColor === option.value ? 'true' : 'false'"
                :title="$cheatT(option.text)"
                @click="selectColor(option.value)"><span v-if="option.isDefault">{{ $cheatT("Default") }}</span></button>
        </div>
        <div class="caption mt-1">{{ $cheatT("Used for selection, focus rings and primary actions.") }}</div>
    </section>

    <section class="cheat-section">
        <div class="cheat-section__title">{{ $cheatT("Theme") }}</div>

        <div class="cheat-grid cheat-grid--toggles">
            <v-select
            v-model="themeStyle"
            :items="themeStyles"
            :label="$cheatT('Color theme')"
            class="mb-2"
            dense
            outlined
            hide-details
            @change="onStyleChange" />
            <v-btn
                icon
                dense
                outlined
                :title="isDarkMode ? $cheatT('Switch to light mode') : $cheatT('Switch to dark mode')"
                :aria-label="isDarkMode ? $cheatT('Switch to light mode') : $cheatT('Switch to dark mode')"
                @click="toggleTheme">
                <v-icon>{{ isDarkMode ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
            </v-btn>
        </div>
          <v-checkbox
                  v-model="useGameFont"
                  :label="$cheatT('Game font')"
                  class="cheat-checkbox"
                  hide-details
                  dense
                  @change="onLayoutChange" />
        <div class="caption">{{ $cheatT("The game font falls back to a readable system font when unavailable.") }}</div>
    </section>
</v-card>
    `,

  data() {
    const primaryColor = readThemeSelection().primary;
    return {
      useGameFont: readBooleanSetting("cheatModal.gameFont", false),
      overlayWidth: readNumberSetting(
        "cheatModal.width",
        DEFAULT_WINDOW_SIZE.width,
      ),
      overlayHeight: readNumberSetting(
        "cheatModal.height",
        DEFAULT_WINDOW_SIZE.height,
      ),
      windowOpacity: readNumberSetting(WINDOW_OPACITY_SETTING, 0.9),
      isDarkMode: readBooleanSetting(THEME_DARK_MODE_SETTING, true),
      primaryColor: primaryColor,
      colorOptions: ACCENT_COLOR_OPTIONS,
      themeStyle: readThemeStyle(),
      uiLocale: getLocale(),
      languageOptions: SUPPORTED_LOCALES,
    };
  },

  computed: {
    themeStyles() {
      return THEME_STYLES.map((style) => ({
        text: t(style.text),
        value: style.value,
      }));
    },
  },

  mounted() {
    this.applyTheme();
  },

  methods: {
    onLocaleChange(value) {
      setLocale(value);
    },

    onLayoutChange() {
      writeBooleanSetting("cheatModal.gameFont", this.useGameFont);
      writeNumberSetting(
        "cheatModal.width",
        Math.max(
          320,
          Math.min(
            4096,
            Number(this.overlayWidth) || DEFAULT_WINDOW_SIZE.width,
          ),
        ),
      );
      writeNumberSetting(
        "cheatModal.height",
        Math.max(
          240,
          Math.min(
            2160,
            Number(this.overlayHeight) || DEFAULT_WINDOW_SIZE.height,
          ),
        ),
      );
      window.dispatchEvent(new CustomEvent("cheat-layout-change"));
      const game = getGameWindow();
      if (game && game !== window)
        game.dispatchEvent(new game.CustomEvent("cheat-layout-change"));
    },
    resetOverlaySize() {
      this.overlayWidth = DEFAULT_WINDOW_SIZE.width;
      this.overlayHeight = DEFAULT_WINDOW_SIZE.height;
      this.onLayoutChange();
    },
    selectColor(value) {
      this.primaryColor = value;
      this.onColorChange();
    },
    onOpacityChange(val) {
      writeNumberSetting(WINDOW_OPACITY_SETTING, val);
      window.dispatchEvent(
        new CustomEvent("cheat-appearance-change", {
          detail: {
            windowOpacity: val,
          },
        }),
      );
    },
    toggleTheme() {
      this.isDarkMode = !this.isDarkMode;
      this.onThemeChange();
    },
    onThemeChange() {
      writeBooleanSetting(THEME_DARK_MODE_SETTING, this.isDarkMode);
      this.applyTheme();
    },
    onStyleChange() {
      KEY_VALUE_STORAGE.setItem(THEME_STYLE, this.themeStyle);
      this.applyTheme();
    },
    onColorChange() {
      KEY_VALUE_STORAGE.setItem(THEME_PRIMARY_COLOR, this.primaryColor);
      this.applyTheme();
    },
    applyTheme() {
      this.$vuetify.theme.dark = this.isDarkMode;

      // Both themes keep the accent so flipping dark mode never changes color.
      this.$vuetify.theme.themes.dark.primary = this.primaryColor;
      this.$vuetify.theme.themes.light.primary = this.primaryColor;

      window.dispatchEvent(
        new CustomEvent("cheat-theme-change", {
          detail: {
            isDarkMode: this.isDarkMode,
            primaryColor: this.primaryColor,
          },
        }),
      );
      // The overlay listens for profile changes to re-apply its CSS accent.
      window.dispatchEvent(new CustomEvent("cheat-profile-change"));
      const game = getGameWindow();
      if (game && game !== window)
        game.dispatchEvent(new game.CustomEvent("cheat-profile-change"));
    },
  },
};
