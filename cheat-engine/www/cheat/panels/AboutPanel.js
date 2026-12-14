import { Alert } from "../js/AlertHelper.js";
import { t } from "../js/i18n/I18n.js";
import {
  buildAboutPanelSummary,
  readAboutPanelState,
} from "../js/panels/about/AboutPanelState.js";

export default {
  name: "AboutPanel",

  template: `
<v-card flat class="cheat-panel about-panel">
    <div class="cheat-panel__head">
        <div>
            <div class="cheat-panel__title">{{ $cheatT('About') }}</div>
            <div class="cheat-panel__meta">{{ $cheatT('Runtime and game diagnostics') }}</div>
        </div>
        <v-btn small text :title="$cheatT('Refresh environment info')" :aria-label="$cheatT('Refresh environment info')" @click="initializeVariables">
            <v-icon left small>mdi-refresh</v-icon>{{ $cheatT('Refresh') }}
        </v-btn>
    </div>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Overview') }}</v-card-subtitle>
    <v-card-text class="pt-0 pb-2">
        <v-chip small outlined color="success" class="mr-2 mb-2">
            <v-icon small left>mdi-information-outline</v-icon>
            {{ $cheatT('Cheat') }} {{ info.cheatVersion }}
        </v-chip>
        <v-chip small outlined color="info" class="mr-2 mb-2">
            <v-icon small left>mdi-controller-classic-outline</v-icon>
            {{ info.engineName }}
        </v-chip>
        <v-chip small outlined color="primary" class="mr-2 mb-2">
            <v-icon small left>mdi-monitor-dashboard</v-icon>
            {{ info.viewMode }}
        </v-chip>
        <v-chip small outlined color="accent" class="mb-2">
            <v-icon small left>mdi-translate</v-icon>
            {{ info.translationEndpointName }}
        </v-chip>
    </v-card-text>

    <v-card-text class="pt-0 pb-2">
        <v-btn small color="primary" @click="copySummary">
            <v-icon small left>mdi-content-copy</v-icon>
            {{ $cheatT('Copy Summary') }}
        </v-btn>
        <v-btn small color="secondary" class="ml-2" @click="copyDiagnostics">
            <v-icon small left>mdi-file-document-outline</v-icon>
            {{ $cheatT('Copy Diagnostics') }}
        </v-btn>
    </v-card-text>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Cheat') }}</v-card-subtitle>
    <v-card-text class="pt-0 pb-2">
        <v-simple-table dense>
            <tbody>
                <tr v-for="row in cheatRows" :key="'cheat-' + row.label">
                    <td class="caption font-weight-bold pr-4 about-panel__cell-label">{{ $cheatT(row.label) }}</td>
                    <td class="caption about-panel__cell-value">{{row.value}}</td>
                </tr>
            </tbody>
        </v-simple-table>
    </v-card-text>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Game') }}</v-card-subtitle>
    <v-card-text class="pt-0 pb-2">
        <v-simple-table dense>
            <tbody>
                <tr v-for="row in gameRows" :key="'game-' + row.label">
                    <td class="caption font-weight-bold pr-4 about-panel__cell-label">{{ $cheatT(row.label) }}</td>
                    <td class="caption about-panel__cell-value">{{row.value}}</td>
                </tr>
            </tbody>
        </v-simple-table>
    </v-card-text>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Runtime') }}</v-card-subtitle>
    <v-card-text class="pt-0 pb-2">
        <v-simple-table dense>
            <tbody>
                <tr v-for="row in runtimeRows" :key="'runtime-' + row.label">
                    <td class="caption font-weight-bold pr-4 about-panel__cell-label">{{ $cheatT(row.label) }}</td>
                    <td class="caption about-panel__cell-value">{{row.value}}</td>
                </tr>
            </tbody>
        </v-simple-table>
    </v-card-text>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Translation') }}</v-card-subtitle>
    <v-card-text class="pt-0 pb-2">
        <v-simple-table dense>
            <tbody>
                <tr v-for="row in translationRows" :key="'translation-' + row.label">
                    <td class="caption font-weight-bold pr-4 about-panel__cell-label">{{ $cheatT(row.label) }}</td>
                    <td class="caption about-panel__cell-value">{{row.value}}</td>
                </tr>
            </tbody>
        </v-simple-table>
    </v-card-text>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Diagnostics') }}</v-card-subtitle>
    <v-card-text class="pt-0 pb-2">
        <v-simple-table dense>
            <tbody>
                <tr v-for="row in diagnosticsRows" :key="'diagnostics-' + row.label">
                    <td class="caption font-weight-bold pr-4 about-panel__cell-label">{{ $cheatT(row.label) }}</td>
                    <td class="caption about-panel__cell-value">{{row.value}}</td>
                </tr>
            </tbody>
        </v-simple-table>
    </v-card-text>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Paths') }}</v-card-subtitle>
    <v-card-text class="pt-0 pb-2">
        <v-simple-table dense>
            <tbody>
                <tr v-for="row in pathRows" :key="'path-' + row.label">
                    <td class="caption font-weight-bold pr-4 about-panel__cell-label">{{ $cheatT(row.label) }}</td>
                    <td class="caption about-panel__cell-value">{{row.value}}</td>
                </tr>
            </tbody>
        </v-simple-table>
    </v-card-text>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Summary') }}</v-card-subtitle>
    <v-card-text class="pt-0">
        <v-textarea
            :value="summaryText"
            readonly
            auto-grow
            solo
            dense
            hide-details>
        </v-textarea>
    </v-card-text>

    <v-card-subtitle class="pb-0 font-weight-bold">{{ $cheatT('Recent Diagnostics') }}</v-card-subtitle>
    <v-card-text class="pt-0">
        <v-textarea
            :value="diagnosticsText"
            readonly
            auto-grow
            solo
            dense
            hide-details>
        </v-textarea>
    </v-card-text>
</v-card>
    `,

  data() {
    return {
      info: readAboutPanelState(),
    };
  },

  created() {
    this.initializeVariables();
  },

  computed: {
    cheatRows() {
      return [
        { label: "Cheat Version", value: this.info.cheatVersion },
        { label: "View Mode", value: this.info.viewMode },
        { label: "Runtime Mode", value: this.info.runtimeMode },
      ];
    },

    gameRows() {
      return [
        { label: "Game Title", value: this.info.gameTitle },
        { label: "Engine", value: this.info.engineName },
        { label: "Current Scene", value: this.info.currentScene },
        { label: "Current Map", value: this.info.currentMapText },
        { label: "Playtest", value: this.info.isPlaytest ? t("Yes") : t("No") },
      ];
    },

    runtimeRows() {
      return [
        { label: "Language", value: this.info.language },
        { label: "NW.js", value: this.info.nwjsVersion },
        { label: "Chromium", value: this.info.chromiumVersion },
        { label: "Node", value: this.info.nodeVersion },
        { label: "Executable", value: this.info.executablePath },
        { label: "Working Directory", value: this.info.workingDirectory },
        { label: "User Agent", value: this.info.userAgent },
      ];
    },

    translationRows() {
      return [
        {
          label: "Translation Enabled",
          value: this.info.translationEnabled ? t("Yes") : t("No"),
        },
        { label: "Endpoint", value: this.info.translationEndpointName },
        {
          label: "Endpoint Id",
          value: this.info.translationEndpointSelection,
        },
        { label: "Chunk Size", value: String(this.info.translationChunkSize) },
        {
          label: "Cache Entries",
          value: String(this.info.translationBankEntries),
        },
        {
          label: "Enabled Targets",
          value: this.info.enabledTranslationTargets.join(", ") || t("None"),
        },
      ];
    },

    diagnosticsRows() {
      return [
        { label: "Session", value: this.info.diagnosticsSessionId },
        {
          label: "Entry Count",
          value: String(this.info.diagnosticsEntryCount),
        },
        { label: "Log Path", value: this.info.diagnosticsLogPath },
        {
          label: "Latest Error",
          value: this.info.latestDiagnosticsError,
        },
      ];
    },

    pathRows() {
      return [
        { label: "Cheat Root", value: this.info.cheatRootDir },
        { label: "Game Root", value: this.info.gameRootDir },
        { label: "Game Data", value: this.info.gameDataDir },
        { label: "Version File", value: this.info.cheatVersionPath },
        { label: "Settings Directory", value: this.info.settingsDir },
        {
          label: "Translate Settings",
          value: this.info.translateSettingsPath,
        },
        { label: "Translation Bank", value: this.info.translationBankPath },
        { label: "Shortcut Settings", value: this.info.shortcutSettingsPath },
      ];
    },

    summaryText() {
      return buildAboutPanelSummary(this.info);
    },

    diagnosticsText() {
      return this.info.recentDiagnosticsText || "No diagnostics recorded yet.";
    },
  },

  methods: {
    initializeVariables() {
      this.info = readAboutPanelState();
    },

    copySummary() {
      this.copyText(this.summaryText, "About summary copied");
    },

    copyDiagnostics() {
      this.copyText(this.diagnosticsText, "Diagnostics copied");
    },

    copyText(text, successMessage) {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        navigator.clipboard
          .writeText(text)
          .then(() => {
            Alert.success(successMessage);
          })
          .catch(() => {
            this.copySummaryLegacy(text, successMessage);
          });
        return;
      }

      this.copySummaryLegacy(text, successMessage);
    },

    copySummaryLegacy(text, successMessage) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "readonly");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();

      try {
        document.execCommand("copy");
        Alert.success(successMessage);
      } catch (error) {
        Alert.error("Failed to copy text");
      }

      document.body.removeChild(textarea);
    },
  },
};
