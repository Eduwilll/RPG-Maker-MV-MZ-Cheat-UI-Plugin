import { GeneralCheat } from "../js/cheats/GeneralCheat.js";
import GameAsset from "../components/GameAsset.js";
import PartyRecruitment from "../components/PartyRecruitment.js";
import { requestActorNavigation } from "../js/ui/RecordNavigation.js";
import {
  applyPanelSnapshot,
  coercePanelNumber,
  findPartyActorById,
  runPanelMutation,
} from "../js/panels/PanelGameState.js";
import {
  readStatsSettingPanelState,
  changeName,
} from "../js/panels/stats/StatsSettingPanelState.js";

export default {
  name: "StatsSettingPanel",
  components: { GameAsset, PartyRecruitment },

  template: `
<v-card flat class="ma-0 pa-0">
    <div class="stats-actor-tabs">
        <v-tabs
            v-model="selectedTab"
            class="stats-actor-tabs__strip"
            show-arrows>
            <v-tab
                v-for="(actor, actorIdx) in actors"
                :key="actor.id">
                <div
                    v-if="editingNameActorId !== actor.id"
                    class="d-flex align-center">
                    <game-asset kind="actor" :record-id="actor.id" :label="actor.name" :size="32" class="mr-1"/><span>{{actor.name}}</span>
                    <v-icon
                        x-small
                        class="ml-2"
                        :title="$cheatT('Edit name')"
                        @click.stop.prevent="startNameEdit(actor, actorIdx)">
                        mdi-pencil
                    </v-icon>
                </div>
                <v-text-field
                    v-else
                    ref="nameEditField"
                    v-model="nameEditDraft"
                    class="stats-actor-name-field"
                    solo
                    dense
                    flat
                    hide-details
                    single-line
                    @click.stop
                    @mousedown.stop
                    @keydown.stop
                    @keyup.enter.stop="finishNameEdit(actor)"
                    @keyup.esc.stop="cancelNameEdit"
                    @blur="finishNameEdit(actor)">
                </v-text-field>
            </v-tab>
        </v-tabs>
        <party-recruitment @change="onPartyRecruitmentChange"/>
    </div>
    <v-tabs-items
        v-model="selectedTab">
        <v-tab-item
            v-for="actor in actors"
            :key="actor.id">
            <v-card
                flat
                class="ma-0">
                <v-card-actions
                    class="pa-0 ">
                    <v-btn x-small text @click="manageActor(actor.id)">{{ $cheatT('Party / Skills / Status') }}</v-btn>
                    
                    <v-spacer></v-spacer>
                    <v-tooltip
                        bottom>
                        <span>{{ $cheatT('Reload from game data') }}</span>
                        <template v-slot:activator="{ on, attrs }">
                            <v-btn
                                small
                                fab
                                v-bind="attrs"
                                v-on="on"
                                @click="initializeVariables">
                                <v-icon>mdi-refresh</v-icon>
                            </v-btn>
                        </template>
                    </v-tooltip>
                </v-card-actions>

                <div class="cheat-filter-bar">
                      <v-checkbox
                          v-model="actor.godMode"
                          :label="$cheatT('God Mode')"
                          @change="onGodModeChange(actor)">
                      </v-checkbox>
                    </div>    
                    
                <v-card-subtitle class="pa-0">{{ $cheatT('Level / EXP') }}</v-card-subtitle>
                <v-row class="mt-0">
                    <v-col>
                        <v-text-field
                            :label="$cheatT('Lv')"
                            v-model="actor.level"
                            type="number"
                            outlined
                            dense
                            hide-details
                            @keydown.self.stop
                            @change="onLevelChange(actor)"
                            @focus="$event.target.select()"></v-text-field>
                    </v-col>
                    <v-col>
                        <v-text-field
                            :label="$cheatT('EXP')"
                            v-model="actor.exp"
                            outlined
                            dense
                            hide-details
                            @keydown.self.stop
                            @change="onExpChange(actor)"
                            @focus="$event.target.select()"></v-text-field>
                    </v-col>
                </v-row>
                
                <v-card-subtitle class="pa-0 mt-4">{{ $cheatT('Stats') }}</v-card-subtitle>
                <v-row class="mt-0">
                    <v-col
                        v-for="(_, paramIdx) in actor.param.length"
                        :key="paramIdx"
                        cols="6"
                        md="6">
                        <v-text-field
                            :label="paramNames[paramIdx]"
                            v-model="actor.param[paramIdx]"
                            type="number"
                            outlined
                            dense
                            hide-details
                            @keydown.self.stop
                            @change="onParamChange(actor, paramIdx)"
                            @focus="$event.target.select()"></v-text-field>
                    </v-col>
                </v-row>
            </v-card>
        </v-tab-item>
    </v-tabs-items>
</v-card>
    `,

  data() {
    return {
      selectedTab: null,
      paramNames: [], // name of stats (Max HP, ATK, ...)
      actors: [],
      editingNameActorId: null,
      nameEditDraft: "",
    };
  },

  created() {
    this.initializeVariables();
  },

  methods: {
    onPartyRecruitmentChange(actorId) {
      this.cancelNameEdit();
      this.initializeVariables();
      // Wait for Vuetify to register the refreshed tabs, including the first one.
      this.$nextTick(() => {
        const index = this.actors.findIndex((actor) => actor.id === actorId);
        if (index >= 0) this.selectedTab = index;
      });
    },
    manageActor(id) {
      requestActorNavigation(id);
    },
    initializeVariables() {
      applyPanelSnapshot(this, readStatsSettingPanelState());
    },

    startNameEdit(actor, actorIdx) {
      this.selectedTab = actorIdx;
      this.editingNameActorId = actor.id;
      this.nameEditDraft = actor.name;
      this.$nextTick(() => {
        const field = this.$refs.nameEditField;
        const input = Array.isArray(field) ? field[0] : field;
        if (input && input.focus) input.focus();
      });
    },

    finishNameEdit(actor) {
      if (this.editingNameActorId !== actor.id) return;

      const nextName = String(this.nameEditDraft || "").trim();
      if (nextName && nextName !== actor.name) {
        actor.name = nextName;
        changeName(actor.id, nextName);
      }

      this.editingNameActorId = null;
      this.nameEditDraft = "";
    },

    cancelNameEdit() {
      this.editingNameActorId = null;
      this.nameEditDraft = "";
    },

    onLevelChange(item) {
      const actor = findPartyActorById(item.id);
      runPanelMutation(this, () => {
        if (actor) {
          actor.changeLevel(
            coercePanelNumber(item.level, {
              fallback: actor.level,
              integer: true,
            }),
            false,
          );
        }
      });
    },

    onExpChange(item) {
      const actor = findPartyActorById(item.id);
      runPanelMutation(this, () => {
        if (actor) {
          actor.changeExp(
            coercePanelNumber(item.exp, {
              fallback: actor.currentExp(),
              integer: true,
            }),
            false,
          );
        }
      });
    },

    onParamChange(item, paramIndex) {
      const actor = findPartyActorById(item.id);
      runPanelMutation(this, () => {
        if (actor) {
          const nextValue = coercePanelNumber(item.param[paramIndex], {
            fallback: actor.param(paramIndex),
            integer: true,
          });
          const diff = nextValue - actor.param(paramIndex);
          actor.addParam(paramIndex, diff);
        }
      });
    },

    onGodModeChange(item) {
      const actor = findPartyActorById(item.id);
      runPanelMutation(this, () => {
        if (actor) GeneralCheat.toggleGodMode(actor);
      });
    },
  },
};
