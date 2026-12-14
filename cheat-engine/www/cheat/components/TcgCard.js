// @ts-check

/**
 * Presentational trading card. It receives only the detached view model from
 * TcgCardData.readTcgCard, so it has no game state and no database access.
 */

import GameAsset from "./GameAsset.js";

export default {
  name: "TcgCard",
  components: { GameAsset },
  props: {
    card: { type: Object, required: true },
    side: { type: String, default: "front" },
  },
  computed: {
    flipped() {
      return this.side === "back";
    },
    monogram() {
      var words = String(this.card.title || "")
        .replace(/[[\](){}]/g, " ")
        .split(/\s+/)
        .filter(Boolean);
      if (!words.length) return "#";
      var first = words[0].charAt(0);
      var second = words.length > 1 ? words[1].charAt(0) : "";
      return (first + second).toUpperCase();
    },
    rarityClass() {
      return this.card.rarity
        ? " tcg-card--rarity-" + this.card.rarity.key
        : "";
    },
    foilClass() {
      return this.card.rarity && this.card.rarity.foil ? " tcg-card--foil" : "";
    },
    footerFacts() {
      return (this.card.footer || [])
        .map((fact) => this.$cheatT(fact))
        .join(" · ");
    },
    stats() {
      return this.card.stats || [];
    },
    badges() {
      return this.card.badges || [];
    },
    facts() {
      return this.card.facts || [];
    },
  },
  methods: {
    onKeydown(event) {
      // Only the card surface itself owns the flip shortcuts; buttons keep
      // their native Enter/Space activation instead of double-flipping.
      if (event.target !== this.$refs.root) return;
      const key = event.key;
      if (key === "Enter" || key === " " || key === "Spacebar") {
        event.preventDefault();
        this.requestFlip();
      } else if (key === "ArrowLeft") {
        event.preventDefault();
        this.showFront();
      } else if (key === "ArrowRight") {
        event.preventDefault();
        this.showBack();
      }
    },
    requestFlip() {
      this.$emit("flip");
    },
    showFront() {
      if (this.flipped) this.$emit("side", "front");
    },
    showBack() {
      if (!this.flipped) this.$emit("side", "back");
    },
    focusCard() {
      if (this.$refs.root) this.$refs.root.focus();
    },
  },
  template: `<article
    ref="root"
    class="tcg-card"
    :class="['tcg-card--' + card.accent, rarityClass, foilClass, { 'is-flipped': flipped }]"
    role="group"
    tabindex="0"
    :aria-label="card.eyebrow + ': ' + card.title + $cheatT('. Trading card.')"
    @keydown="onKeydown"
  >
    <div class="tcg-card__deck">
      <section class="tcg-card__face tcg-card__front" :class="{ 'has-details': badges.length || facts.length }" :aria-hidden="flipped ? 'true' : 'false'" @click.stop="requestFlip">
        <div class="tcg-card__sheen" aria-hidden="true"></div>
        <span class="tcg-card__watermark" aria-hidden="true">{{ monogram }}</span>
        <header class="tcg-card__head">
          <div class="tcg-card__eyebrow">{{ $cheatT(card.eyebrow) }}</div>
          <span v-if="card.rarity" class="tcg-card__rarity" :data-rarity="card.rarity.key">{{ $cheatT(card.rarity.label) }}</span>
          <span v-else-if="card.accentLabel" class="tcg-card__rarity tcg-card__rarity--plain">{{ $cheatT(card.accentLabel) }}</span>
        </header>

        <div class="tcg-card__identity">
          <div class="tcg-card__art" :class="{ 'tcg-card__art--emblem': card.kind === 'class' }">
            <game-asset v-if="card.kind !== 'class'" :kind="card.kind" :record-id="card.id" :label="card.title" :size="58" :navigate="false"/>
            <span v-else class="tcg-card__monogram" aria-hidden="true">{{ monogram }}</span>
          </div>
          <div class="tcg-card__heading">
            <h3 class="tcg-card__name" :id="'tcg-card-title-' + card.id">{{ card.title }}</h3>
            <p class="tcg-card__subtitle">{{ $cheatT(card.category) }}</p>
          </div>
        </div>

        <div v-if="stats.length" class="tcg-card__stats">
          <div v-for="stat in stats" :key="stat.label" class="tcg-card__stat" :class="'tcg-card__stat--' + stat.tone">
            <span class="tcg-card__stat-label">{{ $cheatT(stat.label) }}</span>
            <strong class="tcg-card__stat-value">{{ stat.value }}</strong>
          </div>
        </div>

        <p v-if="card.description" class="tcg-card__flavor">{{ card.description }}</p>
        <p v-else class="tcg-card__flavor tcg-card__flavor--empty">{{ $cheatT('No description recorded for this entry.') }}</p>
        <div v-if="badges.length" class="tcg-card__mini-title">{{ $cheatT('Traits & effects') }}</div>
        <div v-if="badges.length" class="tcg-card__badges" :aria-label="$cheatT('Traits and effects')">
          <span v-for="(badge, index) in badges" :key="index" class="tcg-card__badge" :class="'tcg-card__badge--' + badge.tone">
            <game-asset v-if="badge.stateId" kind="state" :record-id="badge.stateId" :label="badge.label" :size="16" :navigate="false"/>
            <game-asset v-else-if="badge.skillId" kind="skill" :record-id="badge.skillId" :label="badge.label" :size="16" :navigate="false"/>
            <v-icon v-else-if="badge.icon" small :class="{ 'is-down': badge.down }" aria-hidden="true">{{ badge.icon }}</v-icon>
            <span v-else class="tcg-card__badge-dot" aria-hidden="true"></span>
            <span class="tcg-card__badge-label">{{ $cheatT(badge.label) }}</span>
          </span>
        </div>
        <div v-if="facts.length" class="tcg-card__mini-title">{{ $cheatT('Quick facts') }}</div>
        <div v-if="facts.length" class="tcg-card__facts">
          <div v-for="fact in facts" :key="fact.label" class="tcg-card__fact">
            <span>{{ $cheatT(fact.label) }}</span><strong>{{ fact.value }}</strong>
          </div>
        </div>
        <div class="tcg-card__grow" aria-hidden="true"></div>

        <footer class="tcg-card__foot">
          <span class="tcg-card__serial">{{ card.serial }}</span>
          <span v-if="footerFacts" class="tcg-card__footer-facts">{{ footerFacts }}</span>
        </footer>
      </section>

      <section class="tcg-card__face tcg-card__back" :aria-hidden="flipped ? 'false' : 'true'">
        <div class="tcg-card__sheen" aria-hidden="true"></div>
        <span class="tcg-card__watermark tcg-card__watermark--back" aria-hidden="true">{{ monogram }}</span>
        <header class="tcg-card__head tcg-card__head--back">
          <div class="tcg-card__eyebrow">{{ $cheatT('Card reference ·') }} {{ $cheatT(card.category) }}</div>
          <strong class="tcg-card__back-title">{{ card.title }}</strong>
        </header>
        <div class="tcg-card__back-body">
          <div v-for="section in card.sections" :key="section.title" class="tcg-card__section">
            <h4 class="tcg-card__section-title">{{ $cheatT(section.title) }}</h4>
            <p v-if="section.text" class="tcg-card__section-text">{{ section.text }}</p>
            <dl class="tcg-card__rows">
              <template v-for="(row, index) in section.rows">
                <div :key="index" class="tcg-card__row">
                  <dt>{{ $cheatT(row.label) }}</dt>
                  <dd>{{ row.value }}</dd>
                </div>
              </template>
            </dl>
          </div>
          <p v-if="!card.sections.length" class="tcg-card__empty">{{ $cheatT('This record stores no further values.') }}</p>
        </div>
        <footer class="tcg-card__foot">
          <span class="tcg-card__serial">{{ card.serial }}</span>
        </footer>
      </section>
    </div>

    <div class="tcg-card__actions">
      <button type="button" class="tcg-card__flip" :aria-pressed="flipped ? 'true' : 'false'" @click.stop="requestFlip">
        <v-icon small aria-hidden="true">mdi-cached</v-icon>
        <span>{{ flipped ? $cheatT('Show front') : $cheatT('Show details') }}</span>
      </button>
      <span class="tcg-card__hint" aria-hidden="true">{{ $cheatT('Enter flips · Esc closes') }}</span>
    </div>
  </article>`,
};
