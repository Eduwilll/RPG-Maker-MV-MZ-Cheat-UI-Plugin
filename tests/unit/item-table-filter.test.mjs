import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../../cheat-engine/www/cheat/", import.meta.url);
const source = (path) => readFileSync(new URL(path, root), "utf8");

test("inventory tables filter by the native item, weapon and armor type", () => {
  const panel = source("panels/ItemTableTab.js");
  const state = source("js/panels/inventory/ItemTableTabState.js");
  assert.match(panel, /typeFilter/);
  assert.match(panel, /typeFilterOptions/);
  assert.match(panel, /Weapon type/);
  assert.match(panel, /Armor type/);
  assert.match(panel, /Accessories/);
  assert.match(state, /_itemType/);
  assert.match(state, /_accessory/);
  assert.match(state, /wtypeId/);
  assert.match(state, /atypeId/);
});
