// @ts-check

import { findLiveActorById, readActorDetail } from "./ActorPanelState.js";
import { readTraitRows } from "../../ui/TraitSummary.js";

/**
 * Read-only character-sheet snapshot for one actor.
 * Every engine read is defensive: preview mocks, plugin overrides and games
 * with non-standard data should never break the profile window.
 * MV-safe: no optional chaining / nullish coalescing.
 */

var DEFAULT_PARAMS = ["MHP", "MMP", "ATK", "DEF", "MAT", "MDF", "AGI", "LUK"];
var PARAM_ICONS = [
  "mdi-heart",
  "mdi-flask",
  "mdi-sword",
  "mdi-lock",
  "mdi-auto-fix",
  "mdi-star",
  "mdi-run-fast",
  "mdi-star",
];
var DEFAULT_EQUIP_TYPES = ["", "Weapon", "Shield", "Head", "Body", "Accessory"];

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

function safeName(globalName, id, fallback) {
  var row = safeRecord(globalName, id);
  if (row && row.name) {
    return row.name;
  }
  return fallback;
}

function systemList(key, fallback) {
  try {
    var list = window.$dataSystem && window.$dataSystem[key];
    if (Array.isArray(list) && list.length) {
      return list;
    }
  } catch (e) {
    // ignore - fall through to the engine defaults
  }
  return fallback;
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

function paramNames() {
  return termList("params", DEFAULT_PARAMS);
}

function className(classId) {
  return safeName(
    "$dataClasses",
    classId,
    classId ? "Class " + classId : "No class",
  );
}

function readMaxTp(actor) {
  try {
    if (actor && typeof actor.maxTp === "function") {
      var maxTp = Number(actor.maxTp());
      if (Number.isFinite(maxTp) && maxTp > 0) {
        return maxTp;
      }
    }
  } catch (e) {
    // ignore
  }
  return 100;
}

function readExp(actor, detail) {
  var total =
    typeof detail.exp === "number" && Number.isFinite(detail.exp)
      ? Math.max(0, detail.exp)
      : 0;
  var levelStart = 0;
  var levelStartKnown = false;
  var nextLevel = 0;
  var nextLevelKnown = false;
  var required = 0;
  var available = false;
  var maxed = false;

  try {
    if (actor && typeof actor.isMaxLevel === "function") {
      maxed = !!actor.isMaxLevel();
    }
  } catch (e) {
    maxed = false;
  }

  try {
    if (actor && typeof actor.currentLevelExp === "function") {
      var start = Number(actor.currentLevelExp());
      if (Number.isFinite(start) && start >= 0) {
        levelStart = start;
        levelStartKnown = true;
      }
    }
  } catch (e) {
    levelStartKnown = false;
  }

  try {
    if (actor && typeof actor.nextLevelExp === "function") {
      var next = Number(actor.nextLevelExp());
      if (Number.isFinite(next) && next > 0) {
        nextLevel = next;
        nextLevelKnown = true;
      }
    }
  } catch (e) {
    nextLevelKnown = false;
  }

  if (levelStartKnown && nextLevelKnown && nextLevel > levelStart) {
    required = nextLevel - levelStart;
    available = true;
  } else {
    try {
      if (actor && typeof actor.nextRequiredExp === "function") {
        var gap = Number(actor.nextRequiredExp());
        if (Number.isFinite(gap) && gap > 0) {
          required = gap;
          available = true;
        }
      }
    } catch (e) {
      required = 0;
    }
  }

  if (maxed) {
    available = false;
  }

  var intoLevel = available ? Math.max(0, total - levelStart) : 0;
  if (intoLevel > required) {
    intoLevel = required;
  }

  return {
    current: total,
    levelStart: levelStart,
    intoLevel: intoLevel,
    required: required,
    available: available,
    maxed: maxed,
    percent: available ? Math.round((intoLevel / required) * 100) : 0,
  };
}

function equipTypeName(slotType, index) {
  var types = systemList("equipTypes", DEFAULT_EQUIP_TYPES);
  var name = types[slotType];
  if (typeof name === "string" && name) {
    return name;
  }
  return "Slot " + (index + 1);
}

function itemKind(item) {
  if (!item) {
    return "";
  }
  if (typeof item.wtypeId === "number" && item.wtypeId > 0) {
    return "weapon";
  }
  if (typeof item.atypeId === "number" && item.atypeId > 0) {
    return "armor";
  }
  if (typeof item.itypeId === "number" && item.itypeId > 0) {
    return "item";
  }
  return "";
}

function readEquipment(actor) {
  if (!actor) {
    return [];
  }

  var slots = [];
  try {
    if (typeof actor.equipSlots === "function") {
      slots = actor.equipSlots() || [];
    }
  } catch (e) {
    slots = [];
  }

  var equips = [];
  try {
    if (typeof actor.equips === "function") {
      equips = actor.equips() || [];
    }
  } catch (e) {
    equips = [];
  }

  var count = Math.max(slots.length, equips.length);
  var rows = [];
  for (var i = 0; i < count; i++) {
    var item = equips[i] || null;
    var itemId = item && typeof item.id === "number" ? item.id : 0;
    rows.push({
      index: i,
      slot: equipTypeName(slots[i], i),
      itemId: itemId,
      name: item && item.name ? item.name : "Empty",
      kind: itemKind(item),
      empty: !item,
    });
  }
  return rows;
}

/**
 * Yanfly/VisuStella-style plugins can register more than the engine's eight
 * base params. Read the widest advertised set and fall back to the raw class
 * base when a custom formula returns a non-finite value.
 */
function readAttributes(actor, values) {
  var names = paramNames();
  var rows = [];
  var params = Array.isArray(values) ? values : [];
  var count = Math.max(params.length, names.length, 8);

  try {
    var plus = actor && actor._paramPlus;
    if (Array.isArray(plus) && plus.length > count) {
      count = plus.length;
    }
  } catch (e) {
    // ignore
  }

  try {
    var klass =
      actor && typeof actor.currentClass === "function"
        ? actor.currentClass()
        : null;
    if (klass && Array.isArray(klass.params) && klass.params.length > count) {
      count = klass.params.length;
    }
  } catch (e) {
    // ignore
  }

  for (var i = 0; i < count; i++) {
    var value = params[i];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      try {
        if (actor && typeof actor.param === "function") {
          value = actor.param(i);
        }
      } catch (e) {
        value = undefined;
      }
    }
    if (typeof value !== "number" || !Number.isFinite(value)) {
      try {
        if (actor && typeof actor.paramBase === "function") {
          value = actor.paramBase(i);
        }
      } catch (e) {
        value = undefined;
      }
    }
    if (typeof value === "number" && Number.isFinite(value)) {
      rows.push({
        id: i,
        name: names[i] || "Param " + i,
        value: value,
        icon: PARAM_ICONS[i] || "mdi-star",
      });
    }
  }
  return rows;
}

