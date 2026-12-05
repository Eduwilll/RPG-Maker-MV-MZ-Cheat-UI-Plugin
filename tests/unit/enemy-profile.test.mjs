import test from "node:test";
import assert from "node:assert/strict";
import { readEnemyProfile } from "../../cheat-engine/www/cheat/js/panels/database/EnemyProfileState.js";

function withGame(data, run) {
  const window = Object.assign(
    {
      $dataEnemies: [],
      $dataSkills: [],
      $dataStates: [],
      $dataItems: [],
      $dataWeapons: [],
      $dataArmors: [],
      $dataSystem: {},
    },
    data,
  );
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: window,
  });
  try {
    return run(window);
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else delete globalThis.window;
  }
}

function makeGame(overrides = {}) {
  const enemy = Object.assign(
    {
      id: 5,
      name: "Bramble Warden",
      description: "An old wood guardian.",
      battlerName: "Bramble",
      battlerHue: 40,
      params: [480, 90, 34, 28, 18, 22, 16, 10],
      exp: 120,
      gold: 45,
      actions: [
        {
          skillId: 2,
          rating: 6,
          conditionType: 1,
          conditionParam1: 3,
          conditionParam2: 0,
        },
      ],
      dropItems: [{ kind: 1, dataId: 1, denominator: 4 }],
      traits: [{ code: 11, dataId: 1, value: 0.5 }],
    },
    overrides,
  );
  return {
    $dataEnemies: [null, null, null, null, null, enemy],
    $dataSkills: [null, { id: 1, name: "Fire" }, { id: 2, name: "Root Lash" }],
    $dataStates: [null, { id: 1, name: "Death" }, { id: 2, name: "Poison" }],
    $dataItems: [null, { id: 1, name: "Field Tonic" }],
    $dataWeapons: [null, { id: 1, name: "Copper Sabre" }],
    $dataArmors: [null, { id: 1, name: "Traveller's Coat" }],
    $dataSystem: {
      terms: {
        params: [
          "Max HP",
          "Max MP",
          "Attack",
          "Defense",
          "Magic",
          "Magic Defense",
          "Agility",
          "Luck",
        ],
        xparams: ["Hit"],
        sparams: ["Target Rate"],
      },
      elements: ["", "Fire", "Ice"],
      skillTypes: ["", "Magic"],
      weaponTypes: ["", "Sword"],
      armorTypes: ["", "Light"],
      equipTypes: ["", "Weapon", "Shield"],
      switches: ["", "Boss Phase"],
    },
  };
}

test("enemy profile snapshots identity, rewards, attributes and artwork", () => {
  withGame(makeGame(), () => {
    const profile = readEnemyProfile(5);
    assert.equal(profile.id, 5);
    assert.equal(profile.name, "Bramble Warden");
    assert.equal(profile.description, "An old wood guardian.");
    assert.equal(profile.exp, 120);
    assert.equal(profile.gold, 45);
    assert.deepEqual(profile.art, { battler: true });
    assert.equal(profile.attributes.length, 8);
    assert.deepEqual(profile.attributes[0], {
      id: 0,
      name: "Max HP",
      value: 480,
    });
    assert.deepEqual(profile.attributes[7], {
      id: 7,
      name: "Luck",
      value: 10,
    });
  });
});

