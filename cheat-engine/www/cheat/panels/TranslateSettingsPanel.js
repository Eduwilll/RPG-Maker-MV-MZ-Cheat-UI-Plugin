import {
  TRANSLATE_SETTINGS,
  TRANSLATION_BANK,
  TRANSLATE_PROGRESS,
} from "../js/TranslateHelper.js";
import { TRANSLATOR } from "../js/TranslateHelper.js";
import { isInValueInRange } from "../js/shortcuts/GlobalShortcut.js";
import { Alert } from "../js/AlertHelper.js";
import { IN_GAME_TRANSLATOR } from "../js/translation/in-game/InGameTranslator.js";
import {
  buildChunkSizeWarning,
  buildTranslateEndPointList,
  getLibreLanguageName,
  getRecommendedChunkSizeDescription,
  getSelectedDefaultTranslateEndPoint,
  isCustomTranslateEndPoint,
  isJpToKrTranslateEndPoint,
  isLibreTranslateEndPoint,
  isLlmTranslateEndPoint,
  LIBRE_TARGET_LANGUAGES,
  readTranslateSettingsPanelState,
  readTranslationBankStats,
  TRANSLATE_SETTINGS_REST_API_METHODS,
} from "../js/panels/translation-settings/TranslateSettingsPanelState.js";
import { applyPanelSnapshot } from "../js/panels/PanelGameState.js";
import { fetchLibreLanguages } from "../js/translation/TranslationLibreRequest.js";
import { t } from "../js/i18n/I18n.js";

