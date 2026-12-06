// @ts-check

/**
 * Read-only trading-card view models for items, weapons, armors, skills and
 * classes. The card layer only ever receives detached text primitives, never a
 * live database record, so a tooltip can never mutate the game.
 *
 * MV-safe: no optional chaining / nullish coalescing / Array.prototype.flat.
 */

import {
  databaseParamNames,
  formatEffect,
  formatTrait,
} from "./DatabaseDetails.js";

const TABLES = {
  item: "$dataItems",
  weapon: "$dataWeapons",
  armor: "$dataArmors",
  skill: "$dataSkills",
  class: "$dataClasses",
};

const PARAM_FALLBACK = [
  "Max HP",
  "Max MP",
  "Attack",
  "Defense",
  "Magic",
  "Magic Defense",
  "Agility",
  "Luck",
];
const MAX_TEXT = 8192;
const MAX_SECTIONS = 12;
const MAX_ROWS = 80;
const MAX_ROW_TEXT = 190;

const ITEM_TYPES = {
  1: "Regular Item",
  2: "Key Item",
  3: "Hidden Item A",
  4: "Hidden Item B",
};
const OCCASIONS = { 0: "Always", 1: "Battle Only", 2: "Menu Only", 3: "Never" };
const OCCASIONS_SHORT = { 0: "Always", 1: "Battle", 2: "Menu", 3: "Never" };
const SCOPES = {
  0: "None",
  1: "One Enemy",
  2: "All Enemies",
  3: "One Ally",
  4: "All Allies",
  5: "One Ally (Dead)",
  6: "All Allies (Dead)",
  7: "User",
  8: "One Ally or User",
  9: "All Allies or User",
  10: "One Dead Ally",
  11: "All Dead Allies",
};
const DAMAGE_TYPES = {
  0: "None",
  1: "Physical HP",
  2: "Magical HP",
  3: "Certain HP",
  4: "Physical MP",
  5: "Magical MP",
  6: "Certain MP",
};
const HIT_TYPES = {
  0: "Certain",
  1: "Physical",
  2: "Magical",
};
const RARITY_KEYS = ["common", "uncommon", "rare", "epic", "legendary"];
const RARITY_LABELS = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};
const ACCENT_LABELS = {
  vital: "Restorative",
  relic: "Relic",
  quest: "Key Item",
  might: "Might",
  guard: "Guard",
  accessory: "Accessory",
  arcane: "Arcane",
  legacy: "Legacy",
};

function bounded(value, maximum) {
  if (value === undefined || value === null) return "";
  var text = String(value).trim();
  return text.length > maximum ? text.slice(0, maximum) : text;
}

function number(value, fallback) {
  var parsed = Number(value);
  return Number.isFinite(parsed)
    ? parsed
    : fallback === undefined
      ? 0
      : fallback;
}

function systemValue(game, key, index) {
  var system = game && game.$dataSystem;
  var list = system && system[key];
  return list && list[index] ? String(list[index]) : "";
}

function metaValue(record, tag) {
  var meta = record && record.meta;
  if (meta && typeof meta === "object") {
    for (var key in meta) {
      if (!Object.prototype.hasOwnProperty.call(meta, key)) continue;
      if (key.toLowerCase() !== tag.toLowerCase()) continue;
      var value = meta[key];
      if (typeof value === "string") return bounded(value, 120);
      if (typeof value === "number") return String(value);
    }
  }
  var note = record && typeof record.note === "string" ? record.note : "";
  if (!note) return "";
  var pattern = new RegExp("<" + tag + ":([^>]*)>", "i");
  var match = pattern.exec(note);
  return match ? bounded(match[1], 120) : "";
}

function descriptionOf(record) {
  return bounded(
    record.description || metaValue(record, "description") || "",
    MAX_TEXT,
  );
}

function readRarity(record) {
  var raw =
    metaValue(record, "rarity") ||
    metaValue(record, "grade") ||
    metaValue(record, "tier");
  if (!raw) return null;
  var key = raw.toLowerCase().replace(/[^a-z]/g, "");
  var numeric = parseInt(raw, 10);
  if (RARITY_KEYS.indexOf(key) < 0) {
    if (numeric >= 1 && numeric <= 5) key = RARITY_KEYS[numeric - 1];
    else key = "";
  }
  if (!key) return null;
  return {
    key: key,
    label: RARITY_LABELS[key],
    foil:
      key === "epic" ||
      key === "legendary" ||
      !!metaValue(record, "holo") ||
      !!metaValue(record, "foil"),
  };
}

