import {
  getFeatureRuntime,
  getGameWindow,
} from "../js/runtime/FeatureRuntime.js";
import {
  createDatabaseEditorState,
  selectDatabaseRecord,
  applyDatabaseDraft,
  discardDatabaseDraft,
  resetDatabaseRecord,
  readDatabaseReferences,
} from "../js/panels/database/DatabaseEditorState.js";
import { readEnemyProfile } from "../js/panels/database/EnemyProfileState.js";
import { databaseParamNames } from "../js/ui/DatabaseDetails.js";
import DatabaseRowsEditor from "../components/DatabaseRowsEditor.js";
import DatabaseTooltip from "../components/DatabaseTooltip.js";
import EncounterBrowser from "../components/EncounterBrowser.js";
import EnemyProfileDialog from "../components/EnemyProfileDialog.js";
import VirtualList from "../components/VirtualList.js";
import GameAsset from "../components/GameAsset.js";
import { t } from "../js/i18n/I18n.js";

export default {
  name: "DatabaseEditorPanel",
  inject: { cheatRuntime: { default: null } },
  components: {
    DatabaseRowsEditor,
    DatabaseTooltip,
    EncounterBrowser,
    EnemyProfileDialog,
    VirtualList,
    GameAsset,
  },
  props: { kind: { type: String, default: "enemy" } },
  data() {
    return {
      state: null,
      enemyView: "encounters",
      detailView: "overview",
      mapEvents: [],
      selectedEvent: null,
      search: "",
      descriptions: {},
      error: "",
      level: 1,
      paramNames: [],
      pending: null,
      confirmation: "",
      profileOpen: false,
      profile: null,
      roster: [],
      troopId: null,
      availability: {
        start: { allowed: false, reason: "No game" },
        summon: { allowed: false, reason: "No battle" },
      },
    };
  },
  computed: {
    hasDraftChanges() {
      return !!(
        this.state &&
        this.state.draft &&
        JSON.stringify(this.state.draft) !== JSON.stringify(this.state.original)
      );
    },
    inspectorViews() {
      if (this.kind === "enemy")
        return [
          { value: "overview", label: t("Parameters") },
          { value: "behavior", label: t("Actions & traits") },
          { value: "battle", label: t("Battle") },
        ];
      if (this.kind === "skill")
        return [
          { value: "overview", label: t("Costs & targeting") },
          { value: "damage", label: t("Damage") },
          { value: "effects", label: t("Effects") },
        ];
      return [
        { value: "overview", label: t("Parameters") },
        { value: "progression", label: t("Progression") },
        { value: "traits", label: t("Traits") },
      ];
    },
    title() {
      return t(
        { enemy: "Enemies", skill: "Skills", class: "Classes" }[this.kind],
      );
    },
    rows() {
      const term = String(this.search || "")
        .trim()
        .toLowerCase();
      if (!this.state) return [];
      if (!term) return this.state.rows;
      return this.state.rows.filter((row) =>
        (row.id + " " + row.name).toLowerCase().includes(term),
      );
    },
    numericFields() {
      if (this.kind === "enemy")
        return [
          { key: "exp", label: t("EXP Reward") },
          { key: "gold", label: t("Gold Reward") },
        ];
      return [
        { key: "mpCost", label: t("MP Cost") },
        { key: "tpCost", label: t("TP Cost") },
        { key: "successRate", label: t("Success Rate (%)") },
        { key: "repeats", label: t("Repeats") },
        { key: "speed", label: t("Speed Modifier") },
        { key: "tpGain", label: t("TP Gain") },
      ];
    },
    scopeOptions() {
      return [
        "None",
        "One Enemy",
        "All Enemies",
        "1 Random Enemy",
        "2 Random Enemies",
        "3 Random Enemies",
        "4 Random Enemies",
        "One Ally",
        "All Allies",
        "One Dead Ally",
        "All Dead Allies",
        "User",
        "One Ally (alive or dead)",
        "All Allies (alive or dead)",
        "Everyone",
      ].map((text, value) => ({ text: t(text), value }));
    },
    elementOptions() {
      return [
        { text: t("Normal attack elements"), value: -1 },
        { text: t("None"), value: 0 },
      ].concat(
        this.state
          ? this.state.references.elements.map((row) => ({
              text: row.name,
              value: row.id,
            }))
          : [],
      );
    },
    maxLevel() {
      return this.state && this.state.draft && this.state.draft.params
        ? Math.max(1, this.state.draft.params[0].length - 1)
        : 99;
    },
  },
  watch: {
    enemyView(value) {
      // Troops is the default view, so the record editor is loaded on demand.
      if (value === "records" && !this.state) this.initialize();
    },
  },
  created() {
    if (this.kind !== "enemy") this.initialize();
  },
  mounted() {
    this.updateAvailability();
    this._timer = setInterval(this.updateAvailability, 1000);
  },
  beforeDestroy() {
    clearInterval(this._timer);
  },
  template: `<v-card flat class="pa-1">
    <div v-if="kind === 'enemy'" class="workspace-segments record-mode" role="group" :aria-label="$cheatT('Enemy view')"><button type="button" :class="{'is-selected': enemyView === 'encounters'}" :aria-pressed="enemyView === 'encounters'" @click="enemyView = 'encounters'">{{ $cheatT('Troops') }}</button><button type="button" :class="{'is-selected': enemyView === 'records'}" :aria-pressed="enemyView === 'records'" @click="enemyView = 'records'">{{ $cheatT('Enemy records') }}</button></div>
    <encounter-browser v-if="kind === 'enemy' && enemyView === 'encounters'" @edit="editEncounterPart"/>
    <div v-if="kind !== 'enemy' || enemyView === 'records'">
    <v-alert v-if="error" type="error" role="alert" dense dismissible @input="error = ''">{{ error }}</v-alert>
    <div v-if="!state" class="workspace-empty"><p>{{ $cheatT('Records are not available yet. Load a game, then try again.') }}</p><v-btn small outlined @click="initialize">{{ $cheatT('Retry loading') }}</v-btn></div>
    <section class="record-workspace" v-if="state"><aside class="record-finder" :aria-label="title + $cheatT(' records')">
      <div class="workspace-rail-heading"><strong>{{ title }}</strong><span>{{ rows.length }} / {{ state.rows.length }}</span><button type="button" class="workspace-icon" :aria-label="$cheatT('Reload ') + title" :title="$cheatT('Reload ') + title" @click="reload"><v-icon small>mdi-refresh</v-icon></button></div>
      <v-text-field v-model="search" :label="$cheatT('Search name or ID')" dense outlined hide-details prepend-inner-icon="mdi-magnify" clearable @keydown.stop/>
      <virtual-list v-if="rows.length" :items="rows" :height="Math.min(350, rows.length * 60)" :item-size="60">
        <template v-slot="{ item: row }">
          <div class="workspace-choice record-choice" :class="{ 'is-selected': state.selectedId === row.id }" role="button" tabindex="0" :aria-pressed="state.selectedId === row.id" :title="descriptions[row.id] || null" @click="choose(row.id)" @keydown.enter.stop.prevent="choose(row.id)" @keydown.space.stop.prevent="choose(row.id)">
            <span class="record-choice__body"><strong><database-tooltip :kind="kind" :record-id="row.id" :label="row.name"/></strong><small>#{{ row.id }}{{ row.edited ? $cheatT(' · Edited') : '' }}</small></span>
          </div>
        </template>
      </virtual-list>
      <p v-else class="workspace-empty">{{ $cheatT('No matching records. Try another name or ID.') }}</p>
    </aside><div class="record-inspector" v-if="state.draft">
      <header class="record-heading"><game-asset v-if="kind !== 'class'" :kind="kind" :record-id="state.selectedId" :label="state.draft.name" :size="52" :navigate="false"/><div class="record-heading__body"><h3>{{ state.draft.name }}</h3><small>{{ kind === 'class' ? $cheatT('Class') : kind === 'skill' ? $cheatT('Skill') : $cheatT('Enemy') }} #{{ state.selectedId }}{{ state.edited ? $cheatT(' · Edited in this save') : '' }}</small></div><v-btn v-if="kind === 'enemy'" small outlined class="record-heading__action" :title="$cheatT('Open read-only enemy profile')" :aria-label="$cheatT('Open enemy profile for ') + state.draft.name" @click="openProfile"><v-icon small left>mdi-file-document-outline</v-icon>{{ $cheatT('Profile') }}</v-btn></header>
      <div class="record-apply-bar"><v-btn small color="primary" :disabled="!hasDraftChanges" @click="apply">{{ $cheatT('Apply') }}</v-btn><v-btn small text :disabled="!hasDraftChanges" @click="discard">{{ $cheatT('Discard Draft') }}</v-btn><span class="record-draft-status" role="status">{{ hasDraftChanges ? $cheatT('Unapplied changes') : state.status || $cheatT('No pending changes') }}</span></div>
      <p class="workspace-hint">{{ $cheatT('Apply changes, then save the game. Original game files are never changed.') }}</p>
      <div class="inspector-views" role="group" :aria-label="title + $cheatT(' sections')"><button v-for="view in inspectorViews" :key="view.value" type="button" :class="{'is-selected': detailView === view.value}" :aria-pressed="detailView === view.value" @click="detailView = view.value">{{ view.label }}</button></div>
      <section v-show="detailView === 'overview'">
      <h4 class="record-section-title">{{ kind === 'enemy' ? $cheatT('Rewards') : kind === 'skill' ? $cheatT('Costs & performance') : $cheatT('Parameter curves') }}</h4>
      <v-row dense v-if="kind !== 'class'"><v-col v-for="field in numericFields" :key="field.key" cols="6"><v-text-field v-model="state.draft[field.key]" :label="field.label" type="number" dense outlined hide-details @keydown.stop/></v-col></v-row>
      </section>
      <template v-if="kind === 'enemy'"><section v-show="detailView === 'overview'"><h4 class="record-section-title">{{ $cheatT('Base parameters') }}</h4><v-row dense><v-col v-for="(value,i) in state.draft.params" :key="i" cols="6"><v-text-field v-model="state.draft.params[i]" :label="paramNames[i]" type="number" dense outlined hide-details @keydown.stop/></v-col></v-row></section>
        <section v-show="detailView === 'behavior'"><h4 class="record-section-title">{{ $cheatT('Actions') }}</h4><database-rows-editor v-model="state.draft.actions" type="actions" :references="state.references"/></section>
      </template>
      <template v-if="kind === 'skill'"><section v-show="detailView === 'overview'"><h4 class="record-section-title">{{ $cheatT('Targeting') }}</h4><v-row dense><v-col cols="6"><v-select v-model="state.draft.scope" :items="scopeOptions" :label="$cheatT('Target Scope')" dense outlined hide-details/></v-col><v-col cols="6"><v-select v-model="state.draft.hitType" :items="[{text:$cheatT('Certain Hit'),value:0},{text:$cheatT('Physical'),value:1},{text:$cheatT('Magical'),value:2}]" :label="$cheatT('Hit Type')" dense outlined hide-details/></v-col></v-row></section>
        <section v-show="detailView === 'damage'"><h4 class="record-section-title">{{ $cheatT('Damage') }}</h4><v-row dense v-if="state.draft.damage"><v-col cols="6"><v-select v-model="state.draft.damage.type" :items="[{text:$cheatT('None'),value:0},{text:$cheatT('HP Damage'),value:1},{text:$cheatT('MP Damage'),value:2},{text:$cheatT('HP Recovery'),value:3},{text:$cheatT('MP Recovery'),value:4},{text:$cheatT('HP Drain'),value:5},{text:$cheatT('MP Drain'),value:6}]" :label="$cheatT('Damage Type')" dense outlined hide-details/></v-col><v-col cols="6"><v-select v-model="state.draft.damage.elementId" :items="elementOptions" :label="$cheatT('Element')" dense outlined hide-details/></v-col><v-col cols="12"><v-textarea v-model="state.draft.damage.formula" :label="$cheatT('Damage Formula (RPG Maker JavaScript)')" rows="2" dense outlined hide-details @keydown.stop/><div class="caption cheat-text-warning">{{ $cheatT('Formulas are code. They are not executed as a preview; invalid code can fail during battle.') }}</div></v-col><v-col cols="6"><v-text-field v-model="state.draft.damage.variance" :label="$cheatT('Variance (%)')" type="number" dense outlined hide-details @keydown.stop/></v-col><v-col cols="6"><v-checkbox v-model="state.draft.damage.critical" :label="$cheatT('Critical Hits')" dense hide-details class="mt-1"/></v-col></v-row></section>
        <section v-show="detailView === 'effects'"><h4 class="record-section-title">{{ $cheatT('Effects') }}</h4><database-rows-editor v-model="state.draft.effects" type="effects" :references="state.references"/></section>
      </template>
      <template v-if="kind === 'class'"><section v-show="detailView === 'overview'"><v-text-field v-model.number="level" :min="1" :max="maxLevel" :label="$cheatT('Edit values at level')" type="number" dense outlined hide-details class="my-2 record-level" @change="normalizeLevel" @keydown.stop/>
        <v-row dense><v-col v-for="(curve,i) in state.draft.params" :key="i" cols="6"><v-text-field :value="curve[validLevel()]" @input="setCurve(i,$event)" :label="paramNames[i] + $cheatT(' at Lv') + validLevel()" type="number" dense outlined hide-details @keydown.stop/></v-col></v-row>
        </section><section v-show="detailView === 'progression'"><h4 class="record-section-title">{{ $cheatT('EXP curve') }}</h4><v-row dense><v-col v-for="(name,i) in ['Base Value','Extra Value','Acceleration A','Acceleration B']" :key="i" cols="6"><v-text-field v-model="state.draft.expParams[i]" :label="$cheatT(name)" type="number" dense outlined hide-details @keydown.stop/></v-col></v-row>
        <h4 class="record-section-title">{{ $cheatT('Level-up skills') }}</h4><p class="workspace-hint">{{ $cheatT('Changes apply to future level-ups, not skills already learned.') }}</p><database-rows-editor v-model="state.draft.learnings" type="learnings" :references="state.references"/></section>
      </template>
      <section v-if="state.draft.traits" v-show="detailView === (kind === 'enemy' ? 'behavior' : kind === 'skill' ? 'effects' : 'traits')"><h4 class="record-section-title">{{ $cheatT('Traits') }}</h4><database-rows-editor v-model="state.draft.traits" type="traits" :references="state.references"/></section>
    <div v-if="kind === 'enemy' && state" v-show="detailView === 'battle'" class="mt-3">
      <v-btn small color="primary" :disabled="!availability.start.allowed || !state.selectedId" @click="confirmAction($cheatT('Start a standalone battle here? Normal defeat and rewards still apply; the original map event will not run.'), 'selected-enemy')">{{ $cheatT('Start Battle Here') }}</v-btn>
      <v-btn small text @click="refreshMapEvents">{{ $cheatT('Refresh map events') }}</v-btn>
      <div class="caption mt-1">{{ $cheatT(availability.start.reason) }} {{ $cheatT('Standalone fights do not move the player.') }}</div>
      <v-select v-model="selectedEvent" :items="mapEvents" item-text="label" item-value="eventId" :label="$cheatT('Original battle events on this map')" dense outlined hide-details class="mt-2"/>
      <div v-if="!mapEvents.length" class="caption mt-1">{{ $cheatT('No matching active event found on this map. You can still use Start Battle Here.') }}</div>
      <v-btn small class="mt-1" :disabled="!selectedEvent || !availability.start.allowed" @click="confirmMapEvent">{{ $cheatT('Run Map Event') }}</v-btn>
      <div class="caption">{{ $cheatT('Original events may change quests, flags, items or location. Conditional branches may not enter combat. Script-only battles cannot be matched automatically.') }}</div>
    </div>
    <v-expansion-panels v-if="kind === 'enemy' && state" v-show="detailView === 'battle'" class="mt-2"><v-expansion-panel><v-expansion-panel-header>{{ $cheatT('Troops & Reinforcements') }}</v-expansion-panel-header><v-expansion-panel-content>
      <div class="caption mb-2">{{ $cheatT('Custom battle plugins may restrict these actions. Existing enemy definitions use your applied edits.') }}</div>
      <v-select v-model="troopId" :items="state.references.troops" item-text="name" item-value="id" :label="$cheatT('Existing Troop')" dense outlined hide-details/>
      <v-btn x-small class="my-2" :disabled="!troopId || !availability.start.allowed" @click="confirmAction($cheatT('Start the selected troop encounter?'), 'troop')">{{ $cheatT('Fight Troop') }}</v-btn>
      <div class="caption">{{ $cheatT(availability.start.reason) }}</div>
      <v-btn x-small text :disabled="!state.selectedId || roster.length >= 32" @click="roster.push(state.selectedId)">{{ $cheatT('Add selected enemy to roster') }}</v-btn>
      <div><v-chip v-for="(id,i) in roster" :key="i" x-small close @click:close="roster.splice(i,1)">{{ enemyName(id) }}</v-chip></div>
      <v-btn x-small class="my-2" :disabled="!roster.length || !availability.start.allowed" @click="confirmAction($cheatT('Start a custom encounter with this roster?'), 'roster')">{{ $cheatT('Fight Roster') }}</v-btn>
      <v-btn x-small class="ml-1" :disabled="!state.selectedId || !availability.summon.allowed" @click="confirmAction($cheatT('Add this enemy to the current battle?'), 'summon')">{{ $cheatT('Summon Selected') }}</v-btn><div class="caption">{{ $cheatT(availability.summon.reason) }}</div>
    </v-expansion-panel-content></v-expansion-panel></v-expansion-panels>
    <details class="workspace-advanced mt-3"><summary>{{ $cheatT('Original values') }}</summary><p class="workspace-hint">{{ $cheatT("Revert this record's saved overrides, not just the current draft.") }}</p><v-btn x-small text color="warning" @click="confirmAction($cheatT('Reset this record to its original values?'), 'reset')">{{ $cheatT('Reset to Original') }}</v-btn></details>
    </div><div v-else class="record-inspector workspace-empty">{{ $cheatT('Select a record to edit.') }}</div></section>
    <v-dialog :value="!!confirmation" @input="!$event && (confirmation = '')" max-width="400"><v-card><v-card-text class="pt-4">{{ confirmation }}</v-card-text><v-card-actions><v-btn text @click="confirmation = ''">{{ $cheatT('Cancel') }}</v-btn><v-btn text color="primary" @click="proceed">{{ $cheatT('Continue') }}</v-btn></v-card-actions></v-card></v-dialog>
    <enemy-profile-dialog v-model="profileOpen" :profile="profile"/>
    </div>
  </v-card>`,
  methods: {
    openProfile() {
      try {
        this.profile = this.state
          ? readEnemyProfile(this.state.selectedId)
          : null;
        this.profileOpen = !!this.profile;
        if (!this.profile)
          this.error = t("The selected enemy record is no longer available.");
      } catch (error) {
        this.profile = null;
        this.profileOpen = false;
        this.error = error.message;
      }
    },
    editEncounterPart(id) {
      this.enemyView = "records";
      if (!this.state) this.initialize();
      if (!this.state) return;
      this.state.rows = Object.freeze(
        (this.cheatRuntime || getFeatureRuntime()).database.list(this.kind),
      );
      this.cacheDescriptions();
      this.choose(id);
    },
    cacheDescriptions() {
      const descriptions = {};
      const game = getGameWindow();
      if (this.kind === "enemy" && this.state && game && game.$dataEnemies)
        this.state.rows.forEach((row) => {
          const record = game.$dataEnemies[row.id];
          if (record && record.description)
            descriptions[row.id] = String(record.description).slice(0, 160);
        });
      this.descriptions = descriptions;
    },
    refreshMapEvents() {
      try {
        this.mapEvents =
          this.kind === "enemy"
            ? (this.cheatRuntime || getFeatureRuntime()).battle
                .mapEvents(this.state.selectedId)
                .map((row) =>
                  Object.assign({}, row, {
                    label: t("{name} #{id} (troop {troops})", {
                      name: row.name,
                      id: row.eventId,
                      troops: row.troopIds.join(", "),
                    }),
                  }),
                )
            : [];
        this.selectedEvent = null;
      } catch (error) {
        this.mapEvents = [];
        this.error = error.message;
      }
    },
    confirmMapEvent() {
      const row = this.mapEvents.find(
        (entry) => entry.eventId === this.selectedEvent,
      );
      if (row)
        this.confirmAction(
          t(
            "Run the original event? It may change story flags, quests, items and player location. Save first.",
          ),
          { mapEvent: Object.assign({}, row) },
        );
    },
    initialize() {
      this.error = "";
      try {
        const runtime = this.cheatRuntime || getFeatureRuntime();
        if (!runtime)
          throw new Error(
            t(
              "Game feature runtime is not ready. Reload this panel after the game starts.",
            ),
          );
        this.state = createDatabaseEditorState(
          runtime.database,
          this.kind,
          readDatabaseReferences(getGameWindow()),
        );
        this.paramNames = databaseParamNames(getGameWindow()).slice();
        this.cacheDescriptions();
        if (this.state.rows.length)
          selectDatabaseRecord(
            this.state,
            runtime.database,
            this.state.rows[0].id,
          );
        this.refreshMapEvents();
      } catch (error) {
        this.error = error.message;
      }
    },
    reload() {
      if (
        this.state &&
        this.state.draft &&
        JSON.stringify(this.state.draft) !== JSON.stringify(this.state.original)
      )
        this.confirmAction(
          t("Discard the current draft and reload?"),
          "reload",
        );
      else this.initialize();
    },
    choose(id) {
      if (this.state.selectedId === id) return;
      if (
        JSON.stringify(this.state.draft) !== JSON.stringify(this.state.original)
      )
        this.confirmAction(
          t("Discard the current draft and select another record?"),
          { select: id },
        );
      else this.select(id);
    },
    select(id) {
      try {
        const runtime = this.cheatRuntime || getFeatureRuntime();
        selectDatabaseRecord(this.state, runtime.database, id);
        this.level = 1;
        this.refreshMapEvents();
      } catch (error) {
        this.error = error.message;
      }
    },
    apply() {
      try {
        const runtime = this.cheatRuntime || getFeatureRuntime();
        applyDatabaseDraft(this.state, runtime.database);
        this.state.rows = Object.freeze(runtime.database.list(this.kind));
        this.cacheDescriptions();
        this.error = "";
      } catch (error) {
        this.error = error.message;
      }
    },
    discard() {
      try {
        const runtime = this.cheatRuntime || getFeatureRuntime();
        discardDatabaseDraft(this.state, runtime.database);
        this.error = "";
      } catch (error) {
        this.error = error.message;
      }
    },
    validLevel() {
      return Math.max(
        1,
        Math.min(this.maxLevel, Math.floor(Number(this.level) || 1)),
      );
    },
    normalizeLevel() {
      this.level = this.validLevel();
    },
    setCurve(index, value) {
      this.$set(this.state.draft.params[index], this.validLevel(), value);
    },
    confirmAction(message, action) {
      this.pending = action;
      this.confirmation = message;
    },
    proceed() {
      const action = this.pending;
      this.confirmation = "";
      try {
        const runtime = this.cheatRuntime || getFeatureRuntime();
        if (action === "reset") {
          resetDatabaseRecord(this.state, runtime.database);
          this.state.rows = Object.freeze(runtime.database.list(this.kind));
          this.cacheDescriptions();
        } else if (action === "reload") this.initialize();
        else if (action && action.select) this.select(action.select);
        else if (action && action.mapEvent)
          runtime.battle.startMapEvent(action.mapEvent);
        else if (action === "selected-enemy")
          runtime.battle.startEnemies([this.state.selectedId]);
        else if (action === "troop") runtime.battle.startTroop(this.troopId);
        else if (action === "roster")
          runtime.battle.startEnemies(this.roster.slice());
        else if (action === "summon")
          runtime.battle.summon(this.state.selectedId);
        if (
          action === "selected-enemy" ||
          action === "troop" ||
          action === "roster" ||
          action === "summon" ||
          (action && action.mapEvent)
        ) {
          window.dispatchEvent(new CustomEvent("cheat-return-to-game"));
          const game = getGameWindow();
          if (game !== window)
            game.dispatchEvent(new game.CustomEvent("cheat-return-to-game"));
          if (game.focus) game.focus();
        }
        this.updateAvailability();
      } catch (error) {
        this.error = error.message;
      }
    },
    updateAvailability() {
      const runtime = this.cheatRuntime || getFeatureRuntime();
      if (!runtime) return;
      const next = runtime.battle.availability();
      // Availability is polled every second. Only assign when it changes so
      // large record lists are not re-rendered on every tick.
      if (JSON.stringify(next) === JSON.stringify(this.availability)) return;
      this.availability = next;
    },
    enemyName(id) {
      const row = this.state.rows.find((entry) => entry.id === id);
      return row ? row.name : "#" + id;
    },
  },
};