function readArt(actor, actorId) {
  var data = safeRecord("$dataActors", actorId) || {};
  var faceName = "";
  var characterName = "";
  var battlerName = "";

  try {
    if (actor && typeof actor.faceName === "function") {
      faceName = actor.faceName() || "";
    }
  } catch (e) {
    faceName = "";
  }
  try {
    if (actor && typeof actor.characterName === "function") {
      characterName = actor.characterName() || "";
    }
  } catch (e) {
    characterName = "";
  }
  try {
    if (actor && typeof actor.battlerName === "function") {
      battlerName = actor.battlerName() || "";
    }
  } catch (e) {
    battlerName = "";
  }

  return {
    portrait: !!(faceName || data.faceName),
    character: !!(characterName || data.characterName),
    battler: !!(battlerName || data.battlerName),
  };
}

function readTraits(actor) {
  var traits = [];
  try {
    if (actor && typeof actor.allTraits === "function") {
      traits = actor.allTraits() || [];
    }
  } catch (e) {
    traits = [];
  }
  return readTraitRows(traits);
}

/**
 * @param {number} actorId
 */
export function readActorProfile(actorId) {
  var detail = readActorDetail(actorId);
  if (!detail) {
    return null;
  }

  var actor = findLiveActorById(actorId);
  return {
    id: detail.id,
    name: detail.name,
    nickname: detail.nickname,
    profile: detail.profile,
    level: detail.level,
    classId: detail.classId,
    className: className(detail.classId),
    godMode: detail.godMode,
    hp: detail.hp,
    mhp: detail.mhp,
    mp: detail.mp,
    mmp: detail.mmp,
    tp: detail.tp,
    maxTp: readMaxTp(actor),
    exp: readExp(actor, detail),
    attributes: readAttributes(actor, detail.param),
    art: readArt(actor, actorId),
    traits: readTraits(actor),
    equipment: readEquipment(actor),
    skills: detail.learnedSkills,
    states: detail.activeStates,
  };
}