function percent(value) {
  var rounded = Math.round(Number(value) * 10000) / 100;
  return (rounded > 0 ? "+" : "") + rounded + "%";
}

function recoveryText(value1, value2) {
  var ratio = number(value1, 0);
  var flat = number(value2, 0);
  var text = ratio ? percent(ratio) : "";
  if (flat) text += (text ? " +" : "+") + flat;
  return text || "0";
}

function signed(value) {
  return (value > 0 ? "+" : "") + value;
}

function splitLine(line) {
  var text = bounded(line, MAX_ROW_TEXT);
  var equals = text.indexOf(" = ");
  if (equals > 0) {
    return { label: text.slice(0, equals), value: text.slice(equals + 3) };
  }
  var colon = text.indexOf(": ");
  if (colon > 0) {
    return { label: text.slice(0, colon), value: text.slice(colon + 2) };
  }
  return { label: "", value: text };
}

function section(title, rows, text) {
  var result = { title: title, rows: [], text: "" };
  if (text) result.text = bounded(text, MAX_TEXT);
  if (Array.isArray(rows)) {
    var kept = [];
    for (var i = 0; i < rows.length && kept.length < MAX_ROWS; i++) {
      var row = rows[i];
      if (!row) continue;
      var label = bounded(row[0], 48);
      var value = bounded(row[1], MAX_ROW_TEXT);
      if (value === "") continue;
      kept.push({ label: label, value: value });
    }
    result.rows = kept;
  }
  return result;
}

function traitRows(game, record) {
  var rows = [];
  var traits = record && record.traits;
  if (!Array.isArray(traits)) return rows;
  for (var i = 0; i < traits.length && i < MAX_ROWS; i++) {
    try {
      var parsed = splitLine(formatTrait(game, traits[i]));
      if (parsed.value) rows.push([parsed.label, parsed.value]);
    } catch (error) {
      // A plugin-shaped trait must not hide the rest of the card.
    }
  }
  return rows;
}

function effectRows(game, record) {
  var rows = [];
  var effects = record && record.effects;
  if (!Array.isArray(effects)) return rows;
  for (var i = 0; i < effects.length && i < MAX_ROWS; i++) {
    try {
      var parsed = splitLine(formatEffect(game, effects[i]));
      if (parsed.value) rows.push([parsed.label, parsed.value]);
    } catch (error) {
      // A plugin-shaped effect must not hide the rest of the card.
    }
  }
  return rows;
}

function paramRows(game, record) {
  var rows = [];
  var params = record && record.params;
  if (!Array.isArray(params)) return rows;
  var names = databaseParamNames(game);
  for (var i = 0; i < params.length && i < 8; i++) {
    var value = params[i];
    if (Array.isArray(value)) continue;
    value = number(value, 0);
    if (value === 0) continue;
    rows.push([
      names[i] || PARAM_FALLBACK[i] || "Parameter " + (i + 1),
      signed(value),
    ]);
  }
  return rows;
}

function stat(label, value, tone) {
  return { label: label, value: value, tone: tone || "neutral" };
}

function stateName(game, id) {
  if (Number(id) === 0) return "Normal attack states";
  return game.$dataStates && game.$dataStates[id]
    ? String(game.$dataStates[id].name || "State " + id)
    : "State " + id;
}

function skillName(game, id) {
  return game.$dataSkills && game.$dataSkills[id]
    ? String(game.$dataSkills[id].name || "Skill " + id)
    : "Skill " + id;
}

function elementName(game, id) {
  return systemValue(game, "elements", id) || "Element " + id;
}

function animationName(game, id) {
  return game.$dataAnimations && game.$dataAnimations[id]
    ? String(game.$dataAnimations[id].name || "")
    : "";
}

function badge(icon, label, tone) {
  return {
    icon: icon || "",
    label: bounded(label, 48),
    tone: tone || "neutral",
  };
}

function stateBadge(id, label, tone) {
  return {
    stateId: number(id, 0) > 0 ? number(id, 0) : 0,
    label: bounded(label, 48),
    tone: tone || "neutral",
  };
}

function skillBadge(id, label, tone) {
  return {
    skillId: number(id, 0) > 0 ? number(id, 0) : 0,
    label: bounded(label, 48),
    tone: tone || "neutral",
  };
}

