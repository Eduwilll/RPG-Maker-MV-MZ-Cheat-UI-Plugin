// @ts-check

/**
 * The single fixed-position card layer. It owns viewport clamping, outside
 * clicks, Escape, focus return and the flip state, so anchors stay tiny.
 */

import TcgCard from "./TcgCard.js";
import { getGameWindow } from "../js/runtime/FeatureRuntime.js";
import { readTcgCard } from "../js/ui/TcgCardData.js";
import {
  cancelTcgCardClose,
  closeTcgCard,
  flipTcgCard,
  scheduleTcgCardClose,
  setTcgCardSide,
  subscribeTcgCard,
} from "../js/ui/TcgCardController.js";

const VIEWPORT_PADDING = 10;
const ANCHOR_GAP = 10;

export default {
  name: "TcgCardLayer",
  components: { TcgCard },
  data() {
    return {
      card: null,
      side: "front",
      pinned: false,
      closing: false,
      style: { left: "0px", top: "0px" },
    };
  },
  computed: {
    cardHeight() {
      if (!this.card) return "500px";
      const details =
        (this.card.badges ? this.card.badges.length : 0) +
        (this.card.facts ? this.card.facts.length : 0);
      if (details >= 9) return "500px";
      if (details >= 5) return "476px";
      return "440px";
    },
  },
  created() {
    this._openedAt = 0;
    this._focusBaseline = 0;
    this._anchor = null;
    this._listening = false;
    this._unsubscribe = subscribeTcgCard(this.applyState);
  },
  beforeDestroy() {
    if (this._unsubscribe) this._unsubscribe();
    if (this._positionTimer) clearTimeout(this._positionTimer);
    this.detachWindowListeners();
  },
  methods: {
    applyState(next) {
      if (!next) {
        this.card = null;
        this._anchor = null;
        if (this._positionTimer) clearTimeout(this._positionTimer);
        this._positionTimer = null;
        this.detachWindowListeners();
        return;
      }
      const card = readTcgCard(getGameWindow(), next.kind, next.recordId);
      if (!card) {
        closeTcgCard();
        return;
      }
      this.card = card;
      this.side = next.side;
      this.pinned = next.pinned;
      this.closing = next.closing;
      this._anchor = next.anchor;
      this.attachWindowListeners();
      this.$nextTick(() => {
        this.position();
        // Fonts, artwork and the flip deck settle a frame after mount; clamp
        // once more so the card can never end up half off-screen.
        if (this._positionTimer) clearTimeout(this._positionTimer);
        this._positionTimer = setTimeout(() => {
          this._positionTimer = null;
          this.position();
        }, 240);
        if (next.openedAt !== this._openedAt) {
          this._openedAt = next.openedAt;
          this._focusBaseline = next.focusToken;
        } else if (next.focusToken > this._focusBaseline) {
          this._focusBaseline = next.focusToken;
          this.focusCard();
        }
      });
    },
    attachWindowListeners() {
      if (this._listening) return;
      this._listening = true;
      this._onViewport = () => this.position();
      this._onKeyDown = (event) => {
        if (event.keyCode !== 27 && event.key !== "Escape") return;
        event.stopPropagation();
        event.preventDefault();
        this.closeAndRestore();
      };
      this._onPointerDown = (event) => {
        if (!this.$el) return;
        if (this.$el.contains(event.target)) return;
        if (this._anchor && this._anchor.contains(event.target)) return;
        this.closeAndRestore();
      };
      window.addEventListener("resize", this._onViewport);
      window.addEventListener("scroll", this._onViewport, true);
      window.addEventListener("keydown", this._onKeyDown, true);
      document.addEventListener("pointerdown", this._onPointerDown, true);
    },
    detachWindowListeners() {
      if (!this._listening) return;
      this._listening = false;
      window.removeEventListener("resize", this._onViewport);
      window.removeEventListener("scroll", this._onViewport, true);
      window.removeEventListener("keydown", this._onKeyDown, true);
      document.removeEventListener("pointerdown", this._onPointerDown, true);
    },
    position() {
      if (!this.card || !this.$el) return;
      const viewportWidth =
        window.innerWidth || document.documentElement.clientWidth;
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight;
      const width = this.$el.offsetWidth || 360;
      const height = this.$el.offsetHeight || 470;
      const anchor = this._anchor;
      let rect = null;
      if (anchor && anchor.getBoundingClientRect) {
        rect = anchor.getBoundingClientRect();
      }
      if (!rect || (!rect.width && !rect.height)) {
        rect = {
          left: viewportWidth / 2,
          right: viewportWidth / 2,
          top: viewportHeight / 2,
          bottom: viewportHeight / 2,
          width: 0,
        };
      }
      let left;
      if (rect.right + ANCHOR_GAP + width <= viewportWidth - VIEWPORT_PADDING) {
        left = rect.right + ANCHOR_GAP;
      } else if (rect.left - ANCHOR_GAP - width >= VIEWPORT_PADDING) {
        left = rect.left - ANCHOR_GAP - width;
      } else {
        left = rect.left + rect.width / 2 - width / 2;
      }
      left = Math.max(
        VIEWPORT_PADDING,
        Math.min(left, viewportWidth - VIEWPORT_PADDING - width),
      );
      let top = rect.top - 6;
      if (top + height > viewportHeight - VIEWPORT_PADDING) {
        top = viewportHeight - VIEWPORT_PADDING - height;
      }
      if (top < VIEWPORT_PADDING) top = VIEWPORT_PADDING;

      // A transformed ancestor (the preview stage does this) makes fixed
      // positioning relative to that box, not the viewport. Correct by the
      // measured delta so the card always lands at viewport coordinates.
      const current = this.$el.getBoundingClientRect();
      const appliedLeft = parseFloat(this.style.left) || 0;
      const appliedTop = parseFloat(this.style.top) || 0;
      const deltaLeft = current.left - appliedLeft;
      const deltaTop = current.top - appliedTop;
      this.style = {
        left: Math.round(left - deltaLeft) + "px",
        top: Math.round(top - deltaTop) + "px",
      };
    },
    focusCard() {
      if (this.$refs.card) this.$refs.card.focusCard();
    },
    restoreFocus() {
      if (!this._anchor || !this._anchor.focus) return;
      const active = document.activeElement;
      if (active && this.$el && this.$el.contains(active)) {
        try {
          this._anchor.focus();
        } catch (error) {
          // The anchor may have been removed while the card was open.
        }
      }
    },
    closeAndRestore() {
      const active = document.activeElement;
      const hadFocus = !!(active && this.$el && this.$el.contains(active));
      closeTcgCard();
      if (hadFocus) this.restoreFocus();
    },
    keepOpen() {
      cancelTcgCardClose();
    },
    onPointerLeave() {
      if (!this.pinned) scheduleTcgCardClose(180);
    },
    onFocusOut(event) {
      if (!this.pinned) return;
      if (
        event &&
        event.relatedTarget &&
        this.$el.contains(event.relatedTarget)
      )
        return;
      scheduleTcgCardClose(120);
    },
    flipCard() {
      flipTcgCard();
      this.position();
    },
    showSide(side) {
      setTcgCardSide(side);
      this.$nextTick(() => this.position());
    },
    closeCard() {
      this.closeAndRestore();
    },
  },
  watch: {
    side() {
      this.$nextTick(() => this.position());
    },
  },
  template: `<div
    v-if="card"
    class="tcg-card-layer"
    :class="{ 'is-closing': closing, 'is-pinned': pinned }"
    :style="[style, { '--tcg-card-height': cardHeight }]"
    role="dialog"
    aria-modal="false"
    :aria-label="$cheatT('Trading card: ') + card.title"
    @mouseenter="keepOpen"
    @mouseleave="onPointerLeave"
    @focusout="onFocusOut"
  >
    <tcg-card ref="card" :card="card" :side="side" @flip="flipCard" @side="showSide" @close="closeCard"/>
  </div>`,
};
