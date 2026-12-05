import GameAsset from "./GameAsset.js";

export default {
  name: "EnemyProfileDialog",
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
      return "enemy-profile-title-" + (this.profile ? this.profile.id : "none");
    },
  },
  methods: {
    close() {
      this.$emit("input", false);
    },
    labelDialog() {
      if (!this.$el || !this.$el.querySelector) return;
      var content = this.$el.querySelector('[role="dialog"]');
      if (content) content.setAttribute("aria-labelledby", this.titleId);
    },
  },
  template: `
<v-dialog :value="value" @input="$emit('input', $event)" max-width="820" scrollable>
  <v-card v-if="profile" class="profile-sheet profile-sheet--enemy" role="document" :aria-labelledby="titleId">
    <div class="profile-sheet__header">
      <div class="profile-sheet__art" aria-label="Enemy artwork">
        <figure v-if="profile.art.battler" class="profile-sheet__art-frame profile-sheet__art-frame--battler">
          <game-asset kind="enemy" :record-id="profile.id" :label="profile.name + ' battler'" :size="128" :navigate="false" aria-hidden="true"/>
          <figcaption>Battler</figcaption>
        </figure>
      </div>
      <div class="profile-sheet__identity">
        <p class="profile-sheet__eyebrow">Enemy profile · Enemy #{{ profile.id }}</p>
        <h2 :id="titleId" class="profile-sheet__name">{{ profile.name }}</h2>
        <div class="profile-sheet__tags">
          <span class="profile-sheet__tag">EXP {{ profile.exp }}</span>
          <span class="profile-sheet__tag">Gold {{ profile.gold }}</span>
          <span class="profile-sheet__tag">{{ profile.actions.length }} actions</span>
          <span class="profile-sheet__tag">{{ profile.drops.length }} drops</span>
        </div>
      </div>
      <button type="button" class="cheat-icon-button profile-sheet__close" title="Close enemy profile" aria-label="Close enemy profile" @click="close">
        <v-icon small>mdi-close</v-icon>
      </button>
    </div>

    <div class="profile-sheet__body">
      <section class="profile-sheet__bio" :aria-labelledby="titleId + '-bio'">
        <h3 :id="titleId + '-bio'" class="profile-sheet__section-title">Description</h3>
        <p>{{ profile.description || 'No description recorded.' }}</p>
      </section>

      <div class="profile-sheet__grid">
        <div class="profile-sheet__column">
          <section class="profile-sheet__section" :aria-labelledby="titleId + '-rewards'">
            <h3 :id="titleId + '-rewards'" class="profile-sheet__section-title">Rewards</h3>
            <dl class="profile-sheet__stats profile-sheet__stats--rewards">
              <div class="profile-sheet__stat">
                <dt>EXP</dt>
                <dd>{{ profile.exp }}</dd>
              </div>
              <div class="profile-sheet__stat">
                <dt>Gold</dt>
                <dd>{{ profile.gold }}</dd>
              </div>
            </dl>
          </section>

          <section class="profile-sheet__section" :aria-labelledby="titleId + '-attributes'">
            <h3 :id="titleId + '-attributes'" class="profile-sheet__section-title">Attributes</h3>
            <dl v-if="profile.attributes.length" class="profile-sheet__stats">
              <div v-for="attribute in profile.attributes" :key="attribute.id" class="profile-sheet__stat">
                <dt>{{ attribute.name }}</dt>
                <dd>{{ attribute.value }}</dd>
              </div>
            </dl>
            <p v-else class="profile-sheet__note">No base parameters recorded.</p>
          </section>
        </div>

        <div class="profile-sheet__column">
          <section class="profile-sheet__section" :aria-labelledby="titleId + '-actions'">
            <h3 :id="titleId + '-actions'" class="profile-sheet__section-title">Actions · {{ profile.actions.length }}</h3>
            <ul v-if="profile.actions.length" class="profile-sheet__list">
              <li v-for="action in profile.actions" :key="action.index">
                <game-asset kind="skill" :record-id="action.skillId" :label="action.name" :size="22" :navigate="false" aria-hidden="true"/>
                <span class="profile-sheet__list-name">{{ action.name }}</span>
                <span class="profile-sheet__list-detail">{{ action.condition }} · Rating {{ action.rating }}</span>
              </li>
            </ul>
            <p v-else class="profile-sheet__note">No actions configured.</p>
          </section>

          <section class="profile-sheet__section" :aria-labelledby="titleId + '-drops'">
            <h3 :id="titleId + '-drops'" class="profile-sheet__section-title">Drops · {{ profile.drops.length }}</h3>
            <ul v-if="profile.drops.length" class="profile-sheet__list">
              <li v-for="drop in profile.drops" :key="drop.index">
                <game-asset :kind="drop.kind" :record-id="drop.itemId" :label="drop.name" :size="22" :navigate="false" aria-hidden="true"/>
                <span class="profile-sheet__list-name">{{ drop.name }}</span>
                <span class="profile-sheet__list-detail">{{ drop.chanceText }}</span>
              </li>
            </ul>
            <p v-else class="profile-sheet__note">No drops configured.</p>
          </section>
        </div>
      </div>

      <section class="profile-sheet__traits" :aria-labelledby="titleId + '-traits'">
        <h3 :id="titleId + '-traits'" class="profile-sheet__section-title">Traits · {{ profile.traits.length }}</h3>
        <dl v-if="profile.traits.length" class="profile-sheet__trait-list">
          <div v-for="row in profile.traits" :key="row.id" class="profile-sheet__trait">
            <dt>{{ row.label }}</dt>
            <dd>
              <span v-for="(item, index) in row.items" :key="index" class="profile-sheet__trait-item">{{ item }}</span>
            </dd>
          </div>
        </dl>
        <p v-else class="profile-sheet__note">No traits on this enemy record.</p>
      </section>
    </div>

    <div class="profile-sheet__footer">
      <span class="profile-sheet__note">Read-only summary · Edit values in the Enemy records panel.</span>
      <v-btn text small @click="close">Close</v-btn>
    </div>
  </v-card>
</v-dialog>
  `,
};