function dotBadge(label, tone) {
  return { dot: true, label: bounded(label, 48), tone: tone || "neutral" };
}

function compactTraitText(game, row) {
  var text = formatTrait(game, row);
  var equals = text.lastIndexOf(" = ");
  return equals > 0 ? text.slice(0, equals) : text;
}

function effectBadges(game, record) {
  var badges = [];
  var effects = record && record.effects;
  if (!Array.isArray(effects)) return badges;
  for (var i = 0; i < effects.length && badges.length < 6; i++) {
    var effect = effects[i];
    if (!effect) continue;
    var code = number(effect.code, 0);
    if (code === 11) {
      badges.push(
        badge(
          "mdi-heart",
          "HP " + recoveryText(effect.value1, effect.value2),
          "positive",
        ),
      );
    } else if (code === 12) {
      badges.push(
        badge(
          "mdi-flask",
          "MP " + recoveryText(effect.value1, effect.value2),
          "positive",
        ),
      );
    } else if (code === 13) {
      badges.push(
        badge("mdi-star", "TP " + signed(number(effect.value1, 0)), "positive"),
      );
    } else if (code === 21) {
      badges.push(
        stateBadge(
          effect.dataId,
          stateName(game, effect.dataId) + " " + percent(effect.value1),
          "negative",
        ),
      );
    } else if (code === 22) {
      badges.push(
        stateBadge(
          effect.dataId,
          "Cure " + stateName(game, effect.dataId),
          "positive",
        ),
      );
    } else if (code === 31 || code === 32) {
      var param = databaseParamNames(game)[number(effect.dataId, 0)] || "Param";
      badges.push(
        badge(
          "mdi-arrow-up",
          param + (code === 31 ? " up" : " down"),
          code === 31 ? "positive" : "negative",
        ),
      );
      if (code === 32) badges[badges.length - 1].down = true;
    } else if (code === 33 || code === 34) {
      var cleared =
        databaseParamNames(game)[number(effect.dataId, 0)] || "Param";
      badges.push(badge("mdi-cancel", "Clear " + cleared, "neutral"));
    } else if (code === 42) {
      var grown = databaseParamNames(game)[number(effect.dataId, 0)] || "Param";
      badges.push(
        badge("mdi-star", grown + " +" + number(effect.value1, 0), "positive"),
      );
    } else if (code === 43) {
      badges.push(
        skillBadge(
          effect.dataId,
          "Learn " + skillName(game, effect.dataId),
          "positive",
        ),
      );
    } else if (code === 44) {
      var event =
        game.$dataCommonEvents && game.$dataCommonEvents[effect.dataId]
          ? game.$dataCommonEvents[effect.dataId].name
          : "Common event";
      badges.push(badge("mdi-book-open-variant", "Event: " + event, "neutral"));
    } else if (code === 41) {
      badges.push(badge("mdi-auto-fix", "Special effect", "neutral"));
    }
  }
  return badges;
}

