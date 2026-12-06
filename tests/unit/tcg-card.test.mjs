import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readTcgCard } from "../../cheat-engine/www/cheat/js/ui/TcgCardData.js";

const root = new URL("../../cheat-engine/www/cheat/", import.meta.url);
const source = (path) => readFileSync(new URL(path, root), "utf8");

function createGame() {
  return {
    $dataSystem: {
      currencyUnit: "G",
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
      },
      elements: ["", "Fire", "Ice"],
      skillTypes: ["", "Magic", "Special"],
      weaponTypes: ["", "Sword"],
      armorTypes: ["", "Light Armor"],
      equipTypes: ["", "Weapon", "Shield", "Head", "Body", "Accessory"],
    },
    $dataItems: [
      null,
      {
        id: 1,
        name: "Field Tonic",
        description: "Restores 40% HP.",
        price: 80,
        itypeId: 1,
        iconIndex: 1,
        consumable: true,
        occasion: 0,
        scope: 7,
        effects: [{ code: 11, dataId: 0, value1: 0.4, value2: 20 }],
        params: [],
        traits: [],
        note: "<Rarity: Rare>",
      },
    ],
    $dataWeapons: [
      null,
      {
        id: 1,
        name: "Copper Sabre",
        description: "A reliable blade.",
        price: 400,
        wtypeId: 1,
        etypeId: 1,
        params: [0, 0, 14, 0, 0, 0, 2, 0],
        traits: [{ code: 31, dataId: 1, value: 1 }],
      },
    ],
    $dataArmors: [
      null,
      {
        id: 1,
        name: "Traveller's Coat",
        price: 320,
        atypeId: 1,
        etypeId: 4,
        params: [40, 0, 0, 8, 0, 3, 0, 0],
      },
      {
        id: 2,
        name: "Silver Ring",
        price: 180,
        atypeId: 1,
        etypeId: 5,
        params: [0, 0, 0, 0, 4, 0, 0, 2],
      },
    ],
    $dataSkills: [
      null,
      {
        id: 1,
        name: "Ember Lance",
        description: "A focused lance of flame.",
        iconIndex: 64,
        stypeId: 1,
        hitType: 2,
        mpCost: 12,
        tpCost: 0,
        occasion: 1,
        scope: 1,
        successRate: 95,
        repeats: 1,
        damage: {
          type: 2,
          elementId: 1,
          formula: "a.mat * 2 + 12",
          variance: 10,
          critical: true,
          hitType: 2,
        },
        effects: [{ code: 21, dataId: 2, value1: 0.3, value2: 0 }],
        traits: [{ code: 22, dataId: 0, value: 0.05 }],
        meta: { Rarity: "Rare" },
      },
    ],
    $dataClasses: [
      null,
      {
        id: 1,
        name: "Warrior",
        params: [
          [0, 180, 900],
          [0, 60, 400],
          [0, 14, 120],
          [0, 12, 96],
          [0, 10, 80],
          [0, 10, 82],
          [0, 11, 88],
          [0, 10, 70],
        ],
        expParams: [30, 20, 30, 30],
        learnings: [
          { level: 1, skillId: 1 },
          { level: 5, skillId: 9 },
        ],
        traits: [{ code: 21, dataId: 2, value: 1.15 }],
        note: "<Description: A front-line wayfarer.><Rarity: Uncommon>",
      },
    ],
    $dataStates: [null, null, { id: 2, name: "Burn" }],
  };
}

test("item cards expose a bounded front and a detailed back", () => {
  const game = createGame();
  const card = readTcgCard(game, "item", 1);
  assert.equal(card.title, "Field Tonic");
  assert.equal(card.eyebrow, "Item");
  assert.equal(card.category, "Regular Item");
  assert.equal(card.rarity.key, "rare");
  assert.equal(card.serial, "No. 0001");
  assert.ok(card.stats.some((stat) => stat.label === "Recovery"));
  assert.ok(card.stats.some((stat) => stat.label === "Price"));
  assert.ok(card.badges.some((badge) => badge.label.indexOf("HP") === 0));
  assert.ok(card.facts.some((fact) => fact.label === "Consumable"));
  const titles = card.sections.map((section) => section.title);
  assert.deepEqual(titles.slice(0, 2), ["Description", "Use"]);
  assert.ok(titles.includes("Effects"));
  assert.ok(titles.includes("Trade"));
  const trade = card.sections.find((section) => section.title === "Trade");
  assert.ok(trade.rows.some((row) => row.value === "80 G"));
  assert.equal(game.$dataItems[1].name, "Field Tonic");
  assert.equal(game.$dataItems[1].sections, undefined);
});

test("weapons and armors reuse parameter labels instead of raw indices", () => {
  const game = createGame();
  const weapon = readTcgCard(game, "weapon", 1);
  assert.equal(weapon.accent, "might");
  assert.equal(weapon.eyebrow, "Weapon");
  assert.equal(weapon.category, "Sword");
  assert.ok(weapon.stats.some((stat) => stat.label === "Attack"));
  assert.ok(weapon.badges.some((badge) => badge.label === "Fire attack"));
  assert.ok(
    weapon.sections.some((section) =>
      section.rows.some((row) => row.label.indexOf("Attack Element") === 0),
    ),
  );
  const armor = readTcgCard(game, "armor", 1);
  assert.equal(armor.accent, "guard");
  assert.equal(armor.eyebrow, "Armor");
  assert.equal(armor.category, "Light Armor");
  const accessory = readTcgCard(game, "armor", 2);
  assert.equal(accessory.accent, "accessory");
  assert.equal(accessory.category, "Accessory");
  assert.equal(accessory.accentLabel, "Accessory");
});