export default {
  name: "TranslateSettingsPanel",

  template: `
<v-card flat class="ma-0 pa-0 translation-panel">
    <header class="translation-hero">
        <div class="translation-hero__copy">
            <span class="translation-hero__eyebrow">{{ $cheatT('Tools · Translation') }}</span>
            <h2 class="translation-hero__title">{{ $cheatT('In-game translation') }}</h2>
            <p class="translation-hero__text">{{ $cheatT('Pick a provider, choose what to translate, then run one pass. Settings are saved automatically.') }}</p>
        </div>
        <v-switch
            v-model="enabled"
            :label="$cheatT('Enabled')"
            class="translation-hero__switch"
            dense
            hide-details
            @click.self.stop
            @change="onChangeEnabled">
        </v-switch>
    </header>

    <div class="translation-status" :class="translatorStatusClass" role="status">
        <v-icon class="translation-status__icon" aria-hidden="true">{{ translatorStatusIcon }}</v-icon>
        <div class="translation-status__body">
            <strong>{{ translatorStatusTitle }}</strong>
            <span>{{ translatorStatusDetail }}</span>
        </div>
        <v-btn
            small
            text
            class="translation-status__action"
            :loading="isTestingTranslation"
            :disabled="!enabled"
            @click="testTranslationEndpoint">
            <v-icon small left>mdi-flask</v-icon>{{ $cheatT('Test') }}
        </v-btn>
    </div>

    <div class="workspace-segments translation-tabs" role="tablist" :aria-label="$cheatT('Translation sections')">
        <button
            v-for="item in tabs"
            :key="item.value"
            type="button"
            role="tab"
            :class="{ 'is-selected': tab === item.value }"
            :aria-selected="tab === item.value ? 'true' : 'false'"
            @click="tab = item.value">
            {{ $cheatT(item.label) }}
        </button>
    </div>

    <div class="translation-body">
        <section v-show="tab === 'setup'" class="translation-section" :aria-label="$cheatT('Translation setup')">
            <h3 class="record-section-title">{{ $cheatT('Connection') }}</h3>
            <v-select
                v-model="endPointSelection"
                :items="endPointList"
                item-text="name"
                item-value="id"
                :label="$cheatT('Translation provider')"
                dense
                outlined
                hide-details
                :disabled="!enabled"
                @change="onChangeEndPoint">
            </v-select>
            <p class="translation-help">
                <template v-if="selectedDefaultEndPoint">
                    {{ selectedDefaultEndPoint.name }} {{ $cheatT('must be running before translation.') }}
                    <a v-if="selectedDefaultEndPoint.helpUrl" :href="selectedDefaultEndPoint.helpUrl" target="_blank" rel="noopener">{{ $cheatT('Setup guide') }}</a>
                </template>
                <template v-else>
                    {{ $cheatT('Your custom server must be running before translation.') }}
                </template>
            </p>

            <div v-if="isLibreEndPoint" class="translation-config">
                <div class="translation-config__title"><v-icon small aria-hidden="true">mdi-translate</v-icon>{{ $cheatT('Output language') }}</div>
                <v-autocomplete
                    v-model="libreTargetLang"
                    :items="libreTargetLanguages"
                    item-text="name"
                    item-value="value"
                    :label="$cheatT('Translate into')"
                    dense
                    outlined
                    hide-details
                    :menu-props="{ maxHeight: 320 }"
                    :disabled="!enabled"
                    :loading="isLoadingLibreLanguages"
                    @change="onChangeLibreTargetLang">
                    <template v-slot:append-outer>
                        <v-btn icon small :disabled="!enabled || isLoadingLibreLanguages" :title="$cheatT('Refresh installed languages')" @click="loadLibreLanguages">
                            <v-icon small>mdi-refresh</v-icon>
                        </v-btn>
                    </template>
                </v-autocomplete>
                <p class="translation-help">{{ $cheatT('LibreTranslate translates game text into') }} {{ libreTargetLanguageName }}{{ $cheatT('. Local nodes only list languages installed with LT_LOAD_ONLY.') }}</p>
                <p v-if="libreTargetUnavailable" class="translation-warning"><v-icon small aria-hidden="true">mdi-alert</v-icon>{{ libreTargetLanguageName }} {{ $cheatT('is not installed on this server. Pick another language or add it to LT_LOAD_ONLY.') }}</p>
                <v-text-field
                    class="mt-3"
                    v-model="libreApiKey"
                    dense
                    outlined
                    hide-details
                    :label="$cheatT('API key')"
                    type="password"
                    :hint="libreApiKeyHint"
                    persistent-hint
                    :disabled="!enabled"
                    @keydown.self.stop
                    @change="onChangeLibreApiKey">
                </v-text-field>
            </div>

            <div v-if="isCustomEndPoint" class="translation-config">
                <div class="translation-config__title"><v-icon small aria-hidden="true">mdi-cog</v-icon>{{ $cheatT('Custom endpoint') }}</div>
                <v-row dense>
                    <v-col cols="12" md="3">
                        <v-select
                            v-model="customEndPointData.method"
                            dense
                            outlined
                            hide-details
                            :items="restApiMethods"
                            item-value="value"
                            item-text="name"
                            :label="$cheatT('Method')"
                            :disabled="!enabled"
                            @change="onChangeCustomEndPointMethod">
                        </v-select>
                    </v-col>
                    <v-col cols="12" md="9">
                        <v-text-field
                            v-model="customEndPointData.urlPattern"
                            dense
                            outlined
                            hide-details
                            :label="$cheatT('URL pattern')"
                            :disabled="!enabled"
                            @keydown.self.stop
                            @change="onChangeCustomEndPointUrlPattern">
                        </v-text-field>
                    </v-col>
                </v-row>
                <v-textarea
                    class="mt-2"
                    v-model="customEndPointData.body"
                    dense
                    outlined
                    hide-details
                    row-height="1"
                    auto-grow
                    :label="$cheatT('Request body')"
                    :disabled="!enabled"
                    @keydown.self.stop
                    @change="onChangeCustomEndPointBody">
                </v-textarea>
            </div>

            <div v-if="isLLMEndPoint" class="translation-config">
                <div class="translation-config__title"><v-icon small aria-hidden="true">mdi-cog</v-icon>{{ $cheatT('AI model') }}</div>
                <v-text-field
                    v-model="llmConfig.model"
                    dense
                    outlined
                    hide-details
                    :label="$cheatT('Model name')"
                    :hint="$cheatT('For example qwen3:8b, gemma3:12b, gpt-4o-mini, gemini-2.0-flash or deepseek-chat.')"
                    persistent-hint
                    :disabled="!enabled"
                    @keydown.self.stop
                    @change="onChangeLLMConfig">
                </v-text-field>
                <v-text-field
                    v-if="selectedDefaultEndPoint && selectedDefaultEndPoint.data.requiresApiKey || llmConfig.apiKey"
                    class="mt-3"
                    v-model="llmConfig.apiKey"
                    dense
                    outlined
                    hide-details
                    :label="$cheatT('API key')"
                    type="password"
                    :disabled="!enabled"
                    @keydown.self.stop
                    @change="onChangeLLMConfig">
                </v-text-field>
                <v-text-field
                    v-if="endPointSelection === 'llmCustom'"
                    class="mt-3"
                    v-model="llmConfig.apiUrl"
                    dense
                    outlined
                    hide-details
                    :label="$cheatT('API URL')"
                    :hint="$cheatT('OpenAI-compatible endpoint, for example http://localhost:11434/v1/chat/completions.')"
                    persistent-hint
                    :disabled="!enabled"
                    @keydown.self.stop
                    @change="onChangeLLMConfig">
                </v-text-field>
                <p class="translation-help">{{ $cheatT('Recommended: qwen3:8b or gemma3:12b on Ollama, gpt-4o-mini, gemini-2.0-flash or deepseek-chat.') }}</p>
            </div>

            <v-expansion-panels flat class="translation-advanced">
                <v-expansion-panel>
                    <v-expansion-panel-header>
                        <span class="translation-config__title"><v-icon small aria-hidden="true">mdi-tune</v-icon>{{ $cheatT('Performance and batching') }}</span>
                    </v-expansion-panel-header>
                    <v-expansion-panel-content>
                        <v-text-field
                            v-model="bulkTranslateChunkSize"
                            dense
                            outlined
                            hide-details
                            :label="$cheatT('Chunk size')"
                            :disabled="!enabled"
                            @keydown.self.stop
                            @change="onChnageBulkTranslateChunkSize">
                        </v-text-field>
                        <p class="translation-help">
                            {{ $cheatT('Number of strings combined into one request. Higher values use fewer calls but longer requests.') }}
                            <strong v-if="recommendChunkSizeDesc" class="cheat-text-success">{{ recommendChunkSizeDesc }}</strong>
                        </p>
                        <p v-if="chunkSizeWarning.message" :class="chunkSizeWarning.class">{{ chunkSizeWarning.message }}</p>

                        <v-switch
                            v-model="useBatchTranslation"
                            :label="$cheatT('Batch requests')"
                            :disabled="!enabled"
                            dense
                            hide-details
                            class="mt-2"
                            @change="onChangeBatchTranslation">
                        </v-switch>
                        <p class="translation-help">{{ $cheatT('Combines several strings per request, so large databases need far fewer calls.') }}</p>
                        <p v-if="isJpToKrEndpoint" class="translation-warning"><v-icon small aria-hidden="true">mdi-alert</v-icon>{{ $cheatT('JP→KR endpoints keep the original request method.') }}</p>
                    </v-expansion-panel-content>
                </v-expansion-panel>
            </v-expansion-panels>
        </section>

        <section v-show="tab === 'content'" class="translation-section" :aria-label="$cheatT('Translation content')">
            <div class="translation-content-head">
                <div>
                    <h3 class="record-section-title">{{ $cheatT('What to translate') }}</h3>
                    <p class="translation-help">{{ $cheatT('Database records and full game text are translated in the same pass. Everything is selected by default.') }}</p>
                </div>
                <span class="translation-count">{{ selectedTargetCount }} {{ $cheatT('of') }} {{ targetCount }} {{ $cheatT('selected') }}</span>
            </div>

            <div class="translation-target-actions">
                <v-btn x-small outlined :disabled="!enabled" @click="selectAllTargets">{{ $cheatT('Select all') }}</v-btn>
                <v-btn x-small text :disabled="!enabled" @click="selectDatabaseTargets">{{ $cheatT('Database only') }}</v-btn>
                <v-btn x-small text :disabled="!enabled" @click="clearAllTargets">{{ $cheatT('None') }}</v-btn>
            </div>

            <div v-for="group in targetGroups" :key="group.id" class="translation-target-group">
                <div class="translation-target-group__head">
                    <v-icon small aria-hidden="true">{{ group.icon }}</v-icon>
                    <strong>{{ $cheatT(group.title) }}</strong>
                    <span v-if="group.note" class="translation-help">{{ $cheatT(group.note) }}</span>
                </div>
                <div class="translation-targets">
                    <v-checkbox
                        v-for="target in group.targets"
                        :key="target.key"
                        v-model="targets[target.key]"
                        dense
                        hide-details
                        class="translation-target"
                        :disabled="!enabled"
                        @change="onChangeTargetsValue">
                        <template v-slot:label>
                            <span class="translation-target__label"><v-icon small aria-hidden="true">{{ target.icon }}</v-icon>{{ $cheatT(target.label) }}</span>
                        </template>
                    </v-checkbox>
                </div>
            </div>

            <p class="translation-help">{{ $cheatT('Full game text scans every map and common event. The first run can take longer.') }}</p>
        </section>

        <section v-show="tab === 'run'" class="translation-section" :aria-label="$cheatT('Run translation')">
            <div class="translation-run">
                <div class="translation-run__copy">
                    <span class="translation-run__eyebrow">{{ $cheatT('Translation pass') }}</span>
                    <h3>{{ $cheatT('Translate selected content') }}</h3>
                    <p v-if="selectedTargetCount">{{ selectedTargetCount }} {{ $cheatT('content types selected. Cached strings are reused automatically.') }}</p>
                    <p v-else class="translation-warning"><v-icon small aria-hidden="true">mdi-alert</v-icon>{{ $cheatT('Choose at least one content type in Content.') }}</p>
                </div>
                <v-btn
                    color="success"
                    large
                    :disabled="!enabled || isTranslatingGlobals || !selectedTargetCount"
                    :loading="isTranslatingGlobals"
                    @click="startGlobalTranslation">
                    <v-icon left>mdi-play</v-icon>{{ $cheatT('Start translation') }}
                </v-btn>
            </div>

            <div v-if="isTranslatingGlobals" class="translation-progress">
                <v-progress-linear :value="globalTranslationProgress" height="8" rounded color="success"></v-progress-linear>
                <div class="translation-progress__meta"><span>{{ globalTranslationText }}</span><strong>{{ Math.round(globalTranslationProgress) }}%</strong></div>
            </div>

            <div class="translation-cards">
                <div class="translation-card">
                    <div class="translation-card__title"><v-icon small aria-hidden="true">mdi-translate</v-icon>{{ $cheatT('In-game text') }}</div>
                    <div class="translation-chip-row">
                        <v-chip small outlined :color="isDataPatched ? 'success' : 'secondary'">
                            <v-icon small left>{{ isDataPatched ? 'mdi-check-circle' : 'mdi-close-circle' }}</v-icon>
                            {{ $cheatT('Game data:') }} {{ isDataPatched ? $cheatT('Translated') : $cheatT('Original') }}
                        </v-chip>
                        <v-chip small outlined color="info">
                            <v-icon small left>mdi-translate</v-icon>
                            {{ inGamePatchCount }} {{ $cheatT('strings patched') }}
                        </v-chip>
                    </div>
                    <p class="translation-help">{{ $cheatT('Translations apply to menus, dialogue and battles automatically after a run.') }}</p>
                    <div class="translation-actions">
                        <v-btn small color="success" :disabled="!enabled || bankStats.totalEntries === 0" @click="reapplyInGameTranslation">
                            <v-icon small left>mdi-refresh</v-icon>{{ $cheatT('Re-apply') }}
                        </v-btn>
                        <v-btn small color="warning" :disabled="!isDataPatched" @click="revertInGameTranslation">
                            <v-icon small left>mdi-undo</v-icon>{{ $cheatT('Revert') }}
                        </v-btn>
                    </div>
                </div>

                <div class="translation-card">
                    <div class="translation-card__title"><v-icon small aria-hidden="true">mdi-database</v-icon>{{ $cheatT('Translation bank') }}</div>
                    <div class="translation-chip-row">
                        <v-chip small outlined color="success">
                            <v-icon small left>mdi-database</v-icon>
                            {{ bankStats.totalEntries }} {{ $cheatT('cached') }}
                        </v-chip>
                        <v-chip small outlined color="info">
                            <v-icon small left>mdi-timer-sand</v-icon>
                            {{ bankStats.ageText }}
                        </v-chip>
                    </div>
                    <p class="translation-help">{{ $cheatT('Cached strings load instantly and skip API calls.') }}</p>
                    <div class="translation-actions">
                        <v-btn small color="info" :disabled="!enabled" @click="exportTranslationBank">
                            <v-icon small left>mdi-export</v-icon>{{ $cheatT('Export') }}
                        </v-btn>
                        <v-btn small color="warning" :disabled="!enabled" @click="clearTranslationBank">
                            <v-icon small left>mdi-delete</v-icon>{{ $cheatT('Clear') }}
                        </v-btn>
                    </div>
                </div>
            </div>
        </section>
    </div>
</v-card>
  `,

  data() {
    return {
      tab: "setup",
      tabs: [
        { value: "setup", label: "Setup" },
        { value: "content", label: "Content" },
        { value: "run", label: "Run" },
      ],
      targetGroups: [
        {
          id: "database",
          title: "Database",
          icon: "mdi-database",
          note: "Names and descriptions used in menus and battle.",
          targets: [
            { key: "items", label: "Items", icon: "mdi-flask-empty-plus" },
            { key: "weapons", label: "Weapons", icon: "mdi-sword" },
            { key: "armors", label: "Armors", icon: "mdi-shield-plus" },
            { key: "skills", label: "Skills", icon: "mdi-book-open-variant" },
            { key: "states", label: "States", icon: "mdi-alert-circle" },
            { key: "classes", label: "Classes", icon: "mdi-account-group" },
            { key: "enemies", label: "Enemies", icon: "mdi-skull" },
          ],
        },
        {
          id: "world",
          title: "World and systems",
          icon: "mdi-map",
          note: "Labels used by events, menus and map features.",
          targets: [
            { key: "variables", label: "Variables", icon: "mdi-variable" },
            { key: "switches", label: "Switches", icon: "mdi-toggle-switch" },
            { key: "maps", label: "Maps", icon: "mdi-map" },
          ],
        },
        {
          id: "full",
          title: "Full game text",
          icon: "mdi-message-text",
          note: "Can take longer on the first run.",
          targets: [
            {
              key: "actors",
              label: "Actor names and profiles",
              icon: "mdi-account",
            },
            { key: "system", label: "Menu and battle terms", icon: "mdi-cog" },
            {
              key: "dialogues",
              label: "Dialogues, choices and events",
              icon: "mdi-message-text",
            },
          ],
        },
      ],
      translatorStatusChangedTime: 0,
      translatorChecking: false,
      translatorRunning: false,
      enabled: false,
      targets: {},

      endPointSelection: "",

      libreTargetLang: "en",
      libreApiKey: "",
      libreLanguages: [],
      libreLanguagesFromServer: false,
      isLoadingLibreLanguages: false,

      restApiMethods: TRANSLATE_SETTINGS_REST_API_METHODS,

      customEndPointData: {},

      llmConfig: {
        apiKey: "",
        model: "",
        apiUrl: "",
        systemPrompt: "",
      },

      bulkTranslateChunkSize: 500,

      // Translation bank stats
      bankStats: {
        totalEntries: 0,
        ageText: "No data",
      },

      // Chunk size warning
      chunkSizeWarning: {
        message: "",
        class: "",
      },

      // Batch translation setting
      useBatchTranslation: true,

      // Testing state
      isTestingTranslation: false,

      // Global Translation Progress
      isTranslatingGlobals: false,
      globalTranslationProgress: 0,
      globalTranslationText: "",

      // In-Game Translation Status
      isDataPatched: false,
      inGamePatchCount: 0,
    };
  },

  created() {
    this.initializeVariables();

    // Listen to global translation progress
    this._progressTracker = (state) => {
      this.isTranslatingGlobals = state.isTranslating;
      this.globalTranslationProgress = state.progress;
      this.globalTranslationText = state.text;
    };
    TRANSLATE_PROGRESS.subscribe(this._progressTracker);

    // Listen for data patching events
    this._dataPatchListener = (e) => {
      this.isDataPatched = IN_GAME_TRANSLATOR.isDataPatched();
      this.inGamePatchCount = e.detail ? e.detail.patchCount : 0;
    };
    window.addEventListener("cheat-data-patched", this._dataPatchListener);

    this._localeListener = () => {
      this.updateBankStats();
      this.checkChunkSize();
    };
    window.addEventListener("cheat-ui-locale-change", this._localeListener);
  },

  beforeDestroy() {
    if (this._progressTracker) {
      TRANSLATE_PROGRESS.unsubscribe(this._progressTracker);
    }
    if (this._dataPatchListener) {
      window.removeEventListener("cheat-data-patched", this._dataPatchListener);
    }
    if (this._localeListener) {
      window.removeEventListener(
        "cheat-ui-locale-change",
        this._localeListener,
      );
    }
  },

  computed: {
    providerName() {
      return this.selectedDefaultEndPoint
        ? this.selectedDefaultEndPoint.name
        : t("Custom server");
    },

    translatorStatusTitle() {
      if (!this.enabled) return t("Translation disabled");
      if (this.translatorChecking) return t("Checking provider");
      if (this.translatorRunning) return t("Provider ready");
      return t("Provider offline");
    },

    translatorStatusDetail() {
      if (!this.enabled) {
        return t("Turn on translation to choose a provider and start.");
      }
      if (this.translatorChecking) {
        return t("Testing {provider}…", { provider: this.providerName });
      }
      if (this.translatorRunning) {
        return t("{provider} is reachable and ready to translate.", {
          provider: this.providerName,
        });
      }
      return t(
        "Start {provider} before translating, then test the connection.",
        { provider: this.providerName },
      );
    },

    translatorStatusIcon() {
      if (!this.enabled) return "mdi-close-circle";
      if (this.translatorChecking) return "mdi-timer-sand";
      if (this.translatorRunning) return "mdi-check-circle";
      return "mdi-alert-circle";
    },

    translatorStatusClass() {
      if (!this.enabled) return { "is-offline": true };
      if (this.translatorChecking) return { "is-checking": true };
      if (this.translatorRunning) return { "is-ready": true };
      return { "is-offline": true };
    },

    selectedTargetCount() {
      const targets = this.targets || {};
      return Object.keys(targets).filter((key) => targets[key]).length;
    },

    targetCount() {
      return this.targetGroups.reduce(
        (total, group) => total + group.targets.length,
        0,
      );
    },

    endPointList() {
      return buildTranslateEndPointList();
    },

    isCustomEndPoint() {
      return isCustomTranslateEndPoint(this.endPointSelection);
    },

    isLLMEndPoint() {
      return isLlmTranslateEndPoint(this.endPointSelection);
    },

    isLibreEndPoint() {
      return isLibreTranslateEndPoint(this.endPointSelection);
    },

    libreTargetLanguages() {
      const source =
        this.libreLanguages && this.libreLanguages.length > 0
          ? this.libreLanguages
          : LIBRE_TARGET_LANGUAGES;
      const items = source.slice();
      const current = this.libreTargetLang;

      if (current && !items.some((lang) => lang.value === current)) {
        items.push({
          value: current,
          name: getLibreLanguageName(current),
        });
      }

      return items;
    },

    libreTargetLanguageName() {
      return getLibreLanguageName(
        this.libreTargetLang,
        this.libreTargetLanguages,
      );
    },

    libreTargetUnavailable() {
      if (!this.isLibreEndPoint || !this.libreLanguagesFromServer) {
        return false;
      }

      const current = this.libreTargetLang;
      return (
        !!current && !this.libreLanguages.some((lang) => lang.value === current)
      );
    },

    libreApiKeyHint() {
      const ep = this.selectedDefaultEndPoint;
      return ep && ep.data && ep.data.requiresApiKey
        ? t(
            "Required for the public libretranslate.com API. Get a free key at portal.libretranslate.com.",
          )
        : t(
            "Optional. Only needed if you enabled API keys on your local server.",
          );
    },

    selectedDefaultEndPoint() {
      return getSelectedDefaultTranslateEndPoint(this.endPointSelection);
    },

    recommendChunkSizeDesc() {
      return getRecommendedChunkSizeDescription(this.endPointSelection);
    },

    isJpToKrEndpoint() {
      return isJpToKrTranslateEndPoint(this.endPointSelection);
    },
  },

  methods: {
    async initializeVariables() {
      applyPanelSnapshot(this, readTranslateSettingsPanelState());

      if (this.isLibreEndPoint) {
        this.loadLibreLanguages();
      }

      this.checkTranslatorAvailable();
    },

    onChangeEnabled() {
      TRANSLATE_SETTINGS.setEnabled(this.enabled);
    },

    onChangeTargetsValue() {
      TRANSLATE_SETTINGS.setTargets(this.targets);
    },

    setTargetValue(key, value) {
      if (Object.prototype.hasOwnProperty.call(this.targets, key)) {
        this.targets[key] = value;
      }
    },

    selectAllTargets() {
      this.targetGroups.forEach((group) => {
        group.targets.forEach((target) =>
          this.setTargetValue(target.key, true),
        );
      });
      this.onChangeTargetsValue();
    },

    selectDatabaseTargets() {
      this.targetGroups.forEach((group) => {
        const selected = group.id === "database";
        group.targets.forEach((target) =>
          this.setTargetValue(target.key, selected),
        );
      });
      this.onChangeTargetsValue();
    },

    clearAllTargets() {
      this.targetGroups.forEach((group) => {
        group.targets.forEach((target) =>
          this.setTargetValue(target.key, false),
        );
      });
      this.onChangeTargetsValue();
    },

    async checkTranslatorAvailable() {
      const time = Date.now();

      this.translatorChecking = true;
      const currentRunningState = await TRANSLATOR.isAvailable();

      if (this.translatorStatusChangedTime < time) {
        this.translatorStatusChangedTime = time;
        this.translatorChecking = false;
        this.translatorRunning = currentRunningState;
      }
    },

    onChangeEndPoint() {
      TRANSLATE_SETTINGS.setEndPointSelection(this.endPointSelection);

      if (this.isLibreEndPoint) {
        this.loadLibreLanguages();
      }

      this.checkTranslatorAvailable();
    },

    async loadLibreLanguages() {
      if (!this.isLibreEndPoint || this.isLoadingLibreLanguages) {
        return;
      }

      const requestId = (this._libreLanguagesRequestId || 0) + 1;
      this._libreLanguagesRequestId = requestId;
      this.isLoadingLibreLanguages = true;

      try {
        const languages = await fetchLibreLanguages(
          TRANSLATE_SETTINGS.getEndPointData(),
        );

        if (requestId !== this._libreLanguagesRequestId) {
          return;
        }

        if (languages && languages.length > 0) {
          this.libreLanguages = languages;
          this.libreLanguagesFromServer = true;
        }
      } catch (error) {
        if (requestId !== this._libreLanguagesRequestId) {
          return;
        }

        this.libreLanguages = [];
        this.libreLanguagesFromServer = false;
        console.info(
          "[LibreTranslate] Could not load installed languages; using the built-in list.",
          error && error.message ? error.message : error,
        );
      } finally {
        if (requestId === this._libreLanguagesRequestId) {
          this.isLoadingLibreLanguages = false;
        }
      }
    },

    onChangeLibreTargetLang() {
      this.libreTargetLang = TRANSLATE_SETTINGS.setLibreTargetLang(
        this.libreTargetLang,
      );
      this.checkTranslatorAvailable();
    },

    onChangeLibreApiKey() {
      this.libreApiKey = TRANSLATE_SETTINGS.setLibreApiKey(this.libreApiKey);
      this.checkTranslatorAvailable();
    },

    onChangeCustomEndPointMethod() {
      TRANSLATE_SETTINGS.setCustomEndPointMethod(
        this.customEndPointData.method,
      );
      this.checkTranslatorAvailable();
    },

    onChangeCustomEndPointUrlPattern() {
      TRANSLATE_SETTINGS.setCustomEndPointUrlPattern(
        this.customEndPointData.urlPattern,
      );
      this.checkTranslatorAvailable();
    },

    onChangeCustomEndPointBody() {
      TRANSLATE_SETTINGS.setCustomEndPointBody(this.customEndPointData.body);
      this.checkTranslatorAvailable();
    },

    onChangeLLMConfig() {
      TRANSLATE_SETTINGS.setLLMConfig(this.llmConfig);
    },

    checkChunkSize() {
      this.chunkSizeWarning = buildChunkSizeWarning(
        this.bulkTranslateChunkSize,
        this.endPointSelection,
      );
    },

    onChnageBulkTranslateChunkSize() {
      const validateMsg = isInValueInRange(
        this.bulkTranslateChunkSize,
        1,
        2000,
      );

      if (validateMsg) {
        Alert.error(validateMsg);
        this.bulkTranslateChunkSize = 500;
        return;
      }

      this.checkChunkSize();
      TRANSLATE_SETTINGS.setBulkTranslateChunkSize(
        Number(this.bulkTranslateChunkSize),
      );
    },

    onChangeBatchTranslation() {
      // Store batch translation preference
      localStorage.setItem(
        "useBatchTranslation",
        this.useBatchTranslation.toString(),
      );
      console.log(
        `Batch translation ${this.useBatchTranslation ? "enabled" : "disabled"}`,
      );
    },

    updateBankStats() {
      this.bankStats = readTranslationBankStats();
    },

    clearTranslationBank() {
      if (confirm(t("Clear all cached translations? This cannot be undone."))) {
        TRANSLATION_BANK.cache = {};
        TRANSLATION_BANK.saveCache();
        this.updateBankStats();
        Alert.success(t("Translation bank cleared"));
      }
    },

    exportTranslationBank() {
      try {
        const data = TRANSLATION_BANK.export();
        const blob = new Blob([data], { type: "application/json" });
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `translation-bank-${new Date().toISOString().split("T")[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        Alert.success(t("Translation bank exported"));
      } catch (error) {
        Alert.error(t("Failed to export translation bank"));
        console.error("Export error:", error);
      }
    },

    async testTranslationEndpoint() {
      this.isTestingTranslation = true;
      try {
        Alert.success(t("Testing translation... Please wait."));
        const result = await TRANSLATOR.__translate("テスト");
        if (result && result !== "テスト") {
          Alert.success(
            t('Success! Translated "テスト" to "{result}"', { result }),
          );
        } else {
          Alert.error(
            t(
              "Failed: End point returned original text or empty. Check F8 console.",
            ),
          );
        }
      } catch (err) {
        Alert.error(t("Connection error: {message}", { message: err.message }));
        console.error("Test Translation Error:", err);
      } finally {
        this.isTestingTranslation = false;
      }
    },

    async startGlobalTranslation() {
      if (!this.enabled) return;
      this.tab = "run";
      console.log("Starting global pre-translation module");
      await TRANSLATOR.translateAllGlobals();
      this.updateBankStats();
      this.isDataPatched = IN_GAME_TRANSLATOR.isDataPatched();
    },

    reapplyInGameTranslation() {
      IN_GAME_TRANSLATOR.applyTranslationsToGameData();
      this.isDataPatched = IN_GAME_TRANSLATOR.isDataPatched();
      Alert.success(t("In-game translation re-applied!"));
    },

    revertInGameTranslation() {
      IN_GAME_TRANSLATOR.revertGameData();
      this.isDataPatched = false;
      this.inGamePatchCount = 0;
      Alert.success(t("Game text reverted to original!"));
    },
  },
};