function traitBadges(game, record) {
  var badges = [];
  var traits = record && record.traits;
  if (!Array.isArray(traits)) return badges;
  for (var i = 0; i < traits.length && badges.length < 6; i++) {
    var row = traits[i];
    if (!row) continue;
    var code = number(row.code, 0);
    var dataId = number(row.dataId, 0);
    var value = row.value;
    if (code === 11) {
      badges.push(
        dotBadge(
          elementName(game, dataId) + " " + percent(value),
          number(value, 1) >= 1 ? "positive" : "negative",
        ),
      );
    } else if (code === 12) {
      var debuff = databaseParamNames(game)[dataId] || "Param";
      badges.push(dotBadge(debuff + " " + percent(value), "neutral"));
    } else if (code === 13) {
      badges.push(
        stateBadge(
          dataId,
          stateName(game, dataId) + " " + percent(value),
          number(value, 1) <= 1 ? "positive" : "negative",
        ),
      );
    } else if (code === 14) {
      badges.push(
        stateBadge(dataId, "Resist " + stateName(game, dataId), "positive"),
      );
    } else if (code === 21) {
      var param = databaseParamNames(game)[dataId] || "Param";
      badges.push(
        dotBadge(
          param + " " + percent(value),
          number(value, 1) >= 1 ? "positive" : "negative",
        ),
      );
    } else if (code === 22 || code === 23) {
      var formatted = formatTrait(game, row);
      var colon = formatted.indexOf(": ");
      var equals = formatted.lastIndexOf(" = ");
      var label =
        colon >= 0
          ? formatted.slice(colon + 2, equals > colon ? equals : undefined)
          : formatted;
      if (equals > 0) label += " " + formatted.slice(equals + 3);
      badges.push(badge("mdi-star", label, "neutral"));
    } else if (code === 31) {
      badges.push(dotBadge(elementName(game, dataId) + " attack", "neutral"));
    } else if (code === 32) {
      badges.push(
        stateBadge(
          dataId,
          "Inflict " + stateName(game, dataId) + " " + percent(value),
          "negative",
        ),
      );
    } else if (code === 43) {
      badges.push(
        skillBadge(dataId, "Learn " + skillName(game, dataId), "positive"),
      );
    } else if (code === 44) {
      badges.push(
        skillBadge(dataId, "Seal " + skillName(game, dataId), "negative"),
      );
    } else if (code === 51 || code === 52) {
      var equip =
        (code === 51
          ? systemValue(game, "weaponTypes", dataId)
          : systemValue(game, "armorTypes", dataId)) || "Equip";
      badges.push(badge("mdi-sword-cross", "Equip " + equip, "neutral"));
    } else if (code === 53 || code === 54) {
      badges.push(
        badge(
          "mdi-lock",
          (code === 53 ? "Lock " : "Seal ") + "slot",
          "negative",
        ),
      );
    } else if (code === 61) {
      badges.push(
        badge("mdi-repeat", "Extra action " + percent(value), "positive"),
      );
    } else if (code === 63) {
      badges.push(badge("mdi-skull", compactTraitText(game, row), "negative"));
    } else if (code === 64) {
      badges.push(
        badge("mdi-account-group", compactTraitText(game, row), "positive"),
      );
    } else {
      badges.push(badge("mdi-star", compactTraitText(game, row), "neutral"));
    }
  }
  return badges;
}

function learningBadges(game, record) {
  var badges = [];
  var learnings = record && record.learnings;
  if (!Array.isArray(learnings)) return badges;
  for (var i = 0; i < learnings.length && badges.length < 3; i++) {
    var learning = learnings[i];
    if (!learning) continue;
    badges.push(
      skillBadge(
        learning.skillId,
        "Lv " +
          number(learning.level, 0) +
          " " +
          skillName(game, learning.skillId),
        "neutral",
      ),
    );
  }
  if (learnings.length > badges.length)
    badges.push(
      dotBadge(
        "+" + (learnings.length - badges.length) + " more skills",
        "neutral",
      ),
    );
  return badges;
}

function factsFor(game, kind, record) {
  var facts = [];
  function add(label, value) {
    if (facts.length >= 6) return;
    if (value === undefined || value === null || value === "") return;
    facts.push({ label: label, value: bounded(value, 48) });
  }
  var animation = animationName(game, record.animationId);
  if (kind === "item") {
    add("Consumable", record.consumable ? "Yes" : "No");
    add("Occasion", OCCASIONS[number(record.occasion, 0)] || "Always");
    if (number(record.scope, 0) > 0)
      add("Scope", SCOPES[number(record.scope, 0)] || "");
    if (record.hitType !== undefined)
      add("Hit", HIT_TYPES[number(record.hitType, 0)] || "");
    if (number(record.speed, 0) !== 0)
      add("Speed", signed(number(record.speed, 0)));
    if (number(record.successRate, 100) !== 100)
      add("Success", number(record.successRate, 100) + "%");
    if (number(record.repeats, 1) > 1)
      add("Repeats", number(record.repeats, 1));
    if (number(record.tpGain, 0) > 0) add("TP Gain", number(record.tpGain, 0));
    if (number(record.price, 0) > 0)
      add(
        "Sell",
        Math.floor(number(record.price, 0) / 2) +
          " " +
          ((game.$dataSystem && game.$dataSystem.currencyUnit) || "Gold"),
      );
    add("Animation", animation);
  } else if (kind === "weapon" || kind === "armor") {
    add("Slot", systemValue(game, "equipTypes", number(record.etypeId, 0)));
    add("Type", categoryFor(game, kind, record));
    if (number(record.price, 0) > 0)
      add(
        "Sell",
        Math.floor(number(record.price, 0) / 2) +
          " " +
          ((game.$dataSystem && game.$dataSystem.currencyUnit) || "Gold"),
      );
    add("Animation", animation);
  } else if (kind === "skill") {
    if (number(record.scope, 0) > 0)
      add("Scope", SCOPES[number(record.scope, 0)] || "");
    add("Occasion", OCCASIONS[number(record.occasion, 0)] || "");
    if (record.hitType !== undefined)
      add("Hit", HIT_TYPES[number(record.hitType, 0)] || "");
    if (number(record.speed, 0) !== 0)
      add("Speed", signed(number(record.speed, 0)));
    if (number(record.successRate, 100) !== 100)
      add("Success", number(record.successRate, 100) + "%");
    if (number(record.repeats, 1) > 1)
      add("Repeats", number(record.repeats, 1));
    if (number(record.tpGain, 0) > 0) add("TP Gain", number(record.tpGain, 0));
    add("Animation", animation);
  } else if (kind === "class") {
    if (Array.isArray(record.expParams)) {
      add("EXP Base", number(record.expParams[0], 0));
      add("EXP Extra", number(record.expParams[1], 0));
    }
    add(
      "Skills",
      Array.isArray(record.learnings) ? record.learnings.length : 0,
    );
    add("Traits", Array.isArray(record.traits) ? record.traits.length : 0);
  }
  return facts;
}