test("skills summarize cost, damage and effects without leaking records", () => {
  const game = createGame();
  const card = readTcgCard(game, "skill", 1);
  assert.equal(card.accent, "arcane");
  assert.ok(
    card.stats.some((stat) => stat.label === "MP" && stat.value === "12"),
  );
  const damage = card.sections.find((section) => section.title === "Damage");
  assert.ok(damage.rows.some((row) => row.value === "Fire"));
  assert.ok(damage.rows.some((row) => row.value === "a.mat * 2 + 12"));
  const effects = card.sections.find((section) => section.title === "Effects");
  assert.ok(effects.rows.some((row) => row.value === "Burn 30%"));
  assert.ok(
    card.badges.some(
      (badge) => badge.stateId === 2 && badge.label === "Burn +30%",
    ),
  );
  assert.ok(card.facts.some((fact) => fact.label === "Scope"));
  assert.equal(typeof card.sections[0].text, "string");
});

test("classes show growth, exp curve, traits and learnable skills", () => {
  const game = createGame();
  const card = readTcgCard(game, "class", 1);
  assert.equal(card.accent, "legacy");
  const titles = card.sections.map((section) => section.title);
  assert.ok(titles.includes("Class Description"));
  assert.ok(titles.includes("Growth · Lv1 → Lv99"));
  assert.ok(titles.includes("EXP Curve"));
  assert.ok(titles.includes("Traits"));
  const learnings = card.sections.find(
    (section) => section.title === "Learnable Skills",
  );
  assert.ok(learnings.rows.some((row) => row.value === "Ember Lance"));
  assert.ok(learnings.rows.some((row) => row.value === "Skill #9"));
  assert.ok(card.badges.some((badge) => badge.skillId === 1));
  assert.ok(card.facts.some((fact) => fact.label === "EXP Base"));
});

test("rarity supports MZ metadata and note tags without inventing a value", () => {
  const game = createGame();
  assert.equal(readTcgCard(game, "item", 1).rarity.label, "Rare");
  assert.equal(readTcgCard(game, "skill", 1).rarity.foil, false);
  game.$dataSkills[1].meta.holo = "true";
  assert.equal(readTcgCard(game, "skill", 1).rarity.foil, true);
  game.$dataArmors[1].meta = { rarity: "2" };
  assert.equal(readTcgCard(game, "armor", 1).rarity.key, "uncommon");
  const plain = readTcgCard(game, "weapon", 1);
  assert.equal(plain.rarity, null);
});

test("unknown kinds, unknown ids and text bounds are safe", () => {
  const game = createGame();
  assert.equal(readTcgCard(game, "enemy", 1), null);
  assert.equal(readTcgCard(game, "item", 999), null);
  assert.equal(readTcgCard(null, "item", 1), null);
  game.$dataItems[1].description = "x".repeat(20000);
  const card = readTcgCard(game, "item", 1);
  assert.equal(card.description.length, 8192);
});

test("malformed plugin rows fall back to a readable card", () => {
  const game = createGame();
  Object.defineProperty(game.$dataClasses[1], "params", {
    get() {
      throw new Error("plugin data exploded");
    },
  });
  const card = readTcgCard(game, "class", 1);
  assert.equal(card.title, "Warrior");
  assert.match(card.sections[0].text, /could not be read/);
});

test("card CSS stays compatible with the game's Chromium 65 runtime", () => {
  const css = source("css/main.css");
  const start = css.indexOf("Trading-card tooltips");
  assert.ok(start > 0);
  const block = css.slice(start);
  assert.doesNotMatch(block, /\binset:/);
  assert.doesNotMatch(block, /\bmin\(/);
});

test("only the scoped kinds route to the card layer, in every surface", () => {
  const tooltip = source("components/DatabaseTooltip.js");
  assert.ok(tooltip.includes("TcgCardTooltip"));
  assert.match(tooltip, /isTcgKind/);
  for (const kind of ["item", "weapon", "armor", "skill", "class"])
    assert.ok(tooltip.includes(`"${kind}"`), `missing ${kind} routing`);
  assert.ok(!tooltip.includes('"state", "enemy"'));
  const card = source("components/TcgCard.js");
  assert.match(card, /aria-hidden/);
  assert.match(card, /tabindex="0"/);
  assert.match(card, /mdi-cached/);
  assert.match(card, /onKeydown/);
  assert.match(card, /ArrowLeft/);
  const layer = source("components/TcgCardLayer.js");
  assert.match(layer, /role="dialog"/);
  assert.match(layer, /keyCode !== 27/);
  assert.match(layer, /pointerdown/);
  assert.match(layer, /getBoundingClientRect/);
  assert.match(source("MainComponent.js"), /tcg-card-layer/);
  assert.match(
    readFileSync(new URL("../../preview/preview.js", import.meta.url), "utf8"),
    /TcgCardLayer/,
  );
});
