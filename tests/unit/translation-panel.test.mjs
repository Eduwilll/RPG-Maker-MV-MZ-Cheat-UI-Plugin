import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL(
    "../../cheat-engine/www/cheat/panels/TranslateSettingsPanel.js",
    import.meta.url,
  ),
  "utf8",
);

test("translation panel is split into setup, content and run steps", () => {
  assert.match(source, /translation-tabs/);
  assert.match(source, /value: "setup"/);
  assert.match(source, /value: "content"/);
  assert.match(source, /value: "run"/);
  assert.match(source, /role="tablist"/);
});

test("translation targets are grouped and selectable in bulk", () => {
  assert.match(source, /targetGroups/);
  assert.match(source, /selectAllTargets/);
  assert.match(source, /selectDatabaseTargets/);
  assert.match(source, /clearAllTargets/);
  assert.match(source, /v-slot:label/);
  assert.match(source, /selectedTargetCount/);
});

test("translation panel uses icons instead of emoji and keeps a clear status", () => {
  assert.doesNotMatch(source, /🤖|⚠️|🌐/);
  assert.match(source, /translatorStatusTitle/);
  assert.match(source, /translatorStatusDetail/);
  assert.match(source, /translation-status/);
  assert.match(source, /mdi-check-circle/);
});

test("advanced provider settings stay collapsed until requested", () => {
  assert.match(source, /v-expansion-panels/);
  assert.match(source, /Performance and batching/);
  assert.match(source, /isCustomEndPoint/);
  assert.match(source, /isLLMEndPoint/);
});