test("enemy profile formats actions and drops with engine names", () => {
  withGame(
    makeGame({
      actions: [
        {
          skillId: 2,
          rating: 6,
          conditionType: 1,
          conditionParam1: 3,
          conditionParam2: 0,
        },
        {
          skillId: 1,
          rating: 5,
          conditionType: 2,
          conditionParam1: 0,
          conditionParam2: 0.5,
        },
        {
          skillId: 1,
          rating: 4,
          conditionType: 4,
          conditionParam1: 2,
          conditionParam2: 0,
        },
        {
          skillId: 2,
          rating: 3,
          conditionType: 6,
          conditionParam1: 1,
          conditionParam2: 0,
        },
        {
          skillId: 1,
          rating: 2,
          conditionType: 0,
          conditionParam1: 0,
          conditionParam2: 0,
        },
      ],
      dropItems: [
        { kind: 1, dataId: 1, denominator: 4 },
        { kind: 2, dataId: 1, denominator: 1 },
        { kind: 3, dataId: 1, denominator: 3 },
        { kind: 0, dataId: 0, denominator: 1 },
      ],
    }),
    () => {
      const profile = readEnemyProfile(5);
      assert.deepEqual(
        profile.actions.map((row) => row.condition),
        [
          "Turn 3+",
          "HP 0%-50%",
          "State: Poison",
          "Switch: Boss Phase ON",
          "Always",
        ],
      );
      assert.equal(profile.actions[0].name, "Root Lash");
      assert.equal(profile.actions[0].rating, 6);
      assert.deepEqual(
        profile.drops.map((row) => [row.name, row.chanceText, row.chance]),
        [
          ["Field Tonic", "1 in 4 · 25%", 25],
          ["Copper Sabre", "Always", 100],
          ["Traveller's Coat", "1 in 3 · 33.3%", 33.3],
        ],
      );
      assert.equal(profile.drops[0].kind, "item");
      assert.equal(profile.drops[1].kind, "weapon");
      assert.equal(profile.drops[2].kind, "armor");
    },
  );
});

test("enemy profile groups plugin-extended traits", () => {
  withGame(
    makeGame({
      traits: [
        { code: 11, dataId: 1, value: 0.5 },
        { code: 11, dataId: 1, value: 1.5 },
        { code: 22, dataId: 0, value: 0.05 },
        { code: 32, dataId: 2, value: 0.25 },
        { code: 63, dataId: 1, value: 1 },
        { code: 999, dataId: 7, value: 1 },
      ],
    }),
    () => {
      const rows = Object.fromEntries(
        readEnemyProfile(5).traits.map((row) => [row.id, row.items]),
      );
      assert.deepEqual(rows.elementRates, ["Fire ×75%"]);
      assert.deepEqual(rows.xparams, ["Hit +5%"]);
      assert.deepEqual(rows.attackStates, ["Poison 25%"]);
      assert.deepEqual(rows.collapse, ["Boss"]);
      assert.deepEqual(rows.other, ["Trait 999 · 7 (1)"]);
    },
  );
});

test("enemy profile returns a detached snapshot", () => {
  const game = makeGame();
  withGame(game, () => {
    const profile = readEnemyProfile(5);
    const enemy = game.$dataEnemies[5];
    enemy.name = "Changed";
    enemy.description = "Changed description";
    enemy.exp = 999;
    enemy.params[0] = 1;
    enemy.actions[0].conditionType = 0;
    enemy.dropItems[0].denominator = 2;
    enemy.traits[0].value = 3;
    assert.equal(profile.name, "Bramble Warden");
    assert.equal(profile.description, "An old wood guardian.");
    assert.equal(profile.exp, 120);
    assert.equal(profile.attributes[0].value, 480);
    assert.equal(profile.actions[0].condition, "Turn 3+");
    assert.equal(profile.drops[0].chanceText, "1 in 4 · 25%");
    assert.deepEqual(profile.traits[0].items, ["Fire ×50%"]);
  });
});

test("enemy profile tolerates missing fields and unavailable records", () => {
  withGame(
    makeGame({
      name: "",
      description: undefined,
      battlerName: "",
      params: [],
      exp: "not a number",
      gold: -5,
      actions: null,
      dropItems: [{ kind: 1, dataId: 99, denominator: 0 }],
      traits: null,
    }),
    () => {
      const profile = readEnemyProfile(5);
      assert.equal(profile.name, "Enemy #5");
      assert.equal(profile.description, "");
      assert.equal(profile.exp, 0);
      assert.equal(profile.gold, 0);
      assert.deepEqual(profile.art, { battler: false });
      assert.deepEqual(profile.attributes, []);
      assert.deepEqual(profile.actions, []);
      assert.deepEqual(profile.traits, []);
      assert.equal(profile.drops.length, 1);
      assert.equal(profile.drops[0].name, "Item #99");
      assert.equal(profile.drops[0].chanceText, "Unknown chance");
      assert.equal(readEnemyProfile(9), null);
      assert.equal(readEnemyProfile(0), null);
      assert.equal(readEnemyProfile(1.5), null);
    },
  );
});