function damageBadges(game, record) {
  var badges = [];
  var damage = record && record.damage;
  if (!damage) return badges;
  var type = number(damage.type, 0);
  if (!type) return badges;
  var label = DAMAGE_TYPES[type] || "Damage";
  var recovery = type === 3 || type === 6;
  badges.push(dotBadge(label, recovery ? "positive" : "negative"));
  var element = number(damage.elementId, 0);
  if (element > 0) badges.push(dotBadge(elementName(game, element), "neutral"));
  return badges;
}

function frontBadges(game, kind, record) {
  var badges = [];
  if (kind === "item" || kind === "skill") {
    badges = badges.concat(damageBadges(game, record));
    badges = badges.concat(effectBadges(game, record));
  }
  badges = badges.concat(traitBadges(game, record));
  if (kind === "class") badges = badges.concat(learningBadges(game, record));
  if (!badges.length && kind === "item" && number(record.itypeId, 1) === 2)
    badges.push(badge("mdi-star", "Key item", "positive"));
  if (!badges.length && (kind === "weapon" || kind === "armor"))
    badges.push(
      badge(
        kind === "armor" && isAccessory(game, record)
          ? "mdi-star"
          : "mdi-sword-cross",
        categoryFor(game, kind, record),
        "neutral",
      ),
    );
  return badges.slice(0, 6);
}

function priceStat(game, record) {
  var price = number(record.price, 0);
  if (price <= 0) return null;
  var currency = (game.$dataSystem && game.$dataSystem.currencyUnit) || "Gold";
  return stat("Price", price + " " + currency, "cost");
}

function statsFor(game, kind, record) {
  try {
    return buildStats(game, kind, record);
  } catch (error) {
    return [];
  }
}

function buildStats(game, kind, record) {
  var stats = [];
  var effects = Array.isArray(record.effects) ? record.effects : [];

  if (kind === "item") {
    for (var i = 0; i < effects.length && stats.length < 1; i++) {
      var effect = effects[i];
      if (!effect) continue;
      if (effect.code === 11) {
        var hp = number(effect.value1, 0);
        stats.push(
          stat("Recovery", recoveryText(hp, effect.value2), "positive"),
        );
      } else if (effect.code === 12) {
        var mp = number(effect.value1, 0);
        stats.push(stat("MP", recoveryText(mp, effect.value2), "positive"));
      } else if (effect.code === 13) {
        stats.push(stat("TP", signed(number(effect.value1, 0)), "positive"));
      }
    }
    var price = priceStat(game, record);
    if (price) stats.push(price);
  }

  if (kind === "weapon" || kind === "armor") {
    var params = Array.isArray(record.params) ? record.params : [];
    var names = databaseParamNames(game);
    for (var j = 0; j < params.length && stats.length < 3; j++) {
      var value = number(params[j], 0);
      if (value === 0) continue;
      stats.push(
        stat(
          names[j] || PARAM_FALLBACK[j] || "Effect",
          signed(value),
          value > 0 ? "positive" : "negative",
        ),
      );
    }
    var weaponPrice = priceStat(game, record);
    if (weaponPrice) stats.push(weaponPrice);
  }

  if (kind === "skill") {
    var mpCost = number(record.mpCost, 0);
    var tpCost = number(record.tpCost, 0);
    if (mpCost > 0) stats.push(stat("MP", String(mpCost), "cost"));
    if (tpCost > 0) stats.push(stat("TP", String(tpCost), "cost"));
    var elementId = record.damage && number(record.damage.elementId, 0);
    if (elementId > 0)
      stats.push(
        stat(
          "Element",
          systemValue(game, "elements", elementId) || "Element " + elementId,
          "neutral",
        ),
      );
    var success = number(record.successRate, 100);
    if (success < 100) stats.push(stat("Success", success + "%", "neutral"));
    var repeats = number(record.repeats, 1);
    if (repeats > 1) stats.push(stat("Repeats", String(repeats), "neutral"));
    var damageType = record.damage && number(record.damage.type, 0);
    if (damageType > 0)
      stats.push(stat("Kind", DAMAGE_TYPES[damageType] || "Damage", "neutral"));
  }

  if (kind === "class") {
    var growth = Array.isArray(record.params) ? record.params : [];
    var paramNames = databaseParamNames(game);
    for (var k = 0; k < growth.length && stats.length < 2; k++) {
      var curve = growth[k];
      if (!Array.isArray(curve) || !curve.length) continue;
      var top = number(curve[curve.length - 1], 0);
      if (!top) continue;
      stats.push(
        stat(
          paramNames[k] || PARAM_FALLBACK[k] || "Parameter " + (k + 1),
          String(top),
          "positive",
        ),
      );
    }
    var learnings = Array.isArray(record.learnings) ? record.learnings : [];
    if (learnings.length)
      stats.push(stat("Skills", String(learnings.length), "neutral"));
  }

  return stats.slice(0, 3);
}

