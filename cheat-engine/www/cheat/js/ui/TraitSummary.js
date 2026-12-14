// @ts-check

import { t } from "../i18n/I18n.js";

/**
 * Shared read-only trait summary for actor and enemy profile sheets.
 * Every engine read is defensive: preview mocks, plugin overrides and games
 * with non-standard data should never break a profile window.
 * MV-safe: no optional chaining / nullish coalescing.
 */

var DEFAULT_PARAMS = ["MHP", "MMP", "ATK", "DEF", "MAT", "MDF", "AGI", "LUK"];
var DEFAULT_XPARAMS = [
  "Hit",
  "Evasion",
  "Critical",
  "Critical Evasion",
  "Magic Evasion",
  "Magic Reflection",
  "Counter Attack",
  "HP Regen",
  "MP Regen",
  "TP Regen",
];
var DEFAULT_SPARAMS = [
  "Target Rate",
  "Guard Rate",
  "Recovery Rate",
  "Pharmacology",
  "MP Cost Rate",
  "TP Cost Rate",
  "Physical Damage Rate",
  "Magical Damage Rate",
  "Floor Damage Rate",
  "Experience Rate",
];
var DEFAULT_WEAPON_TYPES = ["", "Sword"];
var DEFAULT_ARMOR_TYPES = ["", "Armor"];
var DEFAULT_EQUIP_TYPES = ["", "Weapon", "Shield", "Head", "Body", "Accessory"];
var SPECIAL_FLAGS = ["Auto Battle", "Guard", "Substitute", "Preserve TP"];
var COLLAPSE_TYPES = ["Normal", "Boss", "Instant", "No Disappear"];
var PARTY_ABILITIES = [
  "Encounter Half",
  "Encounter None",
  "Cancel Surprise",
  "Raise Preemptive",
  "Gold Double",
  "Drop Item Double",
];
var SLOT_TYPES = { 0: "Normal", 1: "Dual Wield", 2: "Double Attack" };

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

function isRateTrait(code) {
  return (
    code === 11 || code === 12 || code === 13 || code === 21 || code === 23
  );
}

function isSumTrait(code) {
  return (
    code === 22 || code === 32 || code === 33 || code === 34 || code === 61
  );
}

function formatRate(value) {
  var pct = Math.round(Number(value) * 1000) / 10;
  return "×" + pct + "%";
}

function formatPercent(value) {
  var pct = Math.round(Number(value) * 1000) / 10;
  return pct + "%";
}

function formatSignedPercent(value) {
  var pct = Math.round(Number(value) * 1000) / 10;
  return (pct > 0 ? "+" : "") + pct + "%";
}

function formatSigned(value) {
  var rounded = Math.round(Number(value) * 100) / 100;
  return (rounded > 0 ? "+" : "") + rounded;
}

function traitStateName(id) {
  return safeName("$dataStates", id, t("State {id}", { id: id }));
}

function traitSkillName(id) {
  return safeName("$dataSkills", id, t("Skill {id}", { id: id }));
}

function traitParamName(id) {
  return listName(paramNames(), id, t("Param {id}", { id: id }));
}

function traitElementName(id) {
  return listName(
    systemList("elements", [""]),
    id,
    t("Element {id}", { id: id }),
  );
}

function traitSkillTypeName(id) {
  return listName(
    systemList("skillTypes", [""]),
    id,
    t("Skill type {id}", { id: id }),
  );
}

function traitWeaponTypeName(id) {
  return listName(
    systemList("weaponTypes", DEFAULT_WEAPON_TYPES),
    id,
    t("Weapon type {id}", { id: id }),
  );
}

function traitArmorTypeName(id) {
  return listName(
    systemList("armorTypes", DEFAULT_ARMOR_TYPES),
    id,
    t("Armor type {id}", { id: id }),
  );
}

function traitEquipTypeName(id) {
  return listName(
    systemList("equipTypes", DEFAULT_EQUIP_TYPES),
    id,
    t("Slot {id}", { id: id }),
  );
}

function traitXparamName(id) {
  return listName(
    termList("xparams", DEFAULT_XPARAMS),
    id,
    t("Ex-param {id}", { id: id }),
  );
}

function traitSparamName(id) {
  return listName(
    termList("sparams", DEFAULT_SPARAMS),
    id,
    t("Sp-param {id}", { id: id }),
  );
}

function traitText(code, dataId, value) {
  switch (code) {
    case 11:
      return traitElementName(dataId) + " " + formatRate(value);
    case 12:
      return traitParamName(dataId) + " " + formatRate(value);
    case 13:
      return traitStateName(dataId) + " " + formatRate(value);
    case 14:
      return traitStateName(dataId);
    case 21:
      return traitParamName(dataId) + " " + formatRate(value);
    case 22:
      return traitXparamName(dataId) + " " + formatSignedPercent(value);
    case 23:
      return traitSparamName(dataId) + " " + formatRate(value);
    case 31:
      return traitElementName(dataId);
    case 32:
      return traitStateName(dataId) + " " + formatPercent(value);
    case 33:
      return formatSigned(value);
    case 34:
      return "+" + Math.round(Number(value));
    case 35:
      return traitSkillName(dataId);
    case 41:
    case 42:
      return traitSkillTypeName(dataId);
    case 43:
    case 44:
      return traitSkillName(dataId);
    case 51:
      return traitWeaponTypeName(dataId);
    case 52:
      return traitArmorTypeName(dataId);
    case 53:
    case 54:
      return traitEquipTypeName(dataId);
    case 55:
      return SLOT_TYPES[dataId]
        ? t(SLOT_TYPES[dataId])
        : t("Slot type {id}", { id: dataId });
    case 61:
      return formatPercent(value);
    case 62:
      return SPECIAL_FLAGS[dataId]
        ? t(SPECIAL_FLAGS[dataId])
        : t("Special flag {id}", { id: dataId });
    case 63:
      return COLLAPSE_TYPES[dataId]
        ? t(COLLAPSE_TYPES[dataId])
        : t("Collapse type {id}", { id: dataId });
    case 64:
      return PARTY_ABILITIES[dataId]
        ? t(PARTY_ABILITIES[dataId])
        : t("Party ability {id}", { id: dataId });
    default:
      return (
        t("Trait {code} · {dataId}", { code: code, dataId: dataId }) +
        (value ? " (" + value + ")" : "")
      );
  }
}

