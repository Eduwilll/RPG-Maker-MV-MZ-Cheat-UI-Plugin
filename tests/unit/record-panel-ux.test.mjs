import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../../cheat-engine/www/cheat/", import.meta.url);
const source = (path) => readFileSync(new URL(path, root), "utf8");

test("actors expose a searchable roster and focused live-edit sections", () => {
  const actor = source("panels/ActorSettingPanel.js");
  assert.match(actor, /record-workspace/);
  assert.match(actor, /label="Search actors/);
  assert.match(actor, /actorFilter/);
  assert.match(actor, /detailView/);
  assert.match(actor, /Changes apply immediately/);
  assert.match(actor, /virtual-list/);
});

test("actor Profile button opens a read-only character sheet", () => {
  const panel = source("panels/ActorSettingPanel.js");
  const dialog = source("components/ActorProfileDialog.js");
  const state = source("js/panels/actors/ActorProfileState.js");
  assert.match(panel, /Open character sheet for/);
  assert.match(panel, /mdi-file-document-outline/);
  assert.doesNotMatch(panel, /record-heading__portrait/);
  assert.match(panel, /ActorProfileDialog/);
  assert.match(panel, /readActorProfile/);
  assert.match(dialog, /aria-labelledby/);
  assert.match(dialog, /role="document"/);
  assert.match(dialog, /class="profile-sheet"/);
  assert.match(dialog, /aria-label="Close character sheet"/);
  assert.match(dialog, /addEventListener\("keydown"/);
  assert.match(dialog, /event\.keyCode !== 27/);
  assert.match(dialog, /role="progressbar"/);
  assert.match(dialog, /Read-only summary/);
  assert.match(dialog, /Biography/);
  assert.match(dialog, /kind="battler"/);
  assert.match(dialog, /kind="actorSprite"/);
  assert.match(dialog, /profile\.traits/);
  assert.match(dialog, /attribute\.icon/);
  assert.match(dialog, /traitIcon/);
  assert.match(dialog, /mdi-heart/);
  assert.match(panel, /v-slot:selection/);
  assert.match(panel, /Add state/);
  assert.match(state, /export function readActorProfile/);
  assert.match(state, /equipSlots/);
  assert.match(state, /nextRequiredExp/);
  assert.match(state, /allTraits/);
});

test("database inspectors separate editing concerns and keep a visible draft state", () => {
  const panel = source("panels/DatabaseEditorPanel.js");
  assert.match(panel, /record-workspace/);
  assert.match(panel, /inspectorViews/);
  assert.match(panel, /hasDraftChanges/);
  assert.match(panel, /Unapplied changes/);
  assert.match(panel, /record-apply-bar/);
  assert.match(panel, /Reset to Original/);
});

test("enemy Profile button opens a read-only profile sheet", () => {
  const panel = source("panels/DatabaseEditorPanel.js");
  const dialog = source("components/EnemyProfileDialog.js");
  const state = source("js/panels/database/EnemyProfileState.js");
  assert.match(panel, /Open enemy profile for/);
  assert.match(panel, /mdi-file-document-outline/);
  assert.match(panel, /EnemyProfileDialog/);
  assert.match(panel, /readEnemyProfile/);
  assert.match(dialog, /aria-labelledby/);
  assert.match(dialog, /role="document"/);
  assert.match(dialog, /aria-label="Close enemy profile"/);
  assert.match(dialog, /addEventListener\("keydown"/);
  assert.match(dialog, /event\.keyCode !== 27/);
  assert.match(dialog, /Read-only summary/);
  assert.match(dialog, /Description/);
  assert.match(dialog, /kind="enemy"/);
  assert.match(dialog, /profile\.actions/);
  assert.match(dialog, /profile\.drops/);
  assert.match(dialog, /profile\.traits/);
  assert.match(state, /export function readEnemyProfile/);
  assert.match(state, /readTraitRows/);
  assert.match(state, /dropItems/);
});

test("troop inspector separates composition from original event actions", () => {
  const encounter = source("components/EncounterBrowser.js");
  assert.match(encounter, /record-workspace/);
  assert.match(encounter, /detailView/);
  assert.match(encounter, /Map events/);
  assert.match(encounter, /battle event pages/);
  assert.match(encounter, /@keydown.space.stop.prevent/);
});
