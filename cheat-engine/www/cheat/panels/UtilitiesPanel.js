import { getGameWindow } from "../js/runtime/FeatureRuntime.js";
import { applyPanelSnapshot } from "../js/panels/PanelGameState.js";
import { readUtilitiesState } from "../js/panels/utilities/UtilitiesPanelState.js";
import {
  clearScreenEffect,
  clearScreenEffects,
  eraseAllPictures,
  erasePicture,
  setGameTimer,
  stopAudio as stopAudioChannel,
} from "../js/panels/utilities/UtilitiesCommands.js";

export default {
  name: "UtilitiesPanel",

  template: `
<v-card flat class="cheat-panel">
    <div class="cheat-panel__head">
        <div>
            <div class="cheat-panel__title">{{ $cheatT('Utilities') }}</div>
            <div class="cheat-panel__meta">{{ gameReady ? $cheatT('Live picture, screen, audio and timer controls') : $cheatT('Waiting for a game session') }}</div>
        </div>
        <v-btn
            small
            text
            :title="$cheatT('Reload utilities from the game')"
            :aria-label="$cheatT('Reload utilities from the game')"
            @click="refresh">
            <v-icon left small>mdi-refresh</v-icon>
            {{ $cheatT('Refresh') }}
        </v-btn>
    </div>

    <v-alert v-if="!gameReady" dense text type="info" class="mb-3">
        {{ $cheatT('Start or load a game to use these utilities.') }}
    </v-alert>
    <v-alert v-if="error" dense text type="error" class="mb-3">{{ error }}</v-alert>

    <section data-feature="pictures" class="cheat-section">
        <div class="cheat-section__title">{{ $cheatT('Pictures') }}</div>
        <p class="caption cheat-muted mb-2">{{ $cheatT('Map and battle pictures are listed separately. Erasing a picture removes it immediately; the event that showed it does not run again.') }}</p>
        <p v-if="!pictures.length" class="caption cheat-muted">{{ $cheatT('No pictures are showing.') }}</p>
        <div v-for="picture in pictures" :key="picture.realId" class="cheat-row">
            <v-icon small class="mr-2">mdi-image</v-icon>
            <div class="cheat-row__main">
                <div class="body-2 cheat-break-word">{{ picture.name }}</div>
                <div class="caption cheat-muted">
                    {{ picture.battle ? $cheatT('Battle') : $cheatT('Map') }} #{{ picture.id }} &middot; {{ picture.originLabel }} &middot; {{ picture.x }}, {{ picture.y }} &middot; {{ picture.opacityPercent }}%
                </div>
            </div>
            <v-btn
                icon
                x-small
                :title="$cheatT('Erase this picture')"
                :aria-label="$cheatT('Erase ') + picture.name"
                @click="erase(picture)">
                <v-icon small>mdi-delete</v-icon>
            </v-btn>
        </div>
        <div class="cheat-actions mt-2">
            <v-btn small outlined :disabled="!gameReady || !pictures.length" @click="eraseAll">
                <v-icon left small>mdi-delete</v-icon>
                {{ $cheatT('Erase all pictures') }}
            </v-btn>
        </div>
    </section>

    <section data-feature="screen-effects" class="cheat-section">
        <div class="cheat-section__title">{{ $cheatT('Screen effects') }}</div>
        <p class="caption cheat-muted mb-2">{{ $cheatT('Clear a fade, tone, flash, shake or weather effect without waiting for the event to finish.') }}</p>
        <div class="cheat-actions">
            <v-btn small outlined :disabled="!gameReady" :title="$cheatT('Clear fade')" @click="clearEffect('fade')">{{ $cheatT('Fade') }}</v-btn>
            <v-btn small outlined :disabled="!gameReady" :title="$cheatT('Clear tone')" @click="clearEffect('tone')">{{ $cheatT('Tone') }}</v-btn>
            <v-btn small outlined :disabled="!gameReady" :title="$cheatT('Clear flash')" @click="clearEffect('flash')">{{ $cheatT('Flash') }}</v-btn>
            <v-btn small outlined :disabled="!gameReady" :title="$cheatT('Clear shake')" @click="clearEffect('shake')">{{ $cheatT('Shake') }}</v-btn>
            <v-btn small outlined :disabled="!gameReady" :title="$cheatT('Clear weather')" @click="clearEffect('weather')">{{ $cheatT('Weather') }}</v-btn>
            <v-btn small outlined :disabled="!gameReady" :title="$cheatT('Clear every screen effect')" @click="clearEffects">{{ $cheatT('Clear all') }}</v-btn>
        </div>
    </section>

    <section data-feature="audio" class="cheat-section">
        <div class="cheat-section__title">{{ $cheatT('Audio') }}</div>
        <p class="caption cheat-muted mb-2">{{ $cheatT('Stop a channel or silence everything that is currently playing.') }}</p>
        <div v-for="channel in audioChannels" :key="channel.id" class="cheat-row">
            <div class="cheat-row__main">
                <div class="body-2">{{ channel.label }}</div>
                <div class="caption cheat-muted cheat-break-word">{{ channel.name || $cheatT('Not playing') }}</div>
            </div>
            <v-btn small text :disabled="!channel.name" @click="stopAudio(channel.id)">{{ $cheatT('Stop') }}</v-btn>
        </div>
        <div class="cheat-row">
            <div class="cheat-row__main">
                <div class="body-2">{{ $cheatT('Sound effects') }}</div>
                <div class="caption cheat-muted">{{ seCount }} {{ $cheatT('playing') }}</div>
            </div>
            <v-btn small text :disabled="!seCount" @click="stopAudio('se')">{{ $cheatT('Stop') }}</v-btn>
        </div>
        <div class="cheat-actions mt-2">
            <v-btn small outlined :disabled="!gameReady" @click="stopAudio('all')">
                <v-icon left small>mdi-close</v-icon>
                {{ $cheatT('Stop all audio') }}
            </v-btn>
        </div>
    </section>

    <section data-feature="timer" class="cheat-section">
        <div class="cheat-section__title">{{ $cheatT('Game Timer') }}</div>
        <div class="caption cheat-muted mb-2">{{ $cheatT('Current:') }} {{ timerSeconds }} {{ $cheatT('seconds,') }} {{ timerWorking ? $cheatT('running') : $cheatT('stopped') }}</div>
        <div class="cheat-inline">
            <v-text-field
                v-model.number="seconds"
                type="number"
                min="0"
                max="35791394"
                :label="$cheatT('Seconds')"
                dense
                outlined
                hide-details
                class="cheat-field-max130"
                @keydown.stop />
            <v-checkbox
                v-model="timerRunning"
                :label="$cheatT('Running')"
                dense
                hide-details
                class="mt-0" />
            <v-btn small text :disabled="!gameReady" @click="setTimer">{{ $cheatT('Set timer') }}</v-btn>
        </div>
    </section>
</v-card>
    `,

  data() {
    return {
      gameReady: false,
      pictures: [],
      pictureSignature: "",
      timerSeconds: 0,
      timerWorking: false,
      timerRunning: true,
      seconds: 0,
      bgm: "",
      bgs: "",
      me: "",
      seCount: 0,
      error: "",
    };
  },

  computed: {
    audioChannels() {
      return [
        { id: "bgm", label: "BGM", name: this.bgm },
        { id: "bgs", label: "BGS", name: this.bgs },
        { id: "me", label: "ME", name: this.me },
      ];
    },
  },

  created() {
    this.refresh();
    this.timerRunning = this.timerWorking;
  },

  mounted() {
    this._timer = setInterval(this.refresh, 1000);
  },

  beforeDestroy() {
    clearInterval(this._timer);
  },

  methods: {
    refresh() {
      const snapshot = readUtilitiesState(getGameWindow());

      if (snapshot.pictureSignature !== this.pictureSignature) {
        this.pictureSignature = snapshot.pictureSignature;
        this.pictures = snapshot.pictures;
      }

      applyPanelSnapshot(this, {
        gameReady: snapshot.gameReady,
        timerSeconds: snapshot.timerSeconds,
        timerWorking: snapshot.timerWorking,
        bgm: snapshot.bgm,
        bgs: snapshot.bgs,
        me: snapshot.me,
        seCount: snapshot.seCount,
      });
    },

    run(action) {
      this.error = "";
      try {
        action(getGameWindow());
      } catch (error) {
        this.error = error && error.message ? error.message : String(error);
      }
      this.refresh();
    },

    erase(picture) {
      this.run((game) => erasePicture(game, picture.realId));
    },

    eraseAll() {
      this.run(eraseAllPictures);
    },

    clearEffect(effect) {
      this.run((game) => clearScreenEffect(game, effect));
    },

    clearEffects() {
      this.run(clearScreenEffects);
    },

    stopAudio(channel) {
      this.run((game) => stopAudioChannel(game, channel));
    },

    setTimer() {
      this.run((game) => {
        const result = setGameTimer(game, this.seconds, this.timerRunning);
        this.seconds = result.seconds;
      });
    },
  },
};
