// @ts-check

import { KeyValueStorage } from "../storage/KeyValueStorage.js";
import { getGameRootDir } from "../runtime/RuntimeEnv.js";
import { GameSpeedCheat } from "./SpeedCheat.js";

export const HOLD_SPEED_BOOST_DELAY_MS = 200;
export const HOLD_SPEED_BOOST_RATE = 2;

/**
 * Hold left Ctrl to temporarily speed the game up.
 *
 * The boost waits briefly so a normal Ctrl shortcut does not flash the speed,
 * and any other key cancels it until Ctrl is released. The previous game speed
 * and scene option are restored on release, blur or when the feature is turned
 * off. A separate settings file keeps the toggle independent from the normal
 * game-speed setting.
 */
export class HoldSpeedBoost {
  /**
   * @param {any} gameWindow window that receives key listeners
   * @param {{
   *   delay?: number,
   *   rate?: number,
   *   speed?: any,
   *   storage?: { getItem: (key: string) => any, setItem: (key: string, value: string) => void }
   * }} [options]
   */
  constructor(gameWindow, options) {
    const opts = options || {};

    this.game = gameWindow || null;
    this.delay = Number.isFinite(opts.delay)
      ? Number(opts.delay)
      : HOLD_SPEED_BOOST_DELAY_MS;
    this.rate = Number.isFinite(opts.rate)
      ? Number(opts.rate)
      : HOLD_SPEED_BOOST_RATE;
    this.speed = opts.speed || GameSpeedCheat;
    this.storage = opts.storage || null;

    this.enabled = true;
    this._attached = false;
    this._ctrlDown = false;
    this._suspended = false;
    this._active = false;
    this._backup = null;
    this._boostRate = 0;
    this._boostSceneOption = null;
    this._timer = null;
    this._otherKeysDown = new Set();

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);
  }

  /**
   * Return the controller already attached to a window, creating it on first
   * use. The controller lives on the game window so the overlay and the
   * separate cheat window read the same toggle.
   *
   * @param {any} [gameWindow]
   * @param {any} [options]
   * @returns {HoldSpeedBoost | null}
   */
  static initialize(gameWindow, options) {
    const game = gameWindow || (typeof window !== "undefined" ? window : null);
    if (!game) {
      return null;
    }
    if (game.__cheatHoldSpeedBoost) {
      return game.__cheatHoldSpeedBoost;
    }

    const instance = new HoldSpeedBoost(game, options);
    game.__cheatHoldSpeedBoost = instance;
    instance.attach();
    instance.readSettingsWithRetry();
    return instance;
  }

  /**
   * @param {any} [gameWindow]
   * @returns {boolean}
   */
  static isEnabled(gameWindow) {
    const game = gameWindow || (typeof window !== "undefined" ? window : null);
    const instance = game && game.__cheatHoldSpeedBoost;
    return instance ? instance.isEnabled() : true;
  }

  /**
   * @param {boolean} enabled
   * @param {any} [gameWindow]
   * @returns {boolean}
   */
  static setEnabled(enabled, gameWindow) {
    const game = gameWindow || (typeof window !== "undefined" ? window : null);
    if (!game) {
      return !!enabled;
    }

    const instance =
      game.__cheatHoldSpeedBoost || HoldSpeedBoost.initialize(game);
    return instance ? instance.setEnabled(enabled) : !!enabled;
  }

  attach() {
    if (
      this._attached ||
      !this.game ||
      typeof this.game.addEventListener !== "function"
    ) {
      return;
    }

    // Capture so a boost is released before the game or overlay shortcuts
    // react to the same key event.
    this.game.addEventListener("keydown", this._onKeyDown, true);
    this.game.addEventListener("keyup", this._onKeyUp, true);
    this.game.addEventListener("blur", this._onBlur);
    this._attached = true;
  }

  detach() {
    if (!this._attached || !this.game) {
      return;
    }

    this.game.removeEventListener("keydown", this._onKeyDown, true);
    this.game.removeEventListener("keyup", this._onKeyUp, true);
    this.game.removeEventListener("blur", this._onBlur);
    this._attached = false;
    this._cancelPress();
  }

  isEnabled() {
    return this.enabled;
  }

  /**
   * @param {boolean} enabled
   * @returns {boolean}
   */
  setEnabled(enabled) {
    this.enabled = !!enabled;
    if (!this.enabled) {
      this._cancelPress();
    }
    this.writeSettings();
    return this.enabled;
  }

  /**
   * @returns {boolean}
   */
  readSettings() {
    const storage = this.storage || this._createStorage();
    const json = storage.getItem("data");
    if (!json) {
      return this.enabled;
    }

    const data = JSON.parse(json);
    if (data && typeof data.enabled === "boolean") {
      this.enabled = data.enabled;
    }
    if (!this.enabled) {
      this._cancelPress();
    }
    return this.enabled;
  }

  /**
   * @param {number} [attempt]
   * @returns {void}
   */
  readSettingsWithRetry(attempt) {
    const tries = typeof attempt === "number" ? attempt : 0;
    try {
      this.readSettings();
    } catch (error) {
      if (tries >= 20) {
        console.warn("[HoldSpeedBoost] Failed to read settings", error);
        return;
      }

      const self = this;
      setTimeout(function () {
        self.readSettingsWithRetry(tries + 1);
      }, 500);
    }
  }

  writeSettings() {
    try {
      const storage = this.storage || this._createStorage();
      storage.setItem("data", JSON.stringify({ enabled: this.enabled }));
    } catch (error) {
      console.warn("[HoldSpeedBoost] Failed to write settings", error);
    }
  }

  /**
   * @param {any} event
   * @returns {void}
   */
  _handleKeyDown(event) {
    if (!event) {
      return;
    }

    const code = Number(event.keyCode);

    if (code === 17) {
      // location 2 is the right Ctrl key; only the left one boosts.
      if (event.location === 2) {
        return;
      }
      if (event.repeat || this._ctrlDown) {
        return;
      }

      this._ctrlDown = true;
      this._suspended = this._otherKeysDown.size > 0;
      this._schedule();
      return;
    }

    if (code > 0) {
      this._otherKeysDown.add(code);
    }

    if (this._ctrlDown) {
      this._suspended = true;
      this._cancelPending();
      if (this._active) {
        this._deactivate();
      }
    }
  }

  /**
   * @param {any} event
   * @returns {void}
   */
  _handleKeyUp(event) {
    if (!event) {
      return;
    }

    const code = Number(event.keyCode);

    if (code === 17) {
      if (event.location === 2) {
        return;
      }
      if (!this._ctrlDown) {
        return;
      }

      this._ctrlDown = false;
      this._suspended = false;
      this._cancelPending();
      if (this._active) {
        this._deactivate();
      }
      return;
    }

    if (code > 0) {
      this._otherKeysDown.delete(code);
    }
  }

  _handleBlur() {
    this._ctrlDown = false;
    this._suspended = false;
    this._otherKeysDown.clear();
    this._cancelPending();
    if (this._active) {
      this._deactivate();
    }
  }

  _schedule() {
    this._cancelPending();
    if (!this.enabled || !this._ctrlDown || this._suspended || this._active) {
      return;
    }
    if (this._otherKeysDown.size > 0) {
      this._suspended = true;
      return;
    }

    const self = this;
    this._timer = setTimeout(function () {
      self._timer = null;
      if (!self.enabled || !self._ctrlDown || self._suspended || self._active) {
        return;
      }
      self._activate();
    }, this.delay);
  }

  _cancelPending() {
    if (this._timer !== null) {
      clearTimeout(this._timer);
      this._timer = null;
    }
  }

  _cancelPress() {
    this._ctrlDown = false;
    this._suspended = false;
    this._otherKeysDown.clear();
    this._cancelPending();
    if (this._active) {
      this._deactivate();
    }
  }

  _activate() {
    try {
      const backup = {
        rate: this.speed.getRate(),
        sceneOption: this.speed.getSceneOption(),
      };
      const backupRate = Number(backup.rate);
      const targetRate = Math.max(
        this.rate,
        Number.isFinite(backupRate) ? backupRate : 1,
      );

      this._backup = backup;
      this._boostRate = targetRate;
      this._boostSceneOption = this.speed.sceneOptions().all;
      this._active = true;
      this.speed.setGameSpeed(targetRate, this._boostSceneOption);
    } catch (error) {
      this._backup = null;
      this._boostRate = 0;
      this._boostSceneOption = null;
      this._active = false;
      console.warn("[HoldSpeedBoost] Could not apply the speed boost", error);
    }
  }

  _deactivate() {
    const backup = this._backup;
    this._backup = null;
    this._active = false;

    if (!backup) {
      return;
    }

    try {
      // If another feature changed the speed while Ctrl was held, leave its
      // value alone instead of overwriting it with our older snapshot.
      if (this.speed.getRate() !== this._boostRate) {
        return;
      }
      if (this.speed.getSceneOption() !== this._boostSceneOption) {
        return;
      }

      this.speed.setGameSpeed(backup.rate, backup.sceneOption);
    } catch (error) {
      console.warn("[HoldSpeedBoost] Could not restore game speed", error);
    }
  }

  _createStorage() {
    return new KeyValueStorage(
      "./" + getGameRootDir() + "/cheat-settings/hold-speed-boost.json",
    );
  }
}
