import { ConfirmDialog } from "../js/ui/DialogHelper.js";
import { TRANSLATE_SETTINGS } from "../js/TranslateHelper.js";
import {
  matchesPanelSearch,
  refreshPanelState,
} from "../js/panels/PanelGameState.js";
import {
  attachTranslateRefresh,
  detachTranslateRefresh,
  getTranslatedPanelText,
} from "../js/panels/PanelTranslation.js";
import { addWatcherTarget } from "../js/panels/watcher/WatcherPanelState.js";
import LockFavoriteControls from "../components/LockFavoriteControls.js";
import { sortWithFavorites } from "../js/panels/locks/LockPanelState.js";
import { deepFreeze } from "../js/ui/StaticData.js";
import { t } from "../js/i18n/I18n.js";

const TABLE_HEADERS = deepFreeze([
  { text: "", value: "controls", sortable: false, width: 76 },
  {
    text: "Name",
    value: "name",
  },
  {
    text: "Value",
    value: "value",
  },
  {
    text: "",
    value: "watch",
    sortable: false,
    width: 36,
  },
]);

export default {
  name: "SwitchSettingPanel",
  components: { LockFavoriteControls },

  template: `
<v-card flat class="ma-0 pa-0">
    <v-data-table
        v-if="tableHeaders"
        dense
        :headers="tableHeaders"
        :items="filteredTableItems"
        :search="search"
        :custom-filter="tableItemFilter"
        :custom-sort="sortRows"
        :items-per-page="10">
        <template v-slot:top>
            <div class="cheat-table-top">
                <v-text-field
                    :label="$cheatT('Search...')"
                    solo
                    v-model="search"
                    dense
                    hide-details
                    @keydown.self.stop
                    @focus="$event.target.select()">
                </v-text-field>
                <v-tooltip bottom>
                    <span>{{ $cheatT('Reload switches and translations') }}</span>
                    <template v-slot:activator="{ on, attrs }">
                        <v-btn
                            small
                            text
                            class="cheat-table-top__action"
                            :aria-label="$cheatT('Reload switches and translations')"
                            v-bind="attrs"
                            v-on="on"
                            @click="manualRefresh">
                            <v-icon small left>mdi-refresh</v-icon>
                            {{ $cheatT('Reload') }}
                        </v-btn>
                    </template>
                </v-tooltip>
            </div>
            <div class="d-flex px-3 pt-3 pb-3">
                <v-checkbox
                    v-model="excludeNameless"
                    dense
                    hide-details
                    :label="$cheatT('Hide Nameless Switches')">
                </v-checkbox>
                <v-spacer></v-spacer>
                <v-tooltip
                    bottom>
                    <span>{{ allSwitchOn ? $cheatT('Turn off all filtered switches') : $cheatT('Turn on all filtered switches') }}</span>
                    <template v-slot:activator="{ on, attrs }">
                        <v-btn
                            color="primary"
                            v-bind="attrs"
                            v-on="on"
                            fab
                            x-small
                            @click="toggleAllSwitches">
                            <v-icon v-text="allSwitchIcon"></v-icon>
                        </v-btn>
                    </template>
                </v-tooltip>
            </div>
        </template>
        <template
            v-slot:item.value="{ item }">
            <v-switch
                v-model="item.value"
                dense
                hide-details
                @click.self.stop
                @change="onItemChange(item)">
            </v-switch>
        </template>
        <template
            v-slot:item.controls="{ item }">
            <lock-favorite-controls :target="{kind:'switch',id:item.id}" :value="item.value" @change="initializeVariables"/>
        </template>
        <template
            v-slot:item.watch="{ item }">
            <v-btn
                x-small
                icon
                :title="$cheatT('Add switch to Watch')"
                @click="addToWatchList(item)">
                <v-icon small>mdi-eye-plus</v-icon>
            </v-btn>
        </template>
    </v-data-table>
</v-card>
    `,

  data() {
    return {
      search: "",
      excludeNameless: false,

      switchNames: [],

      tableItems: [],
    };
  },

  created() {
    this.initializeVariables();
    attachTranslateRefresh(this, () =>
      TRANSLATE_SETTINGS.isSwitchTranslateEnabled(),
    );
  },

  beforeDestroy() {
    detachTranslateRefresh(this);
  },

  computed: {
    tableHeaders() {
      return TABLE_HEADERS.map((header) =>
        Object.assign({}, header, { text: t(header.text) }),
      );
    },
    filteredTableItems() {
      return this.tableItems.filter((item) => {
        if (
          item.id === 0 ||
          (this.excludeNameless && !item.hasName) ||
          !this.tableItemFilter(item.name, this.search, item)
        ) {
          return false;
        }

        return true;
      });
    },

    allSwitchOn() {
      const hasTurnOff = this.filteredTableItems.find(
        (item) => item.value === false,
      );
      return !!!hasTurnOff;
    },

    allSwitchIcon() {
      return this.allSwitchOn ? "mdi-toggle-switch-off" : "mdi-toggle-switch";
    },
  },

  methods: {
    sortRows(items, sortBy, sortDesc) {
      return sortWithFavorites(items, sortBy, sortDesc, (row) => ({
        kind: "switch",
        id: row.id,
      }));
    },
    async initializeVariables() {
      if (
        typeof $dataSystem === "undefined" ||
        !$dataSystem ||
        !$gameSwitches
      ) {
        console.warn("Game data not ready yet, skipping switch initialization");
        return;
      }

      this.switchNames = $dataSystem.switches.slice();

      this.tableItems = this.switchNames.map((switchName, idx) => {
        const hasName = !!(switchName && switchName.trim());
        const name = this.getSwitchDisplayName(switchName, idx, hasName);
        let val = false;
        try {
          val = $gameSwitches.value(idx);
        } catch (e) {
          console.warn(`Could not read switch ${idx}:`, e.message);
        }
        return {
          id: idx,
          name,
          originalName: switchName || "",
          hasName,
          value: val,
        };
      });
    },

    getSwitchDisplayName(name, idx, hasName) {
      const translateEnabled = TRANSLATE_SETTINGS.isSwitchTranslateEnabled();

      return getTranslatedPanelText(
        hasName ? name : t("Switch {id}", { id: idx }),
        translateEnabled,
      );
    },

    async manualRefresh() {
      await refreshPanelState(this, () => {
        this.switchNames = [];
        this.tableItems = [];
      });
    },

    onItemChange(item) {
      // modify value
      $gameSwitches.setValue(item.id, item.value);

      // refresh
      item.value = $gameSwitches.value(item.id);
    },

    addToWatchList(item) {
      addWatcherTarget("switch", item.id);
    },

    tableItemFilter(value, search, item) {
      return matchesPanelSearch(search, [
        item.name,
        item.originalName,
        item.id,
      ]);
    },

    toggleAllSwitches() {
      const self = this;
      ConfirmDialog.show({
        width: 450,
        message:
          (this.allSwitchOn
            ? t("Turn off all filtered switches?")
            : t("Turn on all filtered switches?")) +
          "\n" +
          t("(CAUTION: Potential to give fatal errors to save data)"),
        actions: [
          {
            icon: "mdi-close",
            label: t("Cancel"),
            color: "white",
            action: ConfirmDialog.close,
          },
          {
            icon: this.allSwitchIcon,
            color: "green",
            label: this.allSwitchOn ? t("Turn Off") : t("Turn On"),
            async action() {
              const value = !self.allSwitchOn;
              self.filteredTableItems.forEach((item) => {
                $gameSwitches.setValue(item.id, value);
              });
              self.initializeVariables();
              ConfirmDialog.close();
            },
          },
        ],
      });
    },
  },
};
