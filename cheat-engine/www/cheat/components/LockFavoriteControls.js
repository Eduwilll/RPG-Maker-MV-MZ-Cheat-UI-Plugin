import {
  getFeatureRuntime,
  getGameWindow,
} from "../js/runtime/FeatureRuntime.js";
export default {
  name: "LockFavoriteControls",
  inject: { cheatRuntime: { default: null } },
  props: { target: Object, value: { default: null } },
  data() {
    return { locked: false, favorite: false, error: "", confirmDeath: false };
  },
  mounted() {
    this.refresh();
  },
  watch: {
    target: {
      deep: true,
      handler() {
        this.refresh();
      },
    },
  },
  template: `<span class="d-inline-flex align-center cheat-lock-controls"><v-btn icon x-small :color="favorite ? 'warning' : undefined" :title="favorite ? $cheatT('Remove favorite') : $cheatT('Favorite (keep at top)')" :aria-label="favorite ? $cheatT('Remove favorite') : $cheatT('Add to favorites')" :aria-pressed="favorite ? 'true' : 'false'" @click.stop="toggleFavorite"><v-icon small>{{ favorite ? 'mdi-star' : 'mdi-star-outline' }}</v-icon></v-btn><v-btn icon x-small :color="locked ? 'error' : undefined" :title="locked ? $cheatT('Unlock value') : $cheatT('Lock this value')" :aria-label="locked ? $cheatT('Unlock value') : $cheatT('Lock this value')" :aria-pressed="locked ? 'true' : 'false'" @click.stop="toggleLock"><v-icon small>{{ locked ? 'mdi-lock' : 'mdi-lock-open-outline' }}</v-icon></v-btn><v-tooltip v-if="error" bottom><template v-slot:activator="{on}"><v-icon small color="error" v-on="on">mdi-alert-circle</v-icon></template><span>{{error}}</span></v-tooltip><v-dialog v-model="confirmDeath" max-width="360"><v-card><v-card-title class="pb-0">{{ $cheatT('Lock the death state?') }}</v-card-title><v-card-text class="pt-3">{{ $cheatT('Locking the death state can keep an actor dead or prevent normal recovery. Continue?') }}</v-card-text><v-card-actions><v-btn text @click="confirmDeath=false">{{ $cheatT('Cancel') }}</v-btn><v-btn text color="error" @click="applyLock">{{ $cheatT('Lock') }}</v-btn></v-card-actions></v-card></v-dialog></span>`,
  methods: {
    refresh() {
      const runtime = this.cheatRuntime || getFeatureRuntime();
      if (runtime && this.target) {
        this.locked = runtime.locks.isLocked(this.target);
        this.favorite = runtime.locks.isFavorite(this.target);
      }
    },
    toggleFavorite() {
      try {
        const runtime = this.cheatRuntime || getFeatureRuntime();
        runtime.locks.setFavorite(this.target, !this.favorite);
        this.changed();
      } catch (error) {
        this.error = error.message;
      }
    },
    toggleLock() {
      try {
        const runtime = this.cheatRuntime || getFeatureRuntime();
        const game = getGameWindow();
        const actor =
          this.target.kind === "state" && game.$gameActors
            ? game.$gameActors.actor(this.target.actorId)
            : null;
        if (this.locked) {
          runtime.locks.remove(this.target);
          this.changed();
        } else if (
          actor &&
          actor.deathStateId &&
          this.target.id === actor.deathStateId()
        ) {
          this.confirmDeath = true;
        } else this.applyLock();
      } catch (error) {
        this.error = error.message;
      }
    },
    applyLock() {
      this.confirmDeath = false;
      try {
        const runtime = this.cheatRuntime || getFeatureRuntime();
        const result = runtime.locks.set(this.target, this.value);
        this.error = result.warning || "";
        this.changed();
      } catch (error) {
        this.error = error.message;
      }
    },
    changed() {
      this.refresh();
      this.$emit("change");
    },
  },
};
