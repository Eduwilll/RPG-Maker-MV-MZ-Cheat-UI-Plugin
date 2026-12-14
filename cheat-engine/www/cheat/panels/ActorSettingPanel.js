import { GeneralCheat } from "../js/cheats/GeneralCheat.js";
import {
  applyPanelSnapshot,
  coercePanelNumber,
  runPanelMutation,
} from "../js/panels/PanelGameState.js";
import {
  readActorPanelState,
  readActorDetail,
  findLiveActorById,
  changeActorName,
  changeActorNickname,
} from "../js/panels/actors/ActorPanelState.js";
import { readActorProfile } from "../js/panels/actors/ActorProfileState.js";
import DatabaseTooltip from "../components/DatabaseTooltip.js";
import LockFavoriteControls from "../components/LockFavoriteControls.js";
import { favoriteSort } from "../js/panels/locks/LockPanelState.js";
import GameAsset from "../components/GameAsset.js";
import VirtualList from "../components/VirtualList.js";
import ActorSkillsEditor from "../components/ActorSkillsEditor.js";
import ActorProfileDialog from "../components/ActorProfileDialog.js";
import { getFeatureRuntime } from "../js/runtime/FeatureRuntime.js";
import { getGameWindow } from "../js/runtime/FeatureRuntime.js";
import { readMapActors } from "../js/panels/map/MapActors.js";
import { requestMapNavigation } from "../js/ui/RecordNavigation.js";

