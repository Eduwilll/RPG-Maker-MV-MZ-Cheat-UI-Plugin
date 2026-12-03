// @ts-check

const SCREEN_EFFECTS = Object.freeze({
  fade: { method: "clearFade", label: "Fade" },
  tone: { method: "clearTone", label: "Tone" },
  flash: { method: "clearFlash", label: "Flash" },
  shake: { method: "clearShake", label: "Shake" },
  weather: { method: "clearWeather", label: "Weather" },
});

const AUDIO_CHANNELS = Object.freeze({
  bgm: { method: "stopBgm", label: "BGM" },
  bgs: { method: "stopBgs", label: "BGS" },
  me: { method: "stopMe", label: "ME" },
  se: { method: "stopSe", label: "Sound effects" },
});

/**
 * Erase one picture from either the map or battle range.
 *
 * `Game_Screen.erasePicture` maps a display id through the current scene, so
 * it cannot target a battle picture while the map is active. In that case the
 * slot is cleared directly, which is what the engine's `clearPictures` does
 * for every slot anyway.
 *
 * @param {any} game game window that owns `$gameScreen`
 * @param {number} realId slot id in `$gameScreen._pictures` (1..max*2)
 * @returns {boolean}
 */
export function erasePicture(game, realId) {
  const screen = requirePictures(game);
  const max = maxPictures(screen);
  const id = Number(realId);

  if (!Number.isInteger(id) || id < 1 || id > max * 2) {
    throw new Error("Invalid picture id");
  }

  const battlePicture = id > max;
  const inBattle = isInBattle(game);

  if (battlePicture === inBattle && typeof screen.erasePicture === "function") {
    screen.erasePicture(battlePicture ? id - max : id);
  } else {
    screen._pictures[id] = null;
  }

  return true;
}

/**
 * @param {any} game
 * @returns {boolean}
 */
export function eraseAllPictures(game) {
  const screen = requireScreen(game);

  if (typeof screen.clearPictures === "function") {
    screen.clearPictures();
    return true;
  }

  if (!Array.isArray(screen._pictures)) {
    throw new Error("Pictures are unavailable");
  }

  for (let index = 0; index < screen._pictures.length; index += 1) {
    screen._pictures[index] = null;
  }
  return true;
}

/**
 * @param {any} game
 * @param {string} effect fade | tone | flash | shake | weather
 * @returns {boolean}
 */
export function clearScreenEffect(game, effect) {
  const entry = SCREEN_EFFECTS[effect];
  if (!entry) {
    throw new Error("Unknown screen effect");
  }

  const screen = requireScreen(game);
  if (typeof screen[entry.method] !== "function") {
    throw new Error(entry.label + " cannot be cleared");
  }

  screen[entry.method]();
  return true;
}

/**
 * Clear every supported screen effect, tolerating engines or plugins that
 * expose only some of the clear methods.
 *
 * @param {any} game
 * @returns {number} number of effects cleared
 */
export function clearScreenEffects(game) {
  const screen = requireScreen(game);
  let cleared = 0;

  for (const key of Object.keys(SCREEN_EFFECTS)) {
    const method = SCREEN_EFFECTS[key].method;
    if (typeof screen[method] === "function") {
      screen[method]();
      cleared += 1;
    }
  }

  if (cleared === 0) {
    throw new Error("Screen effects are unavailable");
  }

  return cleared;
}

/**
 * @param {any} game
 * @param {string} channel bgm | bgs | me | se | all
 * @returns {boolean}
 */
export function stopAudio(game, channel) {
  const audio = game && game.AudioManager;
  if (!audio) {
    throw new Error("Audio is unavailable");
  }

  if (channel === "all") {
    if (typeof audio.stopAll === "function") {
      audio.stopAll();
      return true;
    }

    let stopped = false;
    for (const key of Object.keys(AUDIO_CHANNELS)) {
      if (typeof audio[AUDIO_CHANNELS[key].method] === "function") {
        audio[AUDIO_CHANNELS[key].method]();
        stopped = true;
      }
    }
    if (!stopped) {
      throw new Error("Audio controls are unavailable");
    }
    return true;
  }

  const entry = AUDIO_CHANNELS[channel];
  if (!entry) {
    throw new Error("Unknown audio channel");
  }
  if (typeof audio[entry.method] !== "function") {
    throw new Error(entry.label + " cannot be stopped");
  }

  audio[entry.method]();
  return true;
}

/**
 * Set the game timer. `Game_Timer.start` takes frames; the panel works in
 * whole seconds and keeps the same upper bound the old timer lock used so the
 * frame count cannot overflow a 32-bit engine value.
 *
 * @param {any} game
 * @param {number} seconds
 * @param {boolean} working
 * @returns {{ frames: number, seconds: number, working: boolean }}
 */
export function setGameTimer(game, seconds, working) {
  const timer = game && game.$gameTimer;
  if (!timer || typeof timer.start !== "function") {
    throw new Error("Game timer is unavailable");
  }

  const value = Number(seconds);
  if (!Number.isFinite(value) || value < 0 || value > 35791394) {
    throw new Error("Timer must be between 0 and 35791394 seconds");
  }

  const frames = Math.floor(value * 60);
  timer.start(frames);

  if (!working) {
    if (typeof timer.stop !== "function") {
      throw new Error("The timer cannot be stopped");
    }
    timer.stop();
  }

  return {
    frames,
    seconds: Math.ceil(frames / 60),
    working: !!working,
  };
}

/**
 * @param {any} game
 * @returns {any}
 */
function requireScreen(game) {
  const screen = game && game.$gameScreen;
  if (!screen) {
    throw new Error("Screen controls are unavailable");
  }
  return screen;
}

/**
 * @param {any} game
 * @returns {any}
 */
function requirePictures(game) {
  const screen = requireScreen(game);
  if (!Array.isArray(screen._pictures)) {
    throw new Error("Pictures are unavailable");
  }
  return screen;
}

/**
 * @param {any} screen
 * @returns {number}
 */
function maxPictures(screen) {
  if (typeof screen.maxPictures === "function") {
    const max = Number(screen.maxPictures());
    if (Number.isFinite(max) && max > 0) {
      return Math.floor(max);
    }
  }
  return 100;
}

/**
 * @param {any} game
 * @returns {boolean}
 */
function isInBattle(game) {
  return !!(
    game &&
    game.$gameParty &&
    typeof game.$gameParty.inBattle === "function" &&
    game.$gameParty.inBattle()
  );
}
