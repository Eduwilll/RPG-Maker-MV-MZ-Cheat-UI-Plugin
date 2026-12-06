// @ts-check

/**
 * Hover/focus anchor for a TCG card. It renders only the trigger; the card
 * itself lives in the single TcgCardLayer mounted by MainComponent.
 */

import GameAsset from "./GameAsset.js";
import {
  cancelTcgCardClose,
  closeTcgCard,
  focusTcgCard,
  isTcgCardPinned,
  openTcgCard,
  scheduleTcgCardClose,
} from "../js/ui/TcgCardController.js";

const HOVER_OPEN_DELAY = 150;
const HOVER_CLOSE_DELAY = 160;

export default {
  name: "TcgCardTooltip",
  components: { GameAsset },
  props: { kind: String, recordId: Number, label: String },
  data() {
    return { openTimer: null };
  },
  computed: {
    ariaLabel() {
      var noun = {
        item: "item",
        weapon: "weapon",
        armor: "armor",
        skill: "skill",
        class: "class",
      }[this.kind];
      return (
        "Show " +
        (noun || "database") +
        " card for " +
        (this.label || "#" + this.recordId)
      );
    },
  },
  beforeDestroy() {
    this.cancelOpen();
  },
  methods: {
    cancelOpen() {
      if (this.openTimer) clearTimeout(this.openTimer);
      this.openTimer = null;
    },
    scheduleOpen() {
      this.cancelOpen();
      cancelTcgCardClose();
      this.openTimer = setTimeout(() => {
        this.openTimer = null;
        this.open(false);
      }, HOVER_OPEN_DELAY);
    },
    open(pinned) {
      this.cancelOpen();
      openTcgCard({
        kind: this.kind,
        recordId: this.recordId,
        label: this.label,
        anchor: this.$el,
        pinned: pinned,
      });
    },
    openPinned() {
      this.open(true);
      focusTcgCard();
    },
    onPointerLeave() {
      this.cancelOpen();
      if (!isTcgCardPinned()) scheduleTcgCardClose(HOVER_CLOSE_DELAY);
    },
    onFocus(event) {
      // Returning focus from the card (Escape, outside click) must not reopen
      // it; only focus arriving from elsewhere should show the card.
      const related = event && event.relatedTarget;
      if (
        related &&
        related.closest &&
        related.closest(".tcg-card-layer")
      )
        return;
      this.open(false);
    },
    onBlur() {
      this.cancelOpen();
      if (!isTcgCardPinned()) scheduleTcgCardClose(HOVER_CLOSE_DELAY);
    },
    closeNow() {
      this.cancelOpen();
      closeTcgCard();
    },
  },
  template: `<span
    ref="anchor"
    class="database-detail-label tcg-card-anchor"
    tabindex="0"
    aria-haspopup="dialog"
    :aria-label="ariaLabel"
    @mouseenter="scheduleOpen"
    @mouseleave="onPointerLeave"
    @focus="onFocus"
    @blur="onBlur"
    @click.stop="openPinned"
    @keydown.enter.stop.prevent="openPinned"
    @keydown.space.stop.prevent="openPinned"
    @keydown.esc.stop.prevent="closeNow"
  >
    <game-asset v-if="kind !== 'class'" :kind="kind" :record-id="recordId" :label="label" :size="20" :navigate="false"/>
    <slot>{{ label }}</slot>
  </span>`,
};