function isAccessory(game, record) {
  var etype = number(record.etypeId, 0);
  var slot = systemValue(game, "equipTypes", etype).toLowerCase();
  var type = systemValue(
    game,
    "armorTypes",
    number(record.atypeId, 0),
  ).toLowerCase();
  return (
    etype === 5 ||
    slot.indexOf("accessor") >= 0 ||
    type.indexOf("accessor") >= 0
  );
}

function categoryFor(game, kind, record) {
  if (kind === "item") return ITEM_TYPES[number(record.itypeId, 1)] || "Item";
  if (kind === "weapon")
    return (
      systemValue(game, "weaponTypes", number(record.wtypeId, 0)) || "Weapon"
    );
  if (kind === "armor") {
    if (isAccessory(game, record)) return "Accessory";
    return (
      systemValue(game, "armorTypes", number(record.atypeId, 0)) || "Armor"
    );
  }
  if (kind === "skill")
    return (
      systemValue(game, "skillTypes", number(record.stypeId, 1)) || "Skill"
    );
  return "Character Class";
}

function kindLabel(kind) {
  return (
    {
      item: "Item",
      weapon: "Weapon",
      armor: "Armor",
      skill: "Skill",
      class: "Class",
    }[kind] || "Record"
  );
}

function accentFor(game, kind, record) {
  if (kind === "item") {
    if (number(record.itypeId, 1) === 2) return "quest";
    if (record.consumable) return "vital";
    return "relic";
  }
  if (kind === "weapon") return "might";
  if (kind === "armor")
    return isAccessory(game, record) ? "accessory" : "guard";
  if (kind === "class") return "legacy";
  if (kind === "skill") {
    var damageType = record.damage && number(record.damage.type, 0);
    if (damageType === 2 || damageType === 5) return "arcane";
    if (damageType === 1 || damageType === 4) return "might";
    var stype = number(record.stypeId, 0);
    if (stype === 2) return "relic";
    return "arcane";
  }
  return "relic";
}

