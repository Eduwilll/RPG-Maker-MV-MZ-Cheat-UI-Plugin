import test from "node:test";
import assert from "node:assert/strict";
import { readActorProfile } from "../../cheat-engine/www/cheat/js/panels/actors/ActorProfileState.js";

function makeActor(overrides = {}) {
  return Object.assign(
    {
      _actorId: 7,
      _level: 9,
      _paramPlus: new Array(10).fill(0),
      _exp: 215,
      hp: 100,
      mp: 50,
      tp: 0,
      level: 9,
      actorId: () => 7,
      name: () => "Rowan",
      nickname: () => "The Wayfarer",
      profile: () => "An original preview character.",
      faceName: () => "Actor1",
      faceIndex: () => 0,
      characterName: () => "$Hero",
      characterIndex: () => 0,
      battlerName: () => "Actor1_1",
      currentClass: () => ({ id: 1 }),
      currentExp: () => 215,
      currentLevelExp: () => 180,
      nextLevelExp: () => 255,
      nextRequiredExp: () => 75,
      isMaxLevel: () => false,
      maxTp: () => 100,
      equipSlots: () => [1, 4],
      equips: () => [
        { id: 1, name: "Copper Sabre", wtypeId: 1 },
        { id: 2, name: "Traveller's Coat", atypeId: 1 },
      ],
      param: (id) => [100, 50, 14, 8, 10, 3, 12, 5, 95, 12][id],
      paramBase: (id) => [100, 50, 14, 8, 10, 3, 12, 5, 90, 10][id],
      allTraits: () => [
        { code: 22, dataId: 0, value: 0.05 },
        { code: 21, dataId: 2, value: 1.5 },
        { code: 21, dataId: 2, value: 0.9 },
        { code: 13, dataId: 2, value: 0.5 },
        { code: 14, dataId: 2, value: 1 },
        { code: 31, dataId: 1, value: 1 },
        { code: 32, dataId: 2, value: 0.25 },
        { code: 51, dataId: 1, value: 1 },
        { code: 52, dataId: 1, value: 1 },
        { code: 64, dataId: 0, value: 1 },
      ],
      skills: () => [{ id: 1, name: "Fire" }],
      states: () => [{ id: 2, name: "Poison" }],
    },
    overrides,
  );
}

function withGame(actor, data, run) {
  const keys = [
    "window",
    "$gameActors",
    "$dataActors",
    "$dataClasses",
    "$dataSkills",
    "$dataStates",
    "$dataSystem",
  ];
  const previous = keys.map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]);
  const system = {
    terms: {
      params: [
        "Max HP",
        "Max MP",
        "Attack",
        "Defense",
        "M.Attack",
        "M.Defense",
        "Agility",
        "Luck",
        "Hit",
        "Evasion",
      ],
      xparams: ["Hit"],
      sparams: ["Target Rate"],
    },
    elements: ["", "Fire"],
    skillTypes: ["", "Magic"],
    weaponTypes: ["", "Sword"],
    armorTypes: ["", "Light"],
    equipTypes: ["", "Weapon", "Shield", "Head", "Body", "Accessory"],
  };
  const window = {
    $dataActors: [
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      {
        id: 7,
        name: "Rowan",
        faceName: "Actor1",
        characterName: "$Hero",
        battlerName: "Actor1_1",
      },
    ],
    $dataClasses: [null, { id: 1, name: "Mage" }],
    $dataSkills: [null, { id: 1, name: "Fire" }],
    $dataStates: [null, { id: 1, name: "Death" }, { id: 2, name: "Poison" }],
    $dataSystem: system,
  };
  try {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      writable: true,
      value: window,
    });
    globalThis.$gameActors = { actor: () => actor };
    globalThis.$dataActors = window.$dataActors;
    globalThis.$dataClasses = window.$dataClasses;
    globalThis.$dataSkills = window.$dataSkills;
    globalThis.$dataStates = window.$dataStates;
    globalThis.$dataSystem = system;
    return run(data);
  } finally {
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
}

