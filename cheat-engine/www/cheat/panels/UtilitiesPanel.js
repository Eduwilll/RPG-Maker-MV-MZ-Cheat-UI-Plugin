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
            <div class="cheat-panel__title">Utilities</div>
            <div class="cheat-panel__meta">{{ gameReady ? 'Live picture, screen, audio and timer controls' : 'Waiting for a game session' }}</div>
        </div>
        <v-btn
            small
            text
            title="Reload utilities from the game"
            aria-label="Reload utilities from the game"
            @click="refresh">
            <v-icon left small>mdi-refresh</v-icon>
            Refresh
        </v-btn>
    </div>

    <v-alert v-if="!gameReady" dense text type="info" class="mb-3">
        Start or load a game to use these utilities.
    </v-alert>
    <v-alert v-if="error" dense text type="error" class="mb-3">{{ error }}</v-alert>

    <section data-feature="pictures" class="cheat-section">
        <div class="cheat-section__title">Pictures</div>
        <p class="caption cheat-muted mb-2">Map and battle pictures are listed separately. Erasing a picture removes it immediately; the event that showed it does not run again.</p>
        <p v-if="!pictures.length" class="caption cheat-muted">No pictures are showing.</p>
        <div v-for="picture in pictures" :key="picture.realId" class="cheat-row">
            <v-icon small class="mr-2">mdi-image</v-icon>
            <div class="cheat-row__main">
                <div class="body-2 cheat-break-word">{{ picture.name }}</div>
                <div class="caption cheat-muted">
                    {{ picture.battle ? 'Battle' : 'Map' }} #{{ picture.id }} &middot; {{ picture.originLabel }} &middot; {{ picture.x }}, {{ picture.y }} &middot; {{ picture.opacityPercent }}%
                </div>
            </div>
            <v-btn
                icon
                x-small
                title="Erase this picture"
                :aria-label="'Erase ' + picture.name"
                @click="erase(picture)">
                <v-icon small>mdi-delete</v-icon>
            </v-btn>
        </div>
        <div class="cheat-actions mt-2">
            <v-btn small outlined :disabled="!gameReady || !pictures.length" @click="eraseAll">
                <v-icon left small>mdi-delete</v-icon>
                Erase all pictures
            </v-btn>
        </div>
    </section>

    <section data-feature="screen-effects" class="cheat-section">
        <div class="cheat-section__title">Screen effects</div>
        <p class="caption cheat-muted mb-2">Clear a fade, tone, flash, shake or weather effect without waiting for the event to finish.</p>
        <div class="cheat-actions">
            <v-btn small outlined :disabled="!gameReady" title="Clear fade" @click="clearEffect('fade')">Fade</v-btn>
            <v-btn small outlined :disabled="!gameReady" title="Clear tone" @click="clearEffect('tone')">Tone</v-btn>
            <v-btn small outlined :disabled="!gameReady" title="Clear flash" @click="clearEffect('flash')">Flash</v-btn>
            <v-btn small outlined :disabled="!gameReady" title="Clear shake" @click="clearEffect('shake')">Shake</v-btn>
            <v-btn small outlined :disabled="!gameReady" title="Clear weather" @click="clearEffect('weather')">Weather</v-btn>
            <v-btn small outlined :disabled="!gameReady" title="Clear every screen effect" @click="clearEffects">Clear all</v-btn>
        </div>
    </section>

    <section data-feature="audio" class="cheat-section">
        <div class="cheat-section__title">Audio</div>
        <p class="caption cheat-muted mb-2">Stop a channel or silence everything that is currently playing.</p>
        <div v-for="channel in audioChannels" :key="channel.id" class="cheat-row">
            <div class="cheat-row__main">
                <div class="body-2">{{ channel.label }}</div>
                <div class="caption cheat-muted cheat-break-word">{{ channel.name || 'Not playing' }}</div>
            </div>
            <v-btn small text :disabled="!channel.name" @click="stopAudio(channel.id)">Stop</v-btn>
        </div>
        <div class="cheat-row">
            <div class="cheat-row__main">
                <div class="body-2">Sound effects</div>
                <div class="caption cheat-muted">{{ seCount }} playing</div>
            </div>
            <v-btn small text :disabled="!seCount" @click="stopAudio('se')">Stop</v-btn>
        </div>
        <div class="cheat-actions mt-2">
            <v-btn small outlined :disabled="!gameReady" @click="stopAudio('all')">
                <v-icon left small>mdi-close</v-icon>
                Stop all audio
            </v-btn>
        </div>
    </section>

    <section data-feature="timer" class="cheat-section">
        <div class="cheat-section__title">Game Timer</div>
        <div class="caption cheat-muted mb-2">Current: {{ timerSeconds }} seconds, {{ timerWorking ? 'running' : 'stopped' }}</div>
        <div class="cheat-inline">
            <v-text-field
                v-model.number="seconds"
                type="number"
                min="0"
                max="35791394"
                label="Seconds"
                dense
                outlined
                hide-details
                class="cheat-field-max130"
                @keydown.stop />
            <v-checkbox
                v-model="timerRunning"
                label="Running"
                dense
                hide-details
                class="mt-0" />
            <v-btn small text :disabled="!gameReady" @click="setTimer">Set timer</v-btn>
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
