// @ts-check

import { readTraitRows } from "../../ui/TraitSummary.js";

/**
 * Read-only profile snapshot for one enemy database record.
 * Only primitives and freshly allocated rows leave this module, so the sheet
 * never wraps live engine data in Vue reactivity.
 * MV-safe: no optional chaining / nullish coalescing.
 */

var DEFAULT_PARAMS = ["MHP", "MMP", "ATK", "DEF", "MAT", "MDF", "AGI", "LUK"];
var DROP_TABLES = {
  1: { table: "$dataItems", kind: "item", label: "Item" },
  2: { table: "$dataWeapons", kind: "weapon", label: "Weapon" },
  3: { table: "$dataArmors", kind: "armor", label: "Armor" },
};

function safeDataArray(globalName) {
  try {
    var arr = window[globalName];
    if (Array.isArray(arr)) {
      return arr;
    }
  } catch (e) {
    // ignore - game globals may be unavailable in preview
  }
  return [];
}

function safeRecord(globalName, id) {
  var rows = safeDataArray(globalName);
  return rows[id] || null;
}

function termList(key, fallback) {
  try {
    var terms = window.$dataSystem && window.$dataSystem.terms;
    var list = terms && terms[key];
    if (Array.isArray(list) && list.length) {
      return list;
    }
  } catch (e) {
    // ignore - fall through to the engine defaults
  }
  return fallback;
}

function switchNames() {
  try {
    var list = window.$dataSystem && window.$dataSystem.switches;
    if (Array.isArray(list)) {
      return list;
    }
  } catch (e) {
    // ignore - fall through to an empty list
  }
  return [];
}

function listName(list, id, fallback) {
  var name = list[id];
  if (typeof name === "string" && name) {
    return name;
  }
  return fallback;
}

function paramNames() {
  return termList("params", DEFAULT_PARAMS);
}

function finiteNumber(value, fallback) {
  var number = Number(value);
  if (Number.isFinite(number)) {
    return number;
  }
  return fallback;
}

function nonNegativeNumber(value) {
  var number = finiteNumber(value, 0);
  return number > 0 ? number : 0;
}

function readAttributes(record) {
  var params = Array.isArray(record.params) ? record.params : [];
  var names = paramNames();
  var count = Math.max(params.length, 8);
  var rows = [];
  for (var i = 0; i < count; i++) {
    var value = Number(params[i]);
    if (Number.isFinite(value)) {
      rows.push({
        id: i,
        name: names[i] || "Param " + i,
        value: value,
      });
    }
  }
  return rows;
}

function readArt(record) {
  var battlerName =
    record && record.battlerName ? String(record.battlerName) : "";
  return {
    battler: !!battlerName,
  };
}

function readDrops(record) {
  var drops = Array.isArray(record.dropItems) ? record.dropItems : [];
  var rows = [];
  for (var i = 0; i < drops.length; i++) {
    var drop = drops[i];
    if (!drop) {
      continue;
    }
    var kind = Number(drop.kind);
    var target = DROP_TABLES[kind];
    if (!target) {
      continue;
    }
    var itemId = finiteNumber(drop.dataId, 0);
    var item = safeRecord(target.table, itemId);
    var denominator = finiteNumber(drop.denominator, 0);
    var chance = 0;
    var chanceText = "Unknown chance";
    if (denominator === 1) {
      chance = 100;
      chanceText = "Always";
    } else if (denominator > 1) {
      chance = Math.round((100 / denominator) * 10) / 10;
      chanceText = "1 in " + denominator + " · " + chance + "%";
    }
    rows.push({
      index: i,
      kind: target.kind,
      itemId: itemId,
      name:
        item && item.name ? String(item.name) : target.label + " #" + itemId,
      denominator: denominator,
      chance: chance,
      chanceText: chanceText,
    });
  }
  return rows;
}

function stateName(id) {
  var row = safeRecord("$dataStates", id);
  return row && row.name ? String(row.name) : "State " + id;
}

function percentRatio(value) {
  var ratio = finiteNumber(value, 0);
  if (ratio < 0) {
    ratio = 0;
  } else if (ratio > 1) {
    ratio = 1;
  }
  return Math.round(ratio * 1000) / 10 + "%";
}

function actionCondition(action) {
  var type = finiteNumber(action.conditionType, 0);
  var first = action.conditionParam1;
  var second = action.conditionParam2;
  switch (type) {
    case 1:
      return "Turn " + nonNegativeNumber(first) + "+";
    case 2:
      return "HP " + percentRatio(first) + "-" + percentRatio(second);
    case 3:
      return "MP " + percentRatio(first) + "-" + percentRatio(second);
    case 4:
      return "State: " + stateName(finiteNumber(first, 0));
    case 5:
      return "Party level " + nonNegativeNumber(first) + "+";
    case 6:
      return (
        "Switch: " +
        listName(
          switchNames(),
          finiteNumber(first, 0),
          "Switch " + finiteNumber(first, 0),
        ) +
        " ON"
      );
    default:
      return "Always";
  }
}

function readActions(record) {
  var actions = Array.isArray(record.actions) ? record.actions : [];
  var rows = [];
  for (var i = 0; i < actions.length; i++) {
    var action = actions[i];
    if (!action) {
      continue;
    }
    var skillId = finiteNumber(action.skillId, 0);
    if (skillId <= 0) {
      continue;
    }
    var skill = safeRecord("$dataSkills", skillId);
    rows.push({
      index: i,
      skillId: skillId,
      name: skill && skill.name ? String(skill.name) : "Skill #" + skillId,
      rating: finiteNumber(action.rating, 0),
      condition: actionCondition(action),
    });
  }
  return rows;
}

/**
 * @param {number} enemyId
 */
export function readEnemyProfile(enemyId) {
  var id = Number(enemyId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  var record = safeRecord("$dataEnemies", id);
  if (!record) {
    return null;
  }

  return {
    id: id,
    name: record.name ? String(record.name) : "Enemy #" + id,
    description:
      typeof record.description === "string"
        ? record.description
        : typeof record.profile === "string"
          ? record.profile
          : "",
    exp: nonNegativeNumber(record.exp),
    gold: nonNegativeNumber(record.gold),
    attributes: readAttributes(record),
    art: readArt(record),
    actions: readActions(record),
    drops: readDrops(record),
    traits: readTraitRows(record.traits),
  };
}