export default {
  name: "ActorSettingPanel",
  inject: { cheatRuntime: { default: null } },
  components: {
    DatabaseTooltip,
    LockFavoriteControls,
    GameAsset,
    VirtualList,
    ActorSkillsEditor,
    ActorProfileDialog,
  },

  template: `
<v-card flat class="ma-0 pa-0">
    <section class="record-workspace">
        <aside class="record-finder" :aria-label="$cheatT('Actor roster')">
            <div class="workspace-rail-heading"><strong>{{ $cheatT('Actors') }}</strong><span>{{ actorRows.length }} / {{ actors.length }}</span><button type="button" class="workspace-icon" :title="$cheatT('Reload actors')" :aria-label="$cheatT('Reload actors')" @click="initializeVariables"><v-icon small>mdi-refresh</v-icon></button></div>
            <v-text-field v-model="actorSearch" :label="$cheatT('Search actors or ID')" dense outlined hide-details clearable prepend-inner-icon="mdi-magnify" @keydown.stop/>
            <div class="workspace-segments mt-2" role="group" :aria-label="$cheatT('Actor filter')"><button type="button" :class="{'is-selected': actorFilter === 'all'}" :aria-pressed="actorFilter === 'all'" @click="actorFilter = 'all'">{{ $cheatT('All') }}</button><button type="button" :class="{'is-selected': actorFilter === 'party'}" :aria-pressed="actorFilter === 'party'" @click="actorFilter = 'party'">{{ $cheatT('Party') }}</button></div>
            <virtual-list v-if="actorRows.length" :items="actorRows" :height="Math.min(350, actorRows.length * 68)" :item-size="68">
              <template v-slot="{item: actor}"><button type="button" class="workspace-choice record-choice" :class="{'is-selected': actor.id === selectedActorId}" :aria-pressed="actor.id === selectedActorId" @click="selectActor(actor.id)">
                <game-asset kind="actor" :record-id="actor.id" :label="actor.name" :size="34" :navigate="false"/>
                <span class="record-choice__body"><strong>{{ actor.name }}</strong><small>#{{ actor.id }} {{ $cheatT('· Lv') }}{{ actor.level }} · {{ actor.className }}</small><small>{{ actor.isLeader ? $cheatT('Controlled') : actor.isInParty ? $cheatT('Party member') : $cheatT('Not in party') }}</small></span>
              </button></template>
            </virtual-list>
            <p v-else class="workspace-empty">{{ actors.length ? $cheatT('No matching actors. Try another name or ID.') : $cheatT('Load a game to see actors.') }}</p>
        </aside>
        <div class="record-inspector" v-if="detail">
            <header class="record-heading"><game-asset kind="actor" :record-id="detail.id" :label="detail.name" :size="52" :navigate="false" aria-hidden="true"/><div class="record-heading__body"><h3>{{ detail.name }}</h3><small>{{ $cheatT('Actor #') }}{{ detail.id }} · {{ selectedInParty ? $cheatT('Party member') : $cheatT('Not in party') }}</small></div></header>
            <div class="record-actions"><v-btn small outlined :title="$cheatT('Open character sheet')" :aria-label="$cheatT('Open character sheet for ') + detail.name" @click="openProfile"><v-icon small left>mdi-file-document-outline</v-icon>{{ $cheatT('Profile') }}</v-btn><v-btn small :color="selectedInParty ? undefined : 'primary'" @click="partyConfirmation = true">{{ selectedInParty ? $cheatT('Remove from Party') : $cheatT('Add to Party') }}</v-btn><v-btn v-if="selectedMapActor" small text @click="showOnMap"><v-icon small left>mdi-map-marker</v-icon>{{ $cheatT('Show on map') }}</v-btn></div>
            <p class="workspace-hint">{{ $cheatT('Changes apply immediately. Save the game to keep them.') }}</p>
            <div class="inspector-views" role="group" :aria-label="$cheatT('Actor sections')"><button v-for="view in actorViews" :key="view.value" type="button" :class="{'is-selected': detailView === view.value}" :aria-pressed="detailView === view.value" @click="detailView = view.value">{{ $cheatT(view.label) }}</button></div>
            <section v-show="detailView === 'overview'" :aria-label="$cheatT('Identity and vitals')">
            <h4 class="record-section-title">{{ $cheatT('Identity & progression') }}</h4>
            <v-row dense class="ma-0">
                <v-col cols="12" md="6">
                    <v-text-field
                        :label="$cheatT('Name')"
                        v-model="detail.name"
                        outlined dense hide-details
                        @keydown.self.stop
                        @change="onNameChange"
                        @focus="$event.target.select()"></v-text-field>
                </v-col>
                <v-col cols="12" md="6">
                    <v-text-field
                        :label="$cheatT('Nickname')"
                        v-model="detail.nickname"
                        outlined dense hide-details
                        @keydown.self.stop
                        @change="onNicknameChange"
                        @focus="$event.target.select()"></v-text-field>
                </v-col>
                <v-col cols="6">
                    <v-text-field
                        :label="$cheatT('Lv')"
                        v-model="detail.level"
                        type="number" outlined dense hide-details
                        @keydown.self.stop
                        @change="onLevelChange"
                        @focus="$event.target.select()"></v-text-field>
                </v-col>
                <v-col cols="6">
                    <v-text-field
                        :label="$cheatT('EXP')"
                        v-model="detail.exp"
                        outlined dense hide-details
                        @keydown.self.stop
                        @change="onExpChange"
                        @focus="$event.target.select()"></v-text-field>
                </v-col>
                <v-col cols="12">
                    <v-select
                        :label="$cheatT('Class')"
                        v-model="detail.classId"
                        :items="classes"
                        item-text="name"
                        item-value="id"
                        outlined dense hide-details
                        @change="onClassChange"></v-select>
                </v-col>
                <v-col cols="12">
                    <v-checkbox
                        v-model="detail.godMode"
                        :label="$cheatT('God Mode')"
                        dense hide-details class="my-0"
                        @change="onGodModeChange"></v-checkbox>
                </v-col>
            </v-row>

            <v-card-subtitle class="pa-1 mt-2">{{ $cheatT('Vitals') }}</v-card-subtitle>
            <v-row dense class="ma-0">
                <v-col cols="4">
                    <v-text-field
                        :label="$cheatT('HP / ') + detail.mhp"
                        v-model="detail.hp"
                        outlined dense hide-details
                        @keydown.self.stop
                        @change="onHpChange"
                        @focus="$event.target.select()"></v-text-field>
                </v-col>
                <v-col cols="4">
                    <v-text-field
                        :label="$cheatT('MP / ') + detail.mmp"
                        v-model="detail.mp"
                        outlined dense hide-details
                        @keydown.self.stop
                        @change="onMpChange"
                        @focus="$event.target.select()"></v-text-field>
                </v-col>
                <v-col cols="4">
                    <v-text-field
                        :label="$cheatT('TP')"
                        v-model="detail.tp"
                        outlined dense hide-details
                        @keydown.self.stop
                        @change="onTpChange"
                        @focus="$event.target.select()"></v-text-field>
                </v-col>
                <v-col cols="12">
                    <v-btn x-small @click="onRecoverAll">{{ $cheatT('Recover All') }}</v-btn>
                </v-col>
            </v-row>

            </section>
            <section v-show="detailView === 'parameters'" :aria-label="$cheatT('Actor parameters')">
            <h4 class="record-section-title">{{ $cheatT('Parameters') }}</h4>
            <p class="workspace-hint">{{ $cheatT("Adjust this actor's values, including equipment and bonuses.") }}</p>
            <v-row dense class="ma-0">
                <v-col
                    v-for="(_, paramIdx) in detail.param.length"
                    :key="paramIdx"
                    cols="6">
                    <v-text-field
                        :label="paramNames[paramIdx] || ($cheatT('Param ') + paramIdx)"
                        v-model="detail.param[paramIdx]"
                        type="number" outlined dense hide-details
                        @keydown.self.stop
                        @change="onParamChange(paramIdx)"
                        @focus="$event.target.select()"></v-text-field>
                </v-col>
            </v-row>

            </section>
            <section v-show="detailView === 'skills'" :aria-label="$cheatT('Actor skills')">
            <actor-skills-editor :actor-id="detail.id" :skills="allSkills" :learned="detail.learnedSkills" @learn="onLearnSkill" @forget="onForgetSkill"/>

            </section>
            <section v-show="detailView === 'status'" :aria-label="$cheatT('Actor status effects')">
            <h4 class="record-section-title"><v-icon small left aria-hidden="true">mdi-alert-circle</v-icon>{{ $cheatT('Active effects ·') }} {{ detail.activeStates.length }}</h4>
            <div class="cheat-chip-row">
                <v-chip
                    v-for="st in favoriteStates"
                    :key="st.id"
                    x-small label close color="warning"
                    @click:close="onRemoveState(st.id)">
                    <database-tooltip kind="state" :record-id="st.id" :label="st.name"/>
                    <lock-favorite-controls :target="{kind:'state',actorId:detail.id,id:st.id}" :value="true" @change="initializeVariables"/>
                </v-chip>
                <span v-if="detail.activeStates.length === 0" class="caption cheat-muted">{{ $cheatT('No active states') }}</span>
            </div>
            <v-row dense class="ma-0 mt-1">
                <v-col cols="12">
                    <v-select
                        :label="$cheatT('Add state')"
                        v-model="stateToAdd"
                        :items="allStates"
                        item-text="name"
                        item-value="id"
                        outlined dense hide-details>
                        <template v-slot:selection="{ item }"><game-asset kind="state" :record-id="item.id" :label="item.name" :size="18" :navigate="false"/><span class="ml-1">{{ item.name }}</span></template>
                        <template v-slot:item="{ item }"><game-asset kind="state" :record-id="item.id" :label="item.name" :size="18" :navigate="false"/><span class="ml-1">{{ item.name }}</span></template>
                    </v-select>
                </v-col>
                <v-col cols="12">
                    <v-btn x-small :disabled="!stateToAdd" @click="onAddState">{{ $cheatT('Add') }}</v-btn>
                    <v-btn x-small class="ml-2" @click="clearStatesConfirmation = true">{{ $cheatT('Clear All') }}</v-btn>
                </v-col>
            </v-row>
            </section>
        </div>
        <div class="record-inspector workspace-empty" v-else>{{ $cheatT('No actor selected. Load a game to begin.') }}</div>
    </section>
    <v-alert v-if="partyError" type="error" role="alert" dense>{{ partyError }}</v-alert>
    <v-dialog v-model="partyConfirmation" max-width="400"><v-card><v-card-text class="pt-4">{{ selectedInParty ? $cheatT('Remove this actor from your party?') : $cheatT('Recruit this actor? This may bypass story progression and does not override battle-party limits.') }}</v-card-text><v-card-actions><v-btn text @click="partyConfirmation = false">{{ $cheatT('Cancel') }}</v-btn><v-btn text @click="changeParty">{{ $cheatT('Confirm') }}</v-btn></v-card-actions></v-card></v-dialog>
    <v-dialog v-model="clearStatesConfirmation" max-width="360"><v-card><v-card-text class="pt-4">{{ $cheatT('Remove all status effects from this actor?') }}</v-card-text><v-card-actions><v-btn text @click="clearStatesConfirmation = false">{{ $cheatT('Cancel') }}</v-btn><v-btn text @click="clearStatesConfirmation = false; onClearStates()">{{ $cheatT('Clear effects') }}</v-btn></v-card-actions></v-card></v-dialog>
    <actor-profile-dialog v-model="profileOpen" :profile="profile"/>
</v-card>
    `,

  data() {
    return {
      actors: [],
      actorSearch: "",
      actorFilter: "all",
      detailView: "overview",
      actorViews: [
        { value: "overview", label: "Overview" },
        { value: "parameters", label: "Parameters" },
        { value: "skills", label: "Skills" },
        { value: "status", label: "Status" },
      ],
      paramNames: [],
      classes: [],
      allSkills: [],
      allStates: [],
      selectedActorId: null,
      detail: null,
      stateToAdd: null,
      partyConfirmation: false,
      clearStatesConfirmation: false,
      profileOpen: false,
      profile: null,
      partyError: "",
    };
  },

  computed: {
    actorRows() {
      const term = String(this.actorSearch || "")
        .trim()
        .toLowerCase();
      return this.groupedActors
        .reduce((rows, group) => rows.concat(group.items), [])
        .filter(
          (actor) =>
            (this.actorFilter !== "party" || actor.isInParty) &&
            (!term ||
              (
                actor.id +
                " " +
                actor.name +
                " " +
                actor.nickname +
                " " +
                actor.className
              )
                .toLowerCase()
                .indexOf(term) >= 0),
        );
    },
    selectedMapActor() {
      const snapshot = this.actors.find(
        (row) => row.id === this.selectedActorId,
      );
      if (!snapshot || !snapshot.isInParty) return null;
      return (
        readMapActors(getGameWindow()).find(
          (row) => row.actorId === this.selectedActorId,
        ) || null
      );
    },
    selectedInParty() {
      const row = this.actors.find(
        (actor) => actor.id === this.selectedActorId,
      );
      return !!(row && row.isInParty);
    },
    favoriteStates() {
      return this.detail
        ? favoriteSort(this.detail.activeStates, (row) => ({
            kind: "state",
            actorId: this.detail.id,
            id: row.id,
          }))
        : [];
    },
    groupedActors() {
      var leader = null;
      var party = [];
      var others = [];
      for (var i = 0; i < this.actors.length; i++) {
        var actor = this.actors[i];
        if (actor.isLeader) {
          leader = actor;
        } else if (actor.isInParty) {
          party.push(actor);
        } else {
          others.push(actor);
        }
      }
      var groups = [];
      if (leader) {
        groups.push({
          key: "controlled",
          label: "Controlled",
          items: [leader],
        });
      }
      if (party.length > 0) {
        groups.push({
          key: "party",
          label: "Party (" + party.length + ")",
          items: party,
        });
      }
      if (others.length > 0) {
        groups.push({
          key: "others",
          label: "Other Actors (" + others.length + ")",
          items: others,
        });
      }
      return groups;
    },
  },

  created() {
    this.initializeVariables();
  },

  methods: {
    showOnMap() {
      const game = getGameWindow(),
        actor = readMapActors(game).find(
          (row) => row.actorId === this.selectedActorId,
        );
      if (actor)
        requestMapNavigation(
          Object.assign({ mapId: game.$gameMap.mapId() }, actor),
        );
    },
    changeParty() {
      this.partyConfirmation = false;
      try {
        (this.cheatRuntime || getFeatureRuntime()).actors.setPartyMember(
          this.selectedActorId,
          !this.selectedInParty,
        );
        this.partyError = "";
        this.initializeVariables();
      } catch (error) {
        this.partyError = error.message;
      }
    },
    initializeVariables() {
      var keepSelected = this.selectedActorId;
      var state = readActorPanelState();
      applyPanelSnapshot(this, state);
      if (this.actors.length > 0) {
        var stillExists = false;
        for (var i = 0; i < this.actors.length; i++) {
          if (this.actors[i].id === keepSelected) {
            stillExists = true;
            break;
          }
        }
        this.selectedActorId = stillExists ? keepSelected : this.actors[0].id;
        this.detail = readActorDetail(this.selectedActorId);
      } else {
        this.selectedActorId = null;
        this.detail = null;
      }
    },

    selectActor(actorId) {
      this.selectedActorId = actorId;
      this.detail = readActorDetail(actorId);
      this.stateToAdd = null;
    },

    openProfile() {
      if (!this.detail) return;
      this.profile = readActorProfile(this.detail.id);
      this.profileOpen = !!this.profile;
    },

    liveActor() {
      return findLiveActorById(this.selectedActorId);
    },

    onNameChange() {
      var next = String((this.detail && this.detail.name) || "").trim();
      if (next) {
        changeActorName(this.selectedActorId, next);
      }
      runPanelMutation(this, function () {});
    },

    onNicknameChange() {
      changeActorNickname(
        this.selectedActorId,
        String((this.detail && this.detail.nickname) || ""),
      );
      runPanelMutation(this, function () {});
    },

    onLevelChange() {
      var actor = this.liveActor();
      var fallback = actor ? actor.level : 1;
      var next = coercePanelNumber(this.detail.level, {
        fallback: fallback,
        integer: true,
        min: 1,
        max: 99,
      });
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live) {
            live.changeLevel(next, false);
          }
        }.bind(this),
      );
    },

    onExpChange() {
      var actor = this.liveActor();
      var fallback = actor ? actor.currentExp() : 0;
      var next = coercePanelNumber(this.detail.exp, {
        fallback: fallback,
        integer: true,
        min: 0,
      });
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live) {
            live.changeExp(next, false);
          }
        }.bind(this),
      );
    },

    onClassChange() {
      var nextClassId = Number(this.detail.classId);
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && nextClassId > 0) {
            live.changeClass(nextClassId, true);
          }
        }.bind(this),
      );
    },

    onGodModeChange() {
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live) {
            GeneralCheat.toggleGodMode(live);
          }
        }.bind(this),
      );
    },

    onHpChange() {
      var actor = this.liveActor();
      var fallback = actor ? actor.hp : 0;
      var next = coercePanelNumber(this.detail.hp, {
        fallback: fallback,
        integer: true,
        min: 0,
      });
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.setHp) {
            live.setHp(next);
          }
        }.bind(this),
      );
    },

    onMpChange() {
      var actor = this.liveActor();
      var fallback = actor ? actor.mp : 0;
      var next = coercePanelNumber(this.detail.mp, {
        fallback: fallback,
        integer: true,
        min: 0,
      });
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.setMp) {
            live.setMp(next);
          }
        }.bind(this),
      );
    },

    onTpChange() {
      var actor = this.liveActor();
      var fallback = actor ? actor.tp : 0;
      var next = coercePanelNumber(this.detail.tp, {
        fallback: fallback,
        integer: true,
        min: 0,
        max: 100,
      });
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.setTp) {
            live.setTp(next);
          }
        }.bind(this),
      );
    },

    onRecoverAll() {
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.recoverAll) {
            live.recoverAll();
          }
        }.bind(this),
      );
    },

    onParamChange(paramIndex) {
      var actor = this.liveActor();
      var fallback = actor ? actor.param(paramIndex) : 0;
      var next = coercePanelNumber(this.detail.param[paramIndex], {
        fallback: fallback,
        integer: true,
      });
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live) {
            var diff = next - live.param(paramIndex);
            live.addParam(paramIndex, diff);
          }
        }.bind(this),
      );
    },

    onLearnSkill(value) {
      var skillId = Number(value);
      if (!skillId) {
        return;
      }
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.learnSkill) {
            live.learnSkill(skillId);
          }
        }.bind(this),
      );
    },

    onForgetSkill(skillId) {
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.forgetSkill) {
            live.forgetSkill(skillId);
          }
        }.bind(this),
      );
    },

    onAddState() {
      var stateId = Number(this.stateToAdd);
      if (!stateId) {
        return;
      }
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.addState) {
            live.addState(stateId);
          }
        }.bind(this),
      );
    },

    onRemoveState(stateId) {
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.removeState) {
            live.removeState(stateId);
          }
        }.bind(this),
      );
    },

    onClearStates() {
      runPanelMutation(
        this,
        function () {
          var live = findLiveActorById(this.selectedActorId);
          if (live && live.clearStates) {
            live.clearStates();
          }
        }.bind(this),
      );
    },
  },
};