function skillSections(game, record) {
  var sections = [];
  var skill = [];
  var stype = systemValue(game, "skillTypes", number(record.stypeId, 0));
  if (stype) skill.push(["Type", stype]);
  skill.push(["Occasion", OCCASIONS[number(record.occasion, 0)] || "Always"]);
  var scope = SCOPES[number(record.scope, 0)];
  if (record.scope !== undefined && scope) skill.push(["Scope", scope]);
  var damage = record.damage || {};
  var damageType = number(damage.type, 0);
  if (damageType > 0)
    skill.push(["Damage", DAMAGE_TYPES[damageType] || "Damage " + damageType]);
  var hitType = number(
    record.hitType === undefined ? damage.hitType : record.hitType,
    0,
  );
  if (damageType > 0) skill.push(["Hit", HIT_TYPES[hitType] || "Certain"]);
  if (number(record.mpCost, 0))
    skill.push(["MP Cost", String(number(record.mpCost, 0))]);
  if (number(record.tpCost, 0))
    skill.push(["TP Cost", String(number(record.tpCost, 0))]);
  if (number(record.tpGain, 0))
    skill.push(["TP Gain", String(number(record.tpGain, 0))]);
  var success = number(record.successRate, 100);
  if (success !== 100) skill.push(["Success", success + "%"]);
  var repeats = number(record.repeats, 1);
  if (repeats > 1) skill.push(["Repeats", String(repeats)]);
  var speed = number(record.speed, 0);
  if (speed !== 0) skill.push(["Speed", signed(speed)]);
  var required = [];
  if (number(record.requiredWtypeId1, 0))
    required.push(systemValue(game, "weaponTypes", record.requiredWtypeId1));
  if (number(record.requiredWtypeId2, 0))
    required.push(systemValue(game, "weaponTypes", record.requiredWtypeId2));
  if (required.length) skill.push(["Requires", required.join(" or ")]);
  sections.push(section("Skill", skill));

  if (damageType > 0) {
    var damageRows = [];
    var elementId = number(damage.elementId, 0);
    if (elementId > 0)
      damageRows.push([
        "Element",
        systemValue(game, "elements", elementId) || "Element " + elementId,
      ]);
    if (damage.formula)
      damageRows.push(["Formula", bounded(damage.formula, MAX_ROW_TEXT)]);
    if (Number(damage.variance) !== 0)
      damageRows.push(["Variance", number(damage.variance, 0) + "%"]);
    if (damage.critical) damageRows.push(["Critical", "Yes"]);
    sections.push(section("Damage", damageRows));
  }

  var effects = effectRows(game, record);
  if (effects.length) sections.push(section("Effects", effects));
  var traits = traitRows(game, record);
  if (traits.length) sections.push(section("Traits", traits));
  return sections;
}

function itemSections(game, kind, record) {
  var sections = [];
  var use = [];
  if (kind === "item")
    use.push(["Type", ITEM_TYPES[number(record.itypeId, 1)] || "Item"]);
  if (kind === "item")
    use.push(["Consumable", record.consumable ? "Yes" : "No"]);
  if (kind === "item")
    use.push(["Occasion", OCCASIONS[number(record.occasion, 0)] || "Always"]);
  var scope = SCOPES[number(record.scope, 0)];
  if (scope && scope !== "None") use.push(["Scope", scope]);
  if (kind === "weapon")
    use.push([
      "Weapon Type",
      systemValue(game, "weaponTypes", number(record.wtypeId, 0)) || "Weapon",
    ]);
  if (kind === "armor")
    use.push([
      "Armor Type",
      systemValue(game, "armorTypes", number(record.atypeId, 0)) || "Armor",
    ]);
  var etype = number(record.etypeId, 0);
  if (etype > 0)
    use.push([
      "Equip Slot",
      systemValue(game, "equipTypes", etype) || "Slot " + etype,
    ]);
  sections.push(section(kind === "item" ? "Use" : "Equipment", use));

  var params = paramRows(game, record);
  if (params.length) sections.push(section("Parameters", params));
  var effects = effectRows(game, record);
  if (effects.length) sections.push(section("Effects", effects));
  var traits = traitRows(game, record);
  if (traits.length) sections.push(section("Traits", traits));

  var trade = [];
  var price = number(record.price, 0);
  if (price > 0) {
    var currency =
      (game.$dataSystem && game.$dataSystem.currencyUnit) || "Gold";
    trade.push(["Price", price + " " + currency]);
    trade.push(["Sell Value", Math.floor(price / 2) + " " + currency]);
  }
  if (trade.length) sections.push(section("Trade", trade));
  return sections;
}

