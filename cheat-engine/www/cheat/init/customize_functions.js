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

  function isInsideCheatModal(event) {
    if (!mainComponent.show) return false;

    const modal = document.querySelector("#cheat-modal");
    if (!modal) return false;

    const bcr = modal.getBoundingClientRect();
    return (
      bcr.left <= event.clientX &&
      event.clientX <= bcr.left + bcr.width &&
      bcr.top <= event.clientY &&
      event.clientY <= bcr.top + bcr.height
    );
  }

  // Wrap the button handlers instead of _onMouseDown. TouchInput binds its
  // document listeners with .bind(this) during initialize(); replacing
  // _onMouseDown after that point would not affect the already-bound listener.
  // These handlers are looked up dynamically, so the guard works either way.
  const TouchInput_onLeftButtonDown = touchInput._onLeftButtonDown;
  touchInput._onLeftButtonDown = function (event) {
    if (isInsideCheatModal(event)) return;
    TouchInput_onLeftButtonDown.call(this, event);
  };

  const TouchInput_onRightButtonDown = touchInput._onRightButtonDown;
  touchInput._onRightButtonDown = function (event) {
    if (isInsideCheatModal(event)) return;
    TouchInput_onRightButtonDown.call(this, event);
  };

  if (isMvProject()) {
    // WARN: directly changing engine code can be dangerous
    // remove preventDefault
    touchInput._onWheel = function () {
      const wheelEvent = /** @type {WheelEvent} */ (event);
      this._events.wheelX += wheelEvent.deltaX;
      this._events.wheelY += wheelEvent.deltaY;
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
