import test from "node:test";
import assert from "node:assert/strict";

const load = () =>
  import("../../cheat-engine/www/cheat/js/panels/utilities/UtilitiesPanelState.js");

test("Utilities state is safe before a game session exists", async () => {
  const { readUtilitiesState } = await load();
  const state = readUtilitiesState(null);

  assert.equal(state.gameReady, false);
  assert.deepEqual(state.pictures, []);
  assert.equal(state.pictureSignature, "");
  assert.equal(state.timerSeconds, 0);
  assert.equal(state.timerWorking, false);
  assert.equal(state.bgm, "");
  assert.equal(state.seCount, 0);
});

test("Utilities state maps map and battle pictures to authored ids", async () => {
  const { readUtilitiesState } = await load();
  const game = {
    $gameScreen: {
      _pictures: [],
      maxPictures: () => 100,
    },
    $gameTimer: { _frames: 150, _working: true },
    AudioManager: {
      _currentBgm: { name: "Field Theme" },
      _currentBgs: { name: "Rain" },
      _currentMe: null,
      _seBuffers: [{}, {}],
    },
  };
  game.$gameScreen._pictures[2] = {
    _name: "Pictures/Guide",
    _origin: 1,
    _x: 320,
    _y: 240,
    _opacity: 255,
    _scaleX: 1,
    _scaleY: 1,
  };
  game.$gameScreen._pictures[101] = {
    _name: "Pictures/Battle Banner",
    _origin: 0,
    _x: 12,
    _y: 24,
    _opacity: 128,
    _scaleX: 2,
    _scaleY: 3,
  };
  game.$gameScreen._pictures[3] = { _name: "" };

  const state = readUtilitiesState(game);

  assert.equal(state.gameReady, true);
  assert.equal(state.pictures.length, 2);
  assert.deepEqual(
    state.pictures.map((row) => ({
      realId: row.realId,
      id: row.id,
      battle: row.battle,
      name: row.name,
      originLabel: row.originLabel,
      opacityPercent: row.opacityPercent,
    })),
    [
      {
        realId: 2,
        id: 2,
        battle: false,
        name: "Pictures/Guide",
        originLabel: "Center",
        opacityPercent: 100,
      },
      {
        realId: 101,
        id: 1,
        battle: true,
        name: "Pictures/Battle Banner",
        originLabel: "Upper left",
        opacityPercent: 50,
      },
    ],
  );
  assert.equal(state.timerSeconds, 3);
  assert.equal(state.timerWorking, true);
  assert.equal(state.bgm, "Field Theme");
  assert.equal(state.bgs, "Rain");
  assert.equal(state.me, "");
  assert.equal(state.seCount, 2);
});

test("the picture signature changes only when a rendered field changes", async () => {
  const { readUtilitiesState } = await load();
  const picture = {
    _name: "Pictures/Guide",
    _origin: 1,
    _x: 320,
    _y: 240,
    _opacity: 255,
    _scaleX: 1,
    _scaleY: 1,
  };
  const game = {
    $gameScreen: { _pictures: [null, picture], maxPictures: () => 100 },
    $gameTimer: null,
    AudioManager: null,
  };

  const first = readUtilitiesState(game);
  const second = readUtilitiesState(game);
  assert.equal(first.pictureSignature, second.pictureSignature);

  picture._x = 400;
  const moved = readUtilitiesState(game);
  assert.notEqual(first.pictureSignature, moved.pictureSignature);
});

test("a missing picture array is treated as no pictures", async () => {
  const { readUtilitiesState } = await load();
  const state = readUtilitiesState({
    $gameScreen: { maxPictures: () => 100 },
    $gameTimer: { _frames: 0, _working: false },
    AudioManager: {},
  });

  assert.equal(state.gameReady, true);
  assert.deepEqual(state.pictures, []);
  assert.equal(state.timerSeconds, 0);
  assert.equal(state.seCount, 0);
});