var TRAIT_GROUPS = [
  { id: "elementRates", label: "Element rates", codes: [11] },
  { id: "debuffRates", label: "Debuff rates", codes: [12] },
  { id: "stateRates", label: "State rates", codes: [13] },
  { id: "stateResist", label: "State resist", codes: [14] },
  { id: "paramRates", label: "Parameter rates", codes: [21] },
  { id: "xparams", label: "Ex-parameters", codes: [22] },
  { id: "sparams", label: "Sp-parameters", codes: [23] },
  { id: "attackElements", label: "Attack elements", codes: [31] },
  { id: "attackStates", label: "Attack states", codes: [32] },
  { id: "attackSpeed", label: "Attack speed", codes: [33] },
  { id: "extraAttacks", label: "Extra attacks", codes: [34] },
  { id: "attackSkills", label: "Attack skills", codes: [35] },
  { id: "skillTypesAdded", label: "Skill types added", codes: [41] },
  { id: "skillTypesSealed", label: "Skill types sealed", codes: [42] },
  { id: "skillsAdded", label: "Skills added", codes: [43] },
  { id: "skillsSealed", label: "Skills sealed", codes: [44] },
  { id: "weaponTypes", label: "Weapon types", codes: [51] },
  { id: "armorTypes", label: "Armor types", codes: [52] },
  { id: "lockedSlots", label: "Locked slots", codes: [53] },
  { id: "sealedSlots", label: "Sealed slots", codes: [54] },
  { id: "slotType", label: "Slot type", codes: [55] },
  { id: "extraActions", label: "Extra actions", codes: [61] },
  { id: "specialFlags", label: "Special flags", codes: [62] },
  { id: "collapse", label: "Collapse", codes: [63] },
  { id: "partyAbilities", label: "Party abilities", codes: [64] },
];

function traitGroup(code) {
  for (var i = 0; i < TRAIT_GROUPS.length; i++) {
    if (TRAIT_GROUPS[i].codes.indexOf(code) >= 0) {
      return TRAIT_GROUPS[i];
    }
  }
  return { id: "other", label: t("Other traits") };
}

function traitIcon(code, dataId) {
  if ([13, 14, 32].indexOf(code) >= 0 && dataId > 0) {
    return { kind: "state", id: dataId };
  }
  if ([35, 43, 44].indexOf(code) >= 0 && dataId > 0) {
    return { kind: "skill", id: dataId };
  }
  if ([33, 34, 61].indexOf(code) >= 0) {
    return { icon: "mdi-repeat" };
  }
  if ([51, 52, 53, 54, 55].indexOf(code) >= 0) {
    return { icon: "mdi-sword-cross" };
  }
  if (code === 64) {
    return { icon: "mdi-account-group" };
  }
  if (code === 63) {
    return { icon: "mdi-skull" };
  }
  if (code === 62) {
    return { icon: "mdi-star" };
  }
  return { dot: true };
}

/**
 * Collapse raw engine trait rows into display groups.
 * @param {Array<any>} traits
 */
export function readTraitRows(traits) {
  var rows = Array.isArray(traits) ? traits : [];
  var entries = {};
  var order = [];
  for (var i = 0; i < rows.length; i++) {
    var trait = rows[i];
    if (!trait || typeof trait.code !== "number") {
      continue;
    }
    var code = Number(trait.code);
    var dataId = Number(trait.dataId) || 0;
    var value = Number(trait.value);
    if (!Number.isFinite(value)) {
      value = 0;
    }
    if (
      (isRateTrait(code) && value === 1) ||
      (isSumTrait(code) && value === 0)
    ) {
      continue;
    }
    var key = code + ":" + dataId;
    if (!entries[key]) {
      entries[key] = { code: code, dataId: dataId, value: value };
      order.push(key);
    } else if (isRateTrait(code)) {
      entries[key].value *= value;
    } else if (isSumTrait(code)) {
      entries[key].value += value;
    }
  }

  var buckets = {};
  for (var o = 0; o < order.length; o++) {
    var entry = entries[order[o]];
    var group = traitGroup(entry.code);
    if (!buckets[group.id]) {
      buckets[group.id] = {
        id: group.id,
        label: t(group.label),
        items: [],
        itemIcons: [],
      };
    }
    buckets[group.id].items.push(
      traitText(entry.code, entry.dataId, entry.value),
    );
    buckets[group.id].itemIcons.push(traitIcon(entry.code, entry.dataId));
  }

  var groups = [];
  for (var g = 0; g < TRAIT_GROUPS.length; g++) {
    var bucket = buckets[TRAIT_GROUPS[g].id];
    if (bucket && bucket.items.length) {
      groups.push(bucket);
    }
  }
  if (buckets.other && buckets.other.items.length) {
    groups.push(buckets.other);
  }
  return groups;
}