test("actor profile snapshots EXP progress within the current level", () => {
  const actor = makeActor();
  withGame(actor, null, () => {
    const profile = readActorProfile(7);
    assert.equal(profile.name, "Rowan");
    assert.equal(profile.nickname, "The Wayfarer");
    assert.equal(profile.className, "Mage");
    assert.equal(profile.exp.current, 215);
    assert.equal(profile.exp.levelStart, 180);
    assert.equal(profile.exp.intoLevel, 35);
    assert.equal(profile.exp.required, 75);
    assert.equal(profile.exp.percent, 47);
    assert.equal(profile.exp.available, true);
  });
});

test("actor profile reads artwork, equipment, attributes, skills and states", () => {
  const actor = makeActor();
  withGame(actor, null, () => {
    const profile = readActorProfile(7);
    assert.deepEqual(profile.art, {
      portrait: true,
      character: true,
      battler: true,
    });
    assert.deepEqual(profile.equipment, [
      {
        index: 0,
        slot: "Weapon",
        itemId: 1,
        name: "Copper Sabre",
        kind: "weapon",
        empty: false,
      },
      {
        index: 1,
        slot: "Body",
        itemId: 2,
        name: "Traveller's Coat",
        kind: "armor",
        empty: false,
      },
    ]);
    assert.equal(profile.attributes.length, 10);
    assert.equal(profile.attributes[0].name, "Max HP");
    assert.equal(profile.attributes[2].value, 14);
    assert.equal(profile.attributes[8].name, "Hit");
    assert.equal(profile.attributes[8].value, 95);
    assert.deepEqual(profile.skills, [{ id: 1, name: "Fire" }]);
    assert.deepEqual(profile.states, [{ id: 2, name: "Poison" }]);
  });
});

test("actor profile groups plugin-extended traits from every trait source", () => {
  const actor = makeActor();
  withGame(actor, null, () => {
    const profile = readActorProfile(7);
    const rows = Object.fromEntries(
      profile.traits.map((row) => [row.id, row.items]),
    );
    assert.deepEqual(rows.stateRates, ["Poison ×50%"]);
    assert.deepEqual(rows.stateResist, ["Poison"]);
    assert.deepEqual(rows.paramRates, ["Attack ×135%"]);
    assert.deepEqual(rows.xparams, ["Hit +5%"]);
    assert.deepEqual(rows.attackElements, ["Fire"]);
    assert.deepEqual(rows.attackStates, ["Poison 25%"]);
    const attackStates = profile.traits.find(
      (row) => row.id === "attackStates",
    );
    assert.deepEqual(attackStates.itemIcons, [{ kind: "state", id: 2 }]);
    assert.equal(profile.attributes[0].icon, "mdi-heart");
    assert.equal(profile.attributes[2].icon, "mdi-sword");
    assert.deepEqual(rows.weaponTypes, ["Sword"]);
    assert.deepEqual(rows.armorTypes, ["Light"]);
    assert.deepEqual(rows.partyAbilities, ["Encounter Half"]);
  });
});

test("actor profile tolerates missing progress, traits and equipment methods", () => {
  const actor = makeActor({
    _exp: 40,
    currentExp: () => 40,
    currentLevelExp: undefined,
    nextLevelExp: undefined,
    nextRequiredExp: () => 100,
    isMaxLevel: () => false,
    equipSlots: undefined,
    equips: undefined,
    allTraits: undefined,
  });
  withGame(actor, null, () => {
    const profile = readActorProfile(7);
    assert.equal(profile.exp.intoLevel, 40);
    assert.equal(profile.exp.required, 100);
    assert.equal(profile.exp.percent, 40);
    assert.deepEqual(profile.equipment, []);
    assert.deepEqual(profile.traits, []);
  });
});

test("actor profile hides progress and reports max level", () => {
  const actor = makeActor({
    isMaxLevel: () => true,
    nextLevelExp: () => 180,
  });
  withGame(actor, null, () => {
    const profile = readActorProfile(7);
    assert.equal(profile.exp.available, false);
    assert.equal(profile.exp.maxed, true);
    assert.equal(profile.exp.percent, 0);
  });
});
