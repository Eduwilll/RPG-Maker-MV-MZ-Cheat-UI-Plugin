import test from "node:test";
import assert from "node:assert/strict";

// SpeedCheat schedules settings retries when its module loads. The boost test
// supplies its own speed adapter and storage, so keep those timers out.
const originalSetInterval = globalThis.setInterval;
globalThis.setInterval = () => 0;
const { HoldSpeedBoost } =
  await import("../../cheat-engine/www/cheat/js/cheats/HoldSpeedBoost.js");
globalThis.setInterval = originalSetInterval;

const wait = (ms = 10) => new Promise((resolve) => setTimeout(resolve, ms));

function createWindow() {
  const listeners = {};
  return {
    addEventListener(type, handler) {
      if (!listeners[type]) listeners[type] = [];
      listeners[type].push(handler);
    },
    removeEventListener(type, handler) {
      const list = listeners[type] || [];
      const index = list.indexOf(handler);
      if (index >= 0) list.splice(index, 1);
    },
    dispatch(type, event) {
      for (const handler of (listeners[type] || []).slice()) {
        handler(event);
      }
    },
    listenerCount(type) {
      return (listeners[type] || []).length;
    },
  };
}

function createSpeed(rate, optionKey) {
  const sceneOptions = {
    all() {
      return true;
    },
    battle() {
      return false;
    },
  };
  return {
    rate,
    option: sceneOptions[optionKey || "all"],
    sceneOptions() {
      return sceneOptions;
    },
    getRate() {
      return this.rate;
    },
    getSceneOption() {
      return this.option;
    },
    setGameSpeed(nextRate, nextOption) {
      this.rate = nextRate;
      this.option = nextOption;
    },
  };
}

function createStorage(initial) {
  return {
    data: initial === undefined ? null : initial,
    getItem() {
      return this.data;
    },
    setItem(key, value) {
      this.data = value;
    },
  };
}

function pressCtrl(win, location = 1, target = null) {
  win.dispatch("keydown", {
    keyCode: 17,
    location,
    repeat: false,
    target,
  });
}

function releaseCtrl(win, location = 1) {
  win.dispatch("keyup", { keyCode: 17, location });
}

test("left Ctrl boosts after the delay and restores the previous speed", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "battle");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  pressCtrl(win);
  assert.equal(speed.rate, 1);
  await wait();

  assert.equal(speed.rate, 2);
  assert.equal(speed.option, speed.sceneOptions().all);

  releaseCtrl(win);
  assert.equal(speed.rate, 1);
  assert.equal(speed.option, speed.sceneOptions().battle);
});

test("a boost never slows a game that is already faster", async () => {
  const win = createWindow();
  const speed = createSpeed(4, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  pressCtrl(win);
  await wait();
  assert.equal(speed.rate, 4);

  releaseCtrl(win);
  assert.equal(speed.rate, 4);
});

test("right Ctrl is ignored", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  pressCtrl(win, 2);
  await wait();
  assert.equal(speed.rate, 1);

  releaseCtrl(win, 2);
  assert.equal(speed.rate, 1);
});

test("movement keys do not cancel an active boost", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  pressCtrl(win);
  await wait();
  assert.equal(speed.rate, 2);

  win.dispatch("keydown", { keyCode: 39, location: 0, repeat: false });
  await wait();
  assert.equal(speed.rate, 2, "walking keeps the boost running");

  win.dispatch("keyup", { keyCode: 39, location: 0 });
  await wait();
  assert.equal(speed.rate, 2, "releasing the movement key keeps the boost");

  releaseCtrl(win);
  assert.equal(speed.rate, 1);
});

test("a key held before Ctrl does not block the boost", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  win.dispatch("keydown", { keyCode: 39, location: 0, repeat: false });
  pressCtrl(win);
  await wait();
  assert.equal(speed.rate, 2, "holding Ctrl while walking boosts the game");

  releaseCtrl(win);
  assert.equal(speed.rate, 1);
  win.dispatch("keyup", { keyCode: 39, location: 0 });
});

test("a quick Ctrl tap does not change the speed", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 20,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  pressCtrl(win);
  releaseCtrl(win);
  await wait(40);

  assert.equal(speed.rate, 1);
  assert.equal(boost._active, false);
});

test("Ctrl pressed inside a text field does not boost", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  pressCtrl(win, 1, { tagName: "INPUT" });
  await wait();
  assert.equal(speed.rate, 1);

  releaseCtrl(win);
  pressCtrl(win, 1, { tagName: "DIV", isContentEditable: true });
  await wait();
  assert.equal(speed.rate, 1);
});

test("blur restores the previous speed", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  pressCtrl(win);
  await wait();
  assert.equal(speed.rate, 2);

  win.dispatch("blur", {});
  assert.equal(speed.rate, 1);
  assert.equal(boost._active, false);
});

test("the toggle persists and disables activation", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const storage = createStorage(null);
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage,
  });
  boost.attach();

  assert.equal(boost.setEnabled(false), false);
  assert.deepEqual(JSON.parse(storage.data), { enabled: false });

  pressCtrl(win);
  await wait();
  assert.equal(speed.rate, 1);
  releaseCtrl(win);

  assert.equal(boost.setEnabled(true), true);
  assert.deepEqual(JSON.parse(storage.data), { enabled: true });

  pressCtrl(win);
  await wait();
  assert.equal(speed.rate, 2);
  releaseCtrl(win);
});

test("a saved disabled setting is restored on load", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(JSON.stringify({ enabled: false })),
  });

  assert.equal(boost.readSettings(), false);
  assert.equal(boost.isEnabled(), false);
});

test("external speed changes during a boost are not overwritten", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const boost = new HoldSpeedBoost(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  boost.attach();

  pressCtrl(win);
  await wait();
  assert.equal(speed.rate, 2);

  speed.rate = 5;
  speed.option = speed.sceneOptions().battle;
  releaseCtrl(win);

  assert.equal(speed.rate, 5);
  assert.equal(speed.option, speed.sceneOptions().battle);
});

test("initialize shares one controller per game window", async () => {
  const win = createWindow();
  const speed = createSpeed(1, "all");
  const first = HoldSpeedBoost.initialize(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });
  const second = HoldSpeedBoost.initialize(win, {
    delay: 0,
    speed,
    storage: createStorage(null),
  });

  assert.equal(first, second);
  assert.equal(win.__cheatHoldSpeedBoost, first);
  assert.equal(win.listenerCount("keydown"), 1);
  assert.equal(HoldSpeedBoost.isEnabled(win), true);

  assert.equal(HoldSpeedBoost.setEnabled(false, win), false);
  assert.equal(first.isEnabled(), false);
});
