import {
  cloneHealthSettingItems,
  HEALTH_SETTING_TABLE_HEADERS,
} from "../js/panels/health/HealthSettingTabState.js";
import GameAsset from "../components/GameAsset.js";

export default {
  name: "HealthSettingTab",
  components: { GameAsset },

  template: `
<div>
    <v-data-table
        v-if="tableHeaders"
        dense
        hide-default-footer
        :headers="tableHeaders"
        :items="editingItems">
        <template
            v-slot:item.name="{ item }">
            <game-asset v-if="item.actorId || item.enemyId" :kind="item.actorId ? 'actor' : 'enemy'" :record-id="item.actorId || item.enemyId" :label="item.name" :size="32"/><span class="caption">{{item.name}}</span>
        </template>
        <template
            v-slot:item.hp="{ item }">
            <v-text-field
                class="d-inline-flex x-small-field caption cheat-field-w50"
                hide-details
                solo
                v-model="item.hp.hp"
                :label="$cheatT('Curr Hp')"
                dense
                @keydown.self.stop
                @change="onDataChange"
                @focus="$event.target.select()">
            </v-text-field>
            <span class="caption">/ {{item.hp.mhp}}</span>
        </template>
        <template
            v-slot:item.mp="{ item }">
            <v-text-field
                class="d-inline-flex x-small-field caption cheat-field-w50"
                hide-details
                solo
                v-model="item.mp.mp"
                :label="$cheatT('Curr Mp')"
                dense
                @keydown.self.stop
                @change="onDataChange"
                @focus="$event.target.select()">
            </v-text-field>
            <span class="caption">/ {{item.mp.mmp}}</span>
        </template>
    </v-data-table>
</div>
    `,

  data() {
    return {
      editingItems: [],
    };
  },
  computed: {
    tableHeaders() {
      return HEALTH_SETTING_TABLE_HEADERS.map((header) => ({
        ...header,
        text: this.$cheatT(header.text),
      }));
    },
  },

  props: {
    items: {
      type: Array,
      default: [],
    },
  },

  watch: {
    items: {
      immediate: true,
      handler() {
        // Dereference objects to prevent Vue from deeply injecting __ob__ into RPG Maker database/game objects.
        this.editingItems = cloneHealthSettingItems(this.items);
      },
    },
  },

  methods: {
    onDataChange() {
      this.$emit("change", this.editingItems);
    },
  },
};
