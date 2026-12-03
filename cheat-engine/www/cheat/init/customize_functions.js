// @ts-check

// customize mv functions
import { MessageCheat } from "../js/cheats/SpeedCheat.js";
import { HoldSpeedBoost } from "../js/cheats/HoldSpeedBoost.js";
import { IN_GAME_TRANSLATOR } from "../js/translation/in-game/InGameTranslator.js";
import { isMvProject } from "../js/runtime/RuntimeEnv.js";
import { initializeFeatureRuntime } from "../js/runtime/FeatureRuntime.js";
import { GLOBAL_SHORTCUT } from "../js/shortcuts/GlobalShortcut.js";

/**
 * Apply runtime patches needed for the overlay to coexist with RPG Maker.
 *
 * @param {{ show: boolean }} mainComponent
 * @returns {void}
 */
export function customizeRPGMakerFunctions(mainComponent) {
  // Attach the speed boost first: it only needs the game window, and it should
  // survive an engine patch or translator failing later in this setup.
  HoldSpeedBoost.initialize(window);

  const touchInput = /** @type {MvTouchInputLike & MzTouchInputLike} */ (
    /** @type {any} */ (TouchInput)
  );

  if (isMvProject()) {
    // WARN: directly changing engine code can be dangerous
    // remove preventDefault
    touchInput._onWheel = function () {
      const wheelEvent = /** @type {WheelEvent} */ (event);
      this._events.wheelX += wheelEvent.deltaX;
      this._events.wheelY += wheelEvent.deltaY;
    };

    // ignore click event when cheat modal shown and click inside cheat modal
    const TouchInput_onMouseDown = touchInput._onMouseDown;
    touchInput._onMouseDown = function (event) {
      if (mainComponent.show) {
        const bcr = document
          .querySelector("#cheat-modal")
          .getBoundingClientRect();
        if (
          bcr.left <= event.clientX &&
          event.clientX <= bcr.left + bcr.width &&
          bcr.top <= event.clientY &&
          event.clientY <= bcr.top + bcr.height
        ) {
          return;
        }
      }

      TouchInput_onMouseDown.call(this, event);
    };
  } else {
    // MZ Settings
    // WARN: directly changing engine code can be dangerous
    // remove preventDefault
    touchInput._onWheel = function () {
      const wheelEvent = /** @type {WheelEvent} */ (event);
      this._newState.wheelX += wheelEvent.deltaX;
      this._newState.wheelY += wheelEvent.deltaY;
    };

    // ignore click event when cheat modal shown and click inside cheat modal
    const TouchInput_onMouseDown = touchInput._onMouseDown;
    touchInput._onMouseDown = function (event) {
      if (mainComponent.show) {
        const bcr = document
          .querySelector("#cheat-modal")
          .getBoundingClientRect();
        if (
          bcr.left <= event.clientX &&
          event.clientX <= bcr.left + bcr.width &&
          bcr.top <= event.clientY &&
          event.clientY <= bcr.top + bcr.height
        ) {
          return;
        }
      }

      TouchInput_onMouseDown.call(this, event);
    };
  }

  MessageCheat.initialize();
  IN_GAME_TRANSLATOR.initialize();
  initializeFeatureRuntime(window, {
    shortcuts: {
      read() {
        const bindings = {};
        for (const id of Object.keys(GLOBAL_SHORTCUT.shortcutSettings)) {
          bindings[id] = GLOBAL_SHORTCUT.getShortcut(id).asString();
        }
        return bindings;
      },
      write(bindings) {
        const raw = GLOBAL_SHORTCUT.readRawShortcutSettings();
        for (const id of Object.keys(bindings)) {
          if (raw[id]) raw[id].shortcut = bindings[id];
        }
        GLOBAL_SHORTCUT.writeRawShortcutSettings(raw);
        GLOBAL_SHORTCUT.initialize();
      },
    },
  });
}
