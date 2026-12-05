export async function recordPanelChecks({
  root,
  view,
  route,
  find,
  assert,
  tick,
  label,
}) {
  const visible = (node) => !!node && node.getClientRects().length > 0;
  const button = (panel, text) =>
    Array.from(panel.$el.querySelectorAll("button")).find(
      (node) => visible(node) && node.textContent.trim() === text,
    );
  const switchView = async (panel, text) => {
    const node = button(panel, text);
    assert(!!node, label + ": " + text + " is reachable");
    node.click();
    await tick();
  };
  await route("actor-setting-panel");
  const actor = find(root, "ActorSettingPanel");
  const first = actor.actors[0];
  actor.actorSearch = String(first.id);
  await tick();
  assert(
    actor.actorRows.some((row) => row.id === first.id),
    label + ": actor search includes exact ID",
  );
  actor.actorSearch = "no-such-actor-999999";
  await tick();
  assert(
    !actor.actorRows.length && !!actor.$el.querySelector(".workspace-empty"),
    label + ": actor finder has a useful empty state",
  );
  actor.actorSearch = "";
  await switchView(actor, "Party");
  assert(
    actor.actorRows.every((row) => row.isInParty),
    label + ": Party filter excludes other actors",
  );
  await switchView(actor, "All");
  actor.selectActor(first.id);
  await tick();
  const heading = actor.$el.querySelector(".record-heading");
  assert(
    !!heading && !heading.querySelector("button"),
    label + ": actor portrait stays display-only",
  );
  const profileTrigger = Array.from(
    actor.$el.querySelectorAll(".record-actions button"),
  ).find(
    (node) =>
      visible(node) &&
      String(node.getAttribute("aria-label") || "").startsWith(
        "Open character sheet for ",
      ),
  );
  assert(
    !!profileTrigger &&
      visible(profileTrigger) &&
      profileTrigger.textContent.trim() === "Profile",
    label + ": actor inspector exposes a labelled Profile button",
  );
  profileTrigger.click();
  await tick();
  const sheet = Array.from(
    view.document.querySelectorAll(".profile-sheet"),
  ).find(visible);
  assert(
    !!sheet && !!actor.profileOpen && actor.profile.id === first.id,
    label + ": Profile button opens the read-only character sheet",
  );
  const sheetDialog = sheet.closest('[role="dialog"]'),
    sheetTitle = sheet.querySelector("h2");
  assert(
    sheet.textContent.indexOf(first.name) >= 0 &&
      sheet.querySelectorAll(".profile-sheet__stat").length >= 8,
    label + ": character sheet shows identity and attributes",
  );
  const artCaptions = Array.from(
    sheet.querySelectorAll(".profile-sheet__art figcaption"),
  ).map((node) => node.textContent.trim());
  assert(
    artCaptions.indexOf("Portrait") >= 0 &&
      artCaptions.indexOf("Character") >= 0 &&
      artCaptions.indexOf("Battler") >= 0,
    label + ": character sheet shows portrait, character and battler art",
  );
  const bio = sheet.querySelector(".profile-sheet__bio"),
    vitals = sheet.querySelector(".profile-sheet__vital");
  assert(
    !!bio &&
      !!vitals &&
      (bio.compareDocumentPosition(vitals) &
        view.Node.DOCUMENT_POSITION_FOLLOWING) !==
        0,
    label + ": biography appears above vitals",
  );
  assert(
    !!sheet.querySelector(".profile-sheet__trait-list") &&
      sheet.querySelector(".profile-sheet__trait-list").textContent.trim(),
    label + ": character sheet lists actor traits",
  );
  assert(
    !!sheetDialog &&
      sheetDialog.getAttribute("aria-labelledby") === sheetTitle.id &&
      sheetDialog.contains(view.document.activeElement),
    label + ": character sheet has a dialog name and receives focus",
  );
  assert(
    actor.profile.equipment.length === 2 &&
      actor.profile.equipment[0].name === "Weapon 1" &&
      actor.profile.equipment[1].name === "Armor 1",
    label + ": character sheet reads equipped weapons and armor",
  );
  assert(
    !sheet.querySelector("input, textarea, select"),
    label + ": character sheet is read-only",
  );
  const sheetClose = Array.from(sheet.querySelectorAll("button")).find(
    (node) => node.getAttribute("aria-label") === "Close character sheet",
  );
  assert(!!sheetClose, label + ": character sheet has an accessible close");
  sheetClose.click();
  await new Promise((resolve) => setTimeout(resolve, 350));
  await tick();
  assert(
    !actor.profileOpen &&
      !visible(view.document.querySelector(".profile-sheet")),
    label + ": character sheet closes without changing the actor",
  );
  profileTrigger.click();
  await tick();
  assert(
    visible(view.document.querySelector(".profile-sheet")),
    label + ": character sheet reopens for keyboard testing",
  );
  view.document.dispatchEvent(
    new view.KeyboardEvent("keydown", {
      key: "Escape",
      keyCode: 27,
      bubbles: true,
      cancelable: true,
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 350));
  await tick();
  assert(
    !actor.profileOpen &&
      !visible(view.document.querySelector(".profile-sheet")),
    label + ": Escape closes the character sheet",
  );
  for (const section of ["Parameters", "Skills", "Status", "Overview"])
    await switchView(actor, section);
  assert(
    actor.selectedActorId === first.id &&
      visible(actor.$el.querySelector('[aria-label="Identity and vitals"]')),
    label + ": actor sections retain exact-ID selection",
  );
  const nameLabel = Array.from(actor.$el.querySelectorAll("label")).find(
    (node) => node.textContent === "Name",
  );
  const nameInput = view.document.getElementById(nameLabel.htmlFor);
  const originalName = actor.detail.name;
  nameInput.focus();
  await tick();
  nameInput.value = originalName + " test";
  nameInput.dispatchEvent(new view.Event("input", { bubbles: true }));
  await tick();
  nameInput.blur();
  await tick();
  assert(
    actor.liveActor().name() === originalName + " test" &&
      actor.selectedActorId === first.id,
    label +
      ": identity field edits the selected live actor " +
      JSON.stringify({
        originalName,
        draft: actor.detail.name,
        actual: actor.liveActor().name(),
        selected: actor.selectedActorId,
        expectedId: first.id,
        setter: typeof actor.liveActor().setName,
      }),
  );
  nameInput.focus();
  await tick();
  nameInput.value = originalName;
  nameInput.dispatchEvent(new view.Event("input", { bubbles: true }));
  await tick();
  nameInput.blur();
  await tick();

  await switchView(actor, "Skills");
  const game = view.__cheatOpener || view;
  const skillCount = game.$dataSkills.length,
    switchCount = game.$dataSystem.switches.length;
  const skillId = skillCount,
    switchId = switchCount;
  game.$dataSkills.push({ id: skillId, name: "Mind read test", effects: [] });
  game.$dataSystem.switches.push("SKILL_mind_read_test");
  actor.initializeVariables();
  await tick();
  const picker = find(root, "ActorSkillsEditor");
  picker.search = "Mind read test";
  await tick();
  assert(
    picker.rows.length === 1 && !picker.$el.querySelector(".v-select"),
    label + ": skill results are visible without opening a dropdown",
  );
  await switchView(picker, "Learn");
  assert(
    actor.detail.learnedSkills.some((skill) => skill.id === skillId) &&
      !game.$gameSwitches.value(switchId),
    label + ": direct Learn adds skill without activating global switches",
  );
  await switchView(picker, "Review switches");
  const review = find(root, "SkillSwitchInspector");
  assert(
    review.rows.some((row) => row.id === switchId && row.link === "name"),
    label + ": switch review separates name candidates from event evidence",
  );
  review.reviewChange(review.rows.find((row) => row.id === switchId));
  await tick();
  assert(
    !game.$gameSwitches.value(switchId) && !!review.pending,
    label + ": global switch changes wait for confirmation",
  );
  review.pending = null;
  review.reviewChange(review.rows.find((row) => row.id === switchId));
  game.$gameSwitches.setValue(switchId, true);
  review.applyChange();
  await tick();
  assert(
    !!review.error && game.$gameSwitches.value(switchId),
    label + ": stale switch confirmation is rejected",
  );
  review.reviewChange(review.rows.find((row) => row.id === switchId));
  review.applyChange();
  await tick();
  assert(
    !review.error && !game.$gameSwitches.value(switchId),
    label + ": explicit reviewed switch change writes into game realm",
  );
  review.reviewChange(review.rows.find((row) => row.id === switchId));
  const oldSwitches = game.$gameSwitches;
  try {
    game.$gameSwitches = {
      _data: oldSwitches._data.slice(),
      value: (id) => !!oldSwitches._data[id],
      setValue: () => {
        throw Error("Must not write into a replacement session");
      },
    };
    review.applyChange();
    assert(
      review.error.indexOf("session changed") >= 0,
      label + ": switch confirmation cannot cross a loaded game session",
    );
  } finally {
    game.$gameSwitches = oldSwitches;
  }
  review.refresh();
  const runtime = game.__cheatFeatures,
    originalLoader = runtime.previews.load,
    originalMaps = game.$dataMapInfos;
  try {
    game.$dataMapInfos = [null, { id: 1, name: "Test map" }];
    let release;
    runtime.previews.load = () =>
      new Promise((resolve) => {
        release = resolve;
      });
    const scanning = review.scanAllMaps();
    review.cancelScan();
    release({
      events: [
        null,
        {
          id: 99,
          pages: [
            { list: [{ code: 121, parameters: [switchId, switchId, 0] }] },
          ],
        },
      ],
    });
    await scanning;
    assert(
      !review.scanning &&
        review.rows.find((row) => row.id === switchId).references === 0,
      label + ": cancelled map scan cannot apply stale results",
    );
    runtime.previews.load = async () => {
      throw Error("Unreadable map");
    };
    await review.scanAllMaps();
    assert(
      review.finished && review.failed === 1,
      label + ": unreadable maps are reported without breaking switch review",
    );
  } finally {
    runtime.previews.load = originalLoader;
    game.$dataMapInfos = originalMaps;
  }
  await switchView(picker, "Forget");
  assert(
    !actor.detail.learnedSkills.some((skill) => skill.id === skillId),
    label + ": direct Forget removes only the selected skill",
  );
  picker.search = "";
  await switchView(picker, "Learned");
  assert(
    picker.rows.every((skill) => picker.learnedIds.has(skill.id)),
    label + ": learned filter only shows acquired skills",
  );
  picker.inspectedId = null;
  game.$dataSkills.length = skillCount;
  game.$dataSystem.switches.length = switchCount;
  actor.initializeVariables();
  await tick();

  for (const [panelId, section] of [
    ["skill-editor-panel", "Damage"],
    ["class-editor-panel", "Progression"],
    ["enemy-editor-panel", "Actions & traits"],
  ]) {
    await route(panelId);
    const panel = find(root, "DatabaseEditorPanel");
    if (panel.kind === "enemy") {
      panel.enemyView = "records";
      await tick();
    }
    const selected = panel.state.selectedId;
    if (panel.kind === "enemy") {
      const profileTrigger = button(panel, "Profile");
      assert(
        !!profileTrigger &&
          visible(profileTrigger) &&
          String(profileTrigger.getAttribute("aria-label") || "").startsWith(
            "Open enemy profile for ",
          ),
        label + ": enemy inspector exposes a labelled Profile button",
      );
      profileTrigger.click();
      await tick();
      const enemySheet = Array.from(
        view.document.querySelectorAll(".profile-sheet--enemy"),
      ).find(visible);
      assert(
        !!enemySheet && !!panel.profileOpen && panel.profile.id === selected,
        label + ": enemy Profile button opens the read-only profile sheet",
      );
      assert(
        enemySheet.textContent.indexOf("Slime") >= 0 &&
          enemySheet.textContent.indexOf("Forest guardian") >= 0,
        label + ": enemy profile shows identity and description",
      );
      assert(
        enemySheet.querySelectorAll(".profile-sheet__stat").length >= 8,
        label + ": enemy profile shows compact base parameters",
      );
      const enemyCaptions = Array.from(
        enemySheet.querySelectorAll(".profile-sheet__art figcaption"),
      ).map((node) => node.textContent.trim());
      assert(
        enemyCaptions.indexOf("Battler") >= 0,
        label + ": enemy profile shows battler artwork",
      );
      const enemyBio = enemySheet.querySelector(".profile-sheet__bio"),
        enemyStats = enemySheet.querySelector(".profile-sheet__stats");
      assert(
        !!enemyBio &&
          !!enemyStats &&
          (enemyBio.compareDocumentPosition(enemyStats) &
            view.Node.DOCUMENT_POSITION_FOLLOWING) !==
            0,
        label + ": enemy description appears above stats",
      );
      const listText = Array.from(
        enemySheet.querySelectorAll(".profile-sheet__list"),
      )
        .map((node) => node.textContent)
        .join(" ");
      assert(
        listText.indexOf("Fire") >= 0 &&
          listText.indexOf("Turn 2+") >= 0 &&
          listText.indexOf("Mock Item 1") >= 0 &&
          listText.indexOf("25%") >= 0,
        label + ": enemy profile lists actions, conditions and drops",
      );
      const enemyTraits = enemySheet.querySelector(
        ".profile-sheet__trait-list",
      );
      assert(
        !!enemyTraits &&
          enemyTraits.textContent.indexOf("Fire ×50%") >= 0 &&
          enemyTraits.textContent.indexOf("Hit +25%") >= 0 &&
          enemyTraits.textContent.indexOf("Boss") >= 0,
        label + ": enemy profile groups enemy traits",
      );
      assert(
        !enemySheet.querySelector("input, textarea, select"),
        label + ": enemy profile is read-only",
      );
      const enemyDialog = enemySheet.closest('[role="dialog"]'),
        enemyTitle = enemySheet.querySelector("h2");
      assert(
        !!enemyDialog &&
          enemyDialog.getAttribute("aria-labelledby") === enemyTitle.id &&
          enemyDialog.contains(view.document.activeElement),
        label + ": enemy profile has a dialog name and receives focus",
      );
      view.document.dispatchEvent(
        new view.KeyboardEvent("keydown", {
          key: "Escape",
          keyCode: 27,
          bubbles: true,
          cancelable: true,
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 350));
      await tick();
      assert(
        !panel.profileOpen &&
          !visible(view.document.querySelector(".profile-sheet--enemy")),
        label + ": Escape closes the enemy profile",
      );
    }
    const key =
      panel.kind === "skill"
        ? "mpCost"
        : panel.kind === "enemy"
          ? "gold"
          : null;
    if (key)
      panel.state.draft[key] = Number(panel.state.original[key] || 0) + 1;
    else panel.setCurve(0, Number(panel.state.original.params[0][1]) + 1);
    await tick();
    assert(
      panel.hasDraftChanges &&
        panel.$el.textContent.includes("Unapplied changes"),
      label + ": " + panel.kind + " marks unapplied edits",
    );
    await switchView(panel, section);
    assert(
      panel.hasDraftChanges && panel.state.selectedId === selected,
      label + ": " + panel.kind + " section navigation preserves draft",
    );
    const other = panel.state.rows.find((row) => row.id !== selected);
    if (other) {
      panel.choose(other.id);
      await tick();
      assert(
        !!panel.confirmation &&
          panel.state.selectedId === selected &&
          panel.hasDraftChanges,
        label + ": " + panel.kind + " changing record protects unapplied edits",
      );
      const cancel = Array.from(
        view.document.querySelectorAll(".v-dialog button"),
      ).find((node) => visible(node) && node.textContent.trim() === "Cancel");
      assert(!!cancel, label + ": discard confirmation can be cancelled");
      cancel.click();
      await tick();
      assert(
        !panel.confirmation &&
          panel.state.selectedId === selected &&
          panel.hasDraftChanges,
        label + ": cancellation keeps original draft and selection",
      );
    }
    panel.search = null;
    await tick();
    assert(
      panel.rows.length === panel.state.rows.length,
      label + ": " + panel.kind + " clear search restores records",
    );
    await switchView(panel, "Discard Draft");
    assert(
      !panel.hasDraftChanges,
      label + ": " + panel.kind + " discards only the draft",
    );
    const apply = button(panel, "Apply");
    assert(
      apply.disabled,
      label + ": " + panel.kind + " Apply is disabled without changes",
    );
    if (panel.kind === "skill") {
      panel.state.draft.mpCost = "not a number";
      await tick();
      await switchView(panel, "Apply");
      assert(
        !!panel.error && !!panel.$el.querySelector('[role="alert"]'),
        label + ": invalid draft shows an announced error",
      );
      panel.discard();
      await tick();
    }
    const content = panel.$el.querySelector(".record-workspace");
    assert(
      content.scrollWidth <= content.clientWidth + 2,
      label +
        ": " +
        panel.kind +
        " inspector does not overflow (" +
        content.clientWidth +
        "/" +
        content.scrollWidth +
        ")",
    );
    panel.state = null;
    panel.error = "Game runtime was not ready.";
    await tick();
    await switchView(panel, "Retry loading");
    assert(
      !!panel.state && !!panel.state.draft && !panel.error,
      label +
        ": " +
        panel.kind +
        " initialization can recover without leaving the panel",
    );
  }
  const enemies = find(root, "DatabaseEditorPanel");
  enemies.enemyView = "encounters";
  await tick();
  const encounter = find(root, "EncounterBrowser");
  encounter.search = null;
  await tick();
  assert(
    encounter.rows.length === encounter.encounters.length,
    label + ": clearing troop search is safe",
  );
  await switchView(encounter, "Map events");
  assert(
    visible(
      encounter.$el.querySelector('[aria-label="Original map events"]'),
    ) && !visible(encounter.$el.querySelector('[aria-label="Troop members"]')),
    label + ": troop events are separated from composition",
  );
  const memberButton = Array.from(
    encounter.$el.querySelectorAll(".inspector-views button"),
  )[0];
  memberButton.click();
  await tick();
  assert(
    visible(encounter.$el.querySelector('[aria-label="Troop members"]')),
    label + ": troop composition remains reachable",
  );
}
