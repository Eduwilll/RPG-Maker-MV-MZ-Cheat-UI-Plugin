export const GAME_STARTUP_GLOBALS = [
  "Utils",
  "DataManager",
  "SceneManager",
  "TouchInput",
  "Window_Base",
  "Window_Message",
  "Window_ScrollText",
  "Window_BattleLog",
  "Window_ChoiceList",
  "Game_Actor",
  "Game_Enemy",
];

/**
 * Wait until the engine globals and save hooks exist.
 *
 * `requireDocumentComplete` defaults to true, which is what the compact
 * startup needs. The overlay passes false for MV, where the cheat already
 * loads after the core and plugin scripts, so it can mount at the same point
 * as before. MZ keeps the default: its deferred plugin scripts may still be
 * running when the core globals appear.
 *
 * @param {any} game
 * @param {number} [timeout]
 * @param {{ requireDocumentComplete?: boolean }} [options]
 * @returns {Promise<void>}
 */
export function waitForEngine(game, timeout = 60000, options = {}) {
  const requireDocumentComplete = options.requireDocumentComplete !== false;
  const deadline = Date.now() + timeout;
  return new Promise((resolve, reject) => {
    function check() {
      if (
        (!requireDocumentComplete ||
          (game.document && game.document.readyState === "complete")) &&
        GAME_STARTUP_GLOBALS.every((name) => !!game[name]) &&
        ["makeSaveContents", "extractSaveContents", "setupNewGame"].every(
          (name) => typeof game.DataManager[name] === "function",
        )
      )
        return resolve();
      if (Date.now() >= deadline)
        return reject(new Error("Game scripts did not finish loading"));
      setTimeout(check, Math.min(20, Math.max(1, deadline - Date.now())));
    }
    check();
  });
}
