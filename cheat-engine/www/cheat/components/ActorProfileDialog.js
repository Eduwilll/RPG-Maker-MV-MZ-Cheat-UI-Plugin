import GameAsset from "./GameAsset.js";

export default {
  name: "ActorProfileDialog",
  components: { GameAsset },
  props: {
    value: Boolean,
    profile: { type: Object, default: null },
  },
  watch: {
    value(open) {
      if (open) this.$nextTick(this.labelDialog);
    },
  },
  mounted() {
    // VDialog renders its content through a portal, so component-root key
    // listeners never receive the focused dialog element's events.
    this._keydown = (event) => {
      if (!this.value) return;
      if (event.keyCode !== 27 && event.key !== "Escape" && event.key !== "Esc")
        return;
      event.preventDefault();
      event.stopPropagation();
      this.close();
    };
    this._document = (this.$el && this.$el.ownerDocument) || document;
    this._document.addEventListener("keydown", this._keydown, true);
  },
  beforeDestroy() {
    if (this._document)
      this._document.removeEventListener("keydown", this._keydown, true);
  },
  computed: {
    titleId() {
      return "profile-sheet-title-" + (this.profile ? this.profile.id : "none");
    },
    hpPercent() {
      return this.meterPercent(
        this.profile && this.profile.hp,
        this.profile && this.profile.mhp,
      );
    },
    mpPercent() {
      return this.meterPercent(
        this.profile && this.profile.mp,
        this.profile && this.profile.mmp,
      );
    },
    tpPercent() {
      return this.meterPercent(
        this.profile && this.profile.tp,
        this.profile && this.profile.maxTp,
      );
    },
    expPercent() {
      return this.profile && this.profile.exp ? this.profile.exp.percent : 0;
    },
  },
  methods: {
    meterPercent(value, max) {
      var current = Number(value),
        limit = Number(max);
      if (!Number.isFinite(current) || !Number.isFinite(limit) || limit <= 0) {
        return 0;
      }
      return Math.max(0, Math.min(100, Math.round((current / limit) * 100)));
    },
    close() {
      this.$emit("input", false);
    },
    labelDialog() {
      if (!this.$el || !this.$el.querySelector) return;
      var content = this.$el.querySelector('[role="dialog"]');
      if (content) content.setAttribute("aria-labelledby", this.titleId);
    },
    traitIcon(row, index) {
      if (row && Array.isArray(row.itemIcons) && row.itemIcons[index]) {
        return row.itemIcons[index];
      }
      return { dot: true };
    },
  },
  template: `
<v-dialog :value="value" @input="$emit('input', $event)" max-width="820" scrollable>
  <v-card v-if="profile" class="profile-sheet" role="document" :aria-labelledby="titleId">
    <div class="profile-sheet__header">
      <div class="profile-sheet__art" :aria-label="$cheatT('Actor artwork')">
        <figure v-if="profile.art.portrait" class="profile-sheet__art-frame profile-sheet__art-frame--portrait">
          <game-asset kind="actor" :record-id="profile.id" :label="profile.name" :size="88" :navigate="false" aria-hidden="true"/>
          <figcaption>{{ $cheatT('Portrait') }}</figcaption>
        </figure>
        <figure v-if="profile.art.character" class="profile-sheet__art-frame profile-sheet__art-frame--character">
          <game-asset kind="actorSprite" :record-id="profile.id" :label="profile.name + $cheatT(' character sprite')" :size="88" :navigate="false" aria-hidden="true"/>
          <figcaption>{{ $cheatT('Character') }}</figcaption>
        </figure>
        <figure v-if="profile.art.battler" class="profile-sheet__art-frame profile-sheet__art-frame--battler">
          <game-asset kind="battler" :record-id="profile.id" :label="profile.name + $cheatT(' battler')" :size="128" :navigate="false" aria-hidden="true"/>
          <figcaption>{{ $cheatT('Battler') }}</figcaption>
        </figure>
      </div>
      <div class="profile-sheet__identity">
        <p class="profile-sheet__eyebrow">{{ $cheatT('Character sheet · Actor #') }}{{ profile.id }}</p>
        <h2 :id="titleId" class="profile-sheet__name">{{ profile.name }}</h2>
        <p v-if="profile.nickname" class="profile-sheet__nickname">{{ profile.nickname }}</p>
        <div class="profile-sheet__tags">
          <span class="profile-sheet__tag">{{ profile.className }}</span>
          <span class="profile-sheet__tag">{{ $cheatT('Level') }} {{ profile.level }}</span>
          <span v-if="profile.godMode" class="profile-sheet__tag profile-sheet__tag--warning">{{ $cheatT('God Mode') }}</span>
        </div>
      </div>
      <button type="button" class="cheat-icon-button profile-sheet__close" :title="$cheatT('Close character sheet')" :aria-label="$cheatT('Close character sheet')" @click="close">
        <v-icon small>mdi-close</v-icon>
      </button>
    </div>

    <div class="profile-sheet__body">
      <section class="profile-sheet__bio" :aria-labelledby="titleId + '-bio'">
        <h3 :id="titleId + '-bio'" class="profile-sheet__section-title">{{ $cheatT('Biography') }}</h3>
        <p>{{ profile.profile || $cheatT('No biography recorded.') }}</p>
      </section>

      <div class="profile-sheet__grid">
        <div class="profile-sheet__column">
          <section class="profile-sheet__section" :aria-labelledby="titleId + '-vitals'">
            <h3 :id="titleId + '-vitals'" class="profile-sheet__section-title">{{ $cheatT('Vitals & progression') }}</h3>

            <div class="profile-sheet__vital">
              <span class="profile-sheet__vital-label" :title="$cheatT('Hit points')"><v-icon x-small aria-hidden="true">mdi-heart</v-icon><span class="profile-sheet__vital-code">{{ $cheatT('HP') }}</span></span>
              <div class="profile-sheet__meter" role="progressbar" :aria-label="$cheatT('Hit points')" aria-valuemin="0" :aria-valuemax="profile.mhp" :aria-valuenow="profile.hp">
                <span class="profile-sheet__meter-fill profile-sheet__meter-fill--hp" :style="{ width: hpPercent + '%' }"></span>
              </div>
              <span class="profile-sheet__vital-value">{{ profile.hp }} / {{ profile.mhp }}</span>
            </div>

            <div class="profile-sheet__vital">
              <span class="profile-sheet__vital-label" :title="$cheatT('Magic points')"><v-icon x-small aria-hidden="true">mdi-flask</v-icon><span class="profile-sheet__vital-code">{{ $cheatT('MP') }}</span></span>
              <div class="profile-sheet__meter" role="progressbar" :aria-label="$cheatT('Magic points')" aria-valuemin="0" :aria-valuemax="profile.mmp" :aria-valuenow="profile.mp">
                <span class="profile-sheet__meter-fill profile-sheet__meter-fill--mp" :style="{ width: mpPercent + '%' }"></span>
              </div>
              <span class="profile-sheet__vital-value">{{ profile.mp }} / {{ profile.mmp }}</span>
            </div>

            <div class="profile-sheet__vital">
              <span class="profile-sheet__vital-label" :title="$cheatT('Tactical points')"><v-icon x-small aria-hidden="true">mdi-star</v-icon><span class="profile-sheet__vital-code">{{ $cheatT('TP') }}</span></span>
              <div class="profile-sheet__meter" role="progressbar" :aria-label="$cheatT('Tactical points')" aria-valuemin="0" :aria-valuemax="profile.maxTp" :aria-valuenow="profile.tp">
                <span class="profile-sheet__meter-fill profile-sheet__meter-fill--tp" :style="{ width: tpPercent + '%' }"></span>
              </div>
              <span class="profile-sheet__vital-value">{{ profile.tp }} / {{ profile.maxTp }}</span>
            </div>

            <div class="profile-sheet__exp">
              <div class="profile-sheet__progress-head">
                <span>{{ $cheatT('Level') }} {{ profile.level }}</span>
                <span v-if="profile.exp.available">{{ profile.exp.intoLevel }} / {{ profile.exp.required }} {{ $cheatT('EXP') }}</span>
                <span v-else-if="profile.exp.maxed">{{ $cheatT('Max level') }}</span>
                <span v-else>{{ profile.exp.current }} {{ $cheatT('EXP') }}</span>
              </div>
              <div v-if="profile.exp.available" class="profile-sheet__meter profile-sheet__meter--exp" role="progressbar" :aria-label="$cheatT('Experience to next level')" aria-valuemin="0" :aria-valuemax="profile.exp.required" :aria-valuenow="profile.exp.intoLevel">
                <span class="profile-sheet__meter-fill profile-sheet__meter-fill--exp" :style="{ width: expPercent + '%' }"></span>
              </div>
              <p class="profile-sheet__note">{{ profile.className }} {{ $cheatT('· Total EXP:') }} {{ profile.exp.current }}</p>
            </div>
          </section>

          <section class="profile-sheet__section" :aria-labelledby="titleId + '-attributes'">
            <h3 :id="titleId + '-attributes'" class="profile-sheet__section-title">{{ $cheatT('Attributes') }}</h3>
            <dl class="profile-sheet__stats">
              <div v-for="attribute in profile.attributes" :key="attribute.id" class="profile-sheet__stat">
                <span class="profile-sheet__stat-icon" aria-hidden="true"><v-icon x-small>{{ attribute.icon }}</v-icon></span>
                <dt>{{ attribute.name }}</dt>
                <dd>{{ attribute.value }}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div class="profile-sheet__column">
          <section class="profile-sheet__section" :aria-labelledby="titleId + '-equipment'">
            <h3 :id="titleId + '-equipment'" class="profile-sheet__section-title">{{ $cheatT('Equipment') }}</h3>
            <ul class="profile-sheet__equipment">
              <li v-for="slot in profile.equipment" :key="slot.index" :class="{ 'is-empty': slot.empty }">
                <game-asset v-if="!slot.empty && slot.kind" :kind="slot.kind" :record-id="slot.itemId" :label="slot.name" :size="24" :navigate="false" aria-hidden="true"/>
                <span v-else class="profile-sheet__equipment-empty" aria-hidden="true">·</span>
                <span class="profile-sheet__equipment-slot">{{ slot.slot }}</span>
                <span class="profile-sheet__equipment-name">{{ slot.name }}</span>
              </li>
              <li v-if="!profile.equipment.length" class="is-empty">
                <span class="profile-sheet__equipment-empty" aria-hidden="true">·</span>
                <span class="profile-sheet__equipment-name">{{ $cheatT('No equipment slots') }}</span>
              </li>
            </ul>
          </section>

          <section class="profile-sheet__section" :aria-labelledby="titleId + '-skills'">
            <h3 :id="titleId + '-skills'" class="profile-sheet__section-title">{{ $cheatT('Skills ·') }} {{ profile.skills.length }}</h3>
            <div class="profile-sheet__pills">
              <span v-for="skill in profile.skills" :key="skill.id" class="profile-sheet__pill">
                <game-asset kind="skill" :record-id="skill.id" :label="skill.name" :size="18" :navigate="false" aria-hidden="true"/>
                <span>{{ skill.name }}</span>
              </span>
              <span v-if="!profile.skills.length" class="profile-sheet__note">{{ $cheatT('No learned skills.') }}</span>
            </div>
          </section>

          <section class="profile-sheet__section" :aria-labelledby="titleId + '-states'">
            <h3 :id="titleId + '-states'" class="profile-sheet__section-title">{{ $cheatT('Active states ·') }} {{ profile.states.length }}</h3>
            <div class="profile-sheet__pills">
              <span v-for="state in profile.states" :key="state.id" class="profile-sheet__pill profile-sheet__pill--state">
                <game-asset kind="state" :record-id="state.id" :label="state.name" :size="18" :navigate="false" aria-hidden="true"/>
                <span>{{ state.name }}</span>
              </span>
              <span v-if="!profile.states.length" class="profile-sheet__note">{{ $cheatT('No active states.') }}</span>
            </div>
          </section>
        </div>
      </div>

      <section class="profile-sheet__traits" :aria-labelledby="titleId + '-traits'">
        <h3 :id="titleId + '-traits'" class="profile-sheet__section-title">{{ $cheatT('Traits ·') }} {{ profile.traits.length }}</h3>
        <dl v-if="profile.traits.length" class="profile-sheet__trait-list">
          <div v-for="row in profile.traits" :key="row.id" class="profile-sheet__trait">
            <dt>{{ $cheatT(row.label) }}</dt>
            <dd>
              <span v-for="(item, index) in row.items" :key="index" class="profile-sheet__trait-item">
                <game-asset v-if="traitIcon(row, index).kind" :kind="traitIcon(row, index).kind" :record-id="traitIcon(row, index).id" :label="item" :size="14" :navigate="false" aria-hidden="true"/>
                <v-icon v-else-if="traitIcon(row, index).icon" x-small aria-hidden="true">{{ traitIcon(row, index).icon }}</v-icon>
                <span v-else class="profile-sheet__trait-dot" aria-hidden="true"></span>
                <span>{{ item }}</span>
              </span>
            </dd>
          </div>
        </dl>
        <p v-else class="profile-sheet__note">{{ $cheatT('No traits from the actor, class, equipment or active states.') }}</p>
      </section>
    </div>

    <div class="profile-sheet__footer">
      <span class="profile-sheet__note">{{ $cheatT('Read-only summary · Edit values in the Actors panel.') }}</span>
      <v-btn text small @click="close">{{ $cheatT('Close') }}</v-btn>
    </div>
  </v-card>
</v-dialog>
  `,
};