function classSections(game, record) {
  var sections = [];
  var growth = Array.isArray(record.params) ? record.params : [];
  var rows = [];
  var names = databaseParamNames(game);
  for (var i = 0; i < growth.length && i < 8; i++) {
    var curve = growth[i];
    if (!Array.isArray(curve) || !curve.length) continue;
    var first = number(curve[1] === undefined ? curve[0] : curve[1], 0);
    var last = number(curve[curve.length - 1], 0);
    if (!first && !last) continue;
    rows.push([
      names[i] || PARAM_FALLBACK[i] || "Parameter " + (i + 1),
      first + " \u2192 " + last,
    ]);
  }
  if (rows.length) sections.push(section("Growth · Lv1 → Lv99", rows));

  var exp = record.expParams;
  if (Array.isArray(exp) && exp.length >= 2) {
    sections.push(
      section("EXP Curve", [
        ["Base", String(number(exp[0], 0))],
        ["Extra", String(number(exp[1], 0))],
        ["Acceleration", number(exp[2], 0) + " / " + number(exp[3], 0)],
      ]),
    );
  }

  var learnings = Array.isArray(record.learnings) ? record.learnings : [];
  var learningRows = [];
  for (var j = 0; j < learnings.length && j < 48; j++) {
    var learning = learnings[j];
    if (!learning) continue;
    var skill =
      game.$dataSkills && game.$dataSkills[learning.skillId]
        ? game.$dataSkills[learning.skillId].name
        : "Skill #" + learning.skillId;
    learningRows.push(["Lv " + number(learning.level, 0), bounded(skill, 80)]);
  }
  if (learningRows.length) {
    if (learnings.length > learningRows.length)
      learningRows.push([
        "",
        "+" + (learnings.length - learningRows.length) + " more",
      ]);
    sections.push(section("Learnable Skills", learningRows));
  }

  var traits = traitRows(game, record);
  if (traits.length) sections.push(section("Traits", traits));
  return sections;
}

function descriptionSection(record, kind) {
  var description = descriptionOf(record);
  if (!description) return null;
  var title = kind === "class" ? "Class Description" : "Description";
  return section(title, [], description);
}

/**
 * @param {any} game
 * @param {string} kind
 * @param {number} id
 * @returns {any | null}
 */
function buildTcgCard(game, kind, id) {
  if (!game || !Object.prototype.hasOwnProperty.call(TABLES, kind)) return null;
  var table = game[TABLES[kind]];
  var record = table && table[Number(id)];
  if (!record || typeof record !== "object") return null;

  var title = bounded(record.name, 128) || "#" + Number(id);
  var category = categoryFor(game, kind, record);
  var accent = accentFor(game, kind, record);
  var rarity = readRarity(record);
  var description = descriptionOf(record);

  var sections = [];
  var descriptionEntry = descriptionSection(record, kind);
  if (descriptionEntry) sections.push(descriptionEntry);

  if (kind === "skill") sections = sections.concat(skillSections(game, record));
  else if (kind === "class")
    sections = sections.concat(classSections(game, record));
  else sections = sections.concat(itemSections(game, kind, record));

  var footer = rarity ? [ACCENT_LABELS[accent] || kindLabel(kind)] : [];

  return {
    kind: kind,
    id: Number(id),
    title: title,
    category: category,
    eyebrow: kindLabel(kind),
    accent: accent,
    accentLabel: ACCENT_LABELS[accent] || "",
    rarity: rarity,
    serial: "No. " + String(Number(id)).padStart(4, "0"),
    description: description,
    stats: statsFor(game, kind, record),
    badges: frontBadges(game, kind, record),
    facts: factsFor(game, kind, record),
    footer: footer,
    sections: sections.slice(0, MAX_SECTIONS + 1),
  };
}

function fallbackCard(game, kind, id) {
  var title = "#" + Number(id);
  try {
    var table = game && game[TABLES[kind]];
    var record = table && table[Number(id)];
    if (record && record.name) title = bounded(record.name, 128);
  } catch (error) {
    // Keep the identifier-only fallback.
  }
  return {
    kind: kind,
    id: Number(id),
    title: title,
    category: "Record",
    eyebrow: kindLabel(kind),
    accent: "relic",
    accentLabel: ACCENT_LABELS.relic,
    rarity: null,
    serial: "No. " + String(Number(id)).padStart(4, "0"),
    description: "",
    stats: [],
    footer: [],
    sections: [
      {
        title: "Details",
        text: "This record could not be read completely. The rest of the game is unaffected.",
        rows: [],
      },
    ],
  };
}

/**
 * Never let one unexpected record shape remove the whole card. A partial card
 * is still useful; the error is reported through the console/diagnostics log.
 */
export function readTcgCard(game, kind, id) {
  try {
    return buildTcgCard(game, kind, id);
  } catch (error) {
    try {
      if (typeof console !== "undefined" && console.error) {
        console.error(
          "[Cheat] TCG card failed for " + kind + " #" + id,
          (error && error.stack) || error,
        );
      }
    } catch (logError) {
      // Logging is best effort.
    }
    return fallbackCard(game, kind, id);
  }
}
