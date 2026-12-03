import test from "node:test";
import assert from "node:assert/strict";

const load = () =>
  import("../../cheat-engine/www/cheat/js/panels/utilities/UtilitiesCommands.js");

function createGame(inBattle = false) {
  const calls = [];
  const screen = {
    _pictures: [],
    maxPictures: () => 100,
    erasePicture(id) {
      calls.push(["erasePicture", id]);
      this._pictures[id] = null;
    },
    clearPictures() {
      calls.push(["clearPictures"]);
      this._pictures = [];
    },
    clearFade() {
      calls.push(["clearFade"]);
    },
    clearTone() {
      calls.push(["clearTone"]);
    },
    clearFlash() {
      calls.push(["clearFlash"]);
    },
    clearShake() {
      calls.push(["clearShake"]);
    },
    clearWeather() {
      calls.push(["clearWeather"]);
    },
  };
  const audio = {
    stopBgm() {
      calls.push(["stopBgm"]);
    },
    stopBgs() {
      calls.push(["stopBgs"]);
    },
    stopMe() {
      calls.push(["stopMe"]);
    },
    stopSe() {
      calls.push(["stopSe"]);
    },
    stopAll() {
      calls.push(["stopAll"]);
    },
  };
  const timer = {
    _frames: 0,
    _working: false,
    start(frames) {
      calls.push(["start", frames]);
      this._frames = frames;
      this._working = true;
    },
    stop() {
      calls.push(["stop"]);
      this._working = false;
    },
  };
  const game = {
    $gameScreen: screen,
    $gameTimer: timer,
    $gameParty: {
      inBattle: () => inBattle,
    },
    AudioManager: audio,
  };

  return { game, screen, audio, timer, calls };
}

test("erasePicture uses the scene-aware API for the active range", async () => {
  const { erasePicture } = await load();
  const map = createGame(false);
  map.screen._pictures[2] = { _name: "Map picture" };

  assert.equal(erasePicture(map.game, 2), true);
  assert.deepEqual(map.calls, [["erasePicture", 2]]);
  assert.equal(map.screen._pictures[2], null);

  const battle = createGame(true);
  battle.screen._pictures[101] = { _name: "Battle picture" };
  assert.equal(erasePicture(battle.game, 101), true);
  assert.deepEqual(battle.calls, [["erasePicture", 1]]);
});

test("erasePicture clears the inactive range directly", async () => {
  const { erasePicture } = await load();
  const map = createGame(false);
  map.screen._pictures[101] = { _name: "Battle picture" };

  assert.equal(erasePicture(map.game, 101), true);
  assert.deepEqual(map.calls, []);
  assert.equal(map.screen._pictures[101], null);

  const battle = createGame(true);
  battle.screen._pictures[2] = { _name: "Map picture" };
  assert.equal(erasePicture(battle.game, 2), true);
  assert.deepEqual(battle.calls, []);
  assert.equal(battle.screen._pictures[2], null);
});

test("erasePicture rejects out-of-range ids", async () => {
  const { erasePicture } = await load();
  const { game } = createGame();

  assert.throws(() => erasePicture(game, 0), /Invalid picture id/);
  assert.throws(() => erasePicture(game, 201), /Invalid picture id/);
  assert.throws(() => erasePicture(game, 1.5), /Invalid picture id/);
});

test("eraseAllPictures prefers the engine clear method", async () => {
  const { eraseAllPictures } = await load();
  const { game, calls } = createGame();

  assert.equal(eraseAllPictures(game), true);
  assert.deepEqual(calls, [["clearPictures"]]);
});

test("screen effects clear individually and together", async () => {
  const { clearScreenEffect, clearScreenEffects } = await load();
  const { game, calls } = createGame();

  assert.equal(clearScreenEffect(game, "fade"), true);
  assert.deepEqual(calls, [["clearFade"]]);

  calls.length = 0;
  assert.equal(clearScreenEffects(game), 5);
  assert.deepEqual(calls, [
    ["clearFade"],
    ["clearTone"],
    ["clearFlash"],
    ["clearShake"],
    ["clearWeather"],
  ]);
  assert.throws(() => clearScreenEffect(game, "zoom"), /Unknown screen effect/);
});

test("audio channels stop independently and stopAll wins", async () => {
  const { stopAudio } = await load();
  const { game, calls } = createGame();

  assert.equal(stopAudio(game, "bgm"), true);
  assert.equal(stopAudio(game, "bgs"), true);
  assert.equal(stopAudio(game, "me"), true);
  assert.equal(stopAudio(game, "se"), true);
  assert.equal(stopAudio(game, "all"), true);
  assert.deepEqual(calls, [
    ["stopBgm"],
    ["stopBgs"],
    ["stopMe"],
    ["stopSe"],
    ["stopAll"],
  ]);
  assert.throws(() => stopAudio(game, "voice"), /Unknown audio channel/);
});

test("setGameTimer converts seconds to frames and can stop immediately", async () => {
  const { setGameTimer } = await load();
  const { game, timer, calls } = createGame();

  const result = setGameTimer(game, 1.5, false);
  assert.deepEqual(result, { frames: 90, seconds: 2, working: false });
  assert.equal(timer._frames, 90);
  assert.equal(timer._working, false);
  assert.deepEqual(calls, [["start", 90], ["stop"]]);

  calls.length = 0;
  assert.deepEqual(setGameTimer(game, 0, true), {
    frames: 0,
    seconds: 0,
    working: true,
  });
  assert.deepEqual(calls, [["start", 0]]);
  assert.throws(() => setGameTimer(game, -1, true), /Timer must be/);
  assert.throws(() => setGameTimer(game, 35791395, true), /Timer must be/);
});

test("missing engine objects produce readable errors", async () => {
  const { clearScreenEffect, eraseAllPictures, setGameTimer, stopAudio } =
    await load();

  assert.throws(() => eraseAllPictures({}), /Screen controls are unavailable/);
  assert.throws(
    () => clearScreenEffect({ $gameScreen: {} }, "fade"),
    /Fade cannot be cleared/,
  );
  assert.throws(() => stopAudio({}, "bgm"), /Audio is unavailable/);
  assert.throws(() => setGameTimer({}, 1, true), /Game timer is unavailable/);
});
