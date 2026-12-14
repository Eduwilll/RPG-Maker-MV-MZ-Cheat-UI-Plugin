import { getGameWindow } from "../js/runtime/FeatureRuntime.js";
import { readDatabaseDetails } from "../js/ui/DatabaseDetails.js";
import { t } from "../js/i18n/I18n.js";
import GameAsset from "./GameAsset.js";
import TcgCardTooltip from "./TcgCardTooltip.js";

export default {
  name: "DatabaseTooltip",
  components: { GameAsset, TcgCardTooltip },
  props: { kind: String, recordId: Number, label: String },
  data() {
    return { open: false, details: null };
  },
  computed: {
    isTcgKind() {
      return ["item", "weapon", "armor", "skill", "class"].includes(this.kind);
    },
    kindLabel() {
      const labels = {
        enemy: "Enemy",
        item: "Item",
        weapon: "Weapon",
        armor: "Armor",
        skill: "Skill",
        state: "State",
        troop: "Troop",
        actor: "Actor",
        class: "Class",
      };
      return t(labels[this.kind] || this.kind || "");
    },
  },
  watch: {
    open(value) {
      if (value && !this.isTcgKind) {
        try {
          this.details = readDatabaseDetails(
            getGameWindow(),
            this.kind,
            this.recordId,
          );
        } catch (error) {
          this.details = null;
        }
      }
    },
  },
  template: `<span class="database-tooltip-host">
    <tcg-card-tooltip v-if="isTcgKind" :kind="kind" :record-id="recordId" :label="label"><slot>{{ label }}</slot></tcg-card-tooltip>
    <v-menu v-else v-model="open" open-on-hover :open-delay="200" :close-on-content-click="false" offset-y max-width="360" :z-index="2500">
      <template v-slot:activator="{ on, attrs }"><span tabindex="0" class="database-detail-label" v-bind="attrs" v-on="on" @focus="open = true" @keydown.enter.stop.prevent="open = !open" @keydown.esc.stop.prevent="open = false"><game-asset v-if="kind !== 'class'" :kind="kind" :record-id="recordId" :label="label" :size="kind === 'enemy' ? 32 : 20" :navigate="false"/><slot>{{ label }}</slot></span></template>
      <v-card v-if="details" class="database-tooltip pa-3">
        <div class="subtitle-2">{{ details.title }} <span class="caption cheat-muted">#{{ details.id }} {{ kindLabel }}</span></div>
        <game-asset v-if="kind === 'enemy'" kind="enemy" :record-id="recordId" :label="details.title" :size="128" :navigate="false"/>
        <div v-if="details.description" class="database-tooltip__description caption mt-1">{{ details.description }}</div>
        <div v-for="section in details.sections" :key="section.title" class="mt-2"><strong class="caption">{{ section.title }}</strong><div v-for="(line, i) in section.lines" :key="i" class="caption">{{ line }}</div></div>
      </v-card>
    </v-menu>
  </span>`,
};
