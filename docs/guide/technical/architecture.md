# Architecture

This project is a fork of an older RPG Maker cheat plugin that now carries additional translation features, tooling, and documentation. The main challenge for contributors is that the app does not look like a modern bundled web app. It is a browser-like overlay injected into an RPG Maker MV or MZ game running inside NW.js.

This page explains the high-level design first. For folder-level details, continue to [Repository Structure](/guide/technical/repository-structure). For runtime and translation internals, see [Runtime and Data Flow](/guide/technical/runtime-and-data-flow).

## System summary

At a high level, the project has four layers:

1. Packaging and bootstrap files that are copied into a target game.
2. A Vue 2 and Vuetify 2 UI that renders the cheat overlay.
3. Helper modules that patch RPG Maker and NW.js behavior.
4. Developer tooling for preview, dev-sync, documentation, and releases.

## High-level flow

1. `Packaged main.js` for MV or MZ loads `cheat/init/import.js`.
2. `cheat/init/import.js` mounts the Vue app into `#app`.
3. `MainComponent` wires the cheat modal, global shortcuts, and RPG Maker function customizations.
4. `CheatModal` renders feature panels that talk to cheat helpers, game globals, persisted JSON settings, and translation endpoints.
5. Runtime customizations install hooks such as `InGameTranslator` so translated text and cheat behavior can affect the running game.

## Boot and injection model

The plugin does not run as a normal RPG Maker plugin entry in `plugins.js`. Instead, it modifies the game's startup sequence by replacing the game's `main.js` with an injected version.

- The injected templates live under `cheat-engine/www/_cheat_initialize/`.
- There are separate templates for MV and MZ because the two engines boot differently.
- Those templates load `cheat/init/import.js` before the standard RPG Maker scripts.
- `cheat/init/import.js` creates the app root, injects CSS and libraries, and then loads the overlay entry: `cheat/init/setup.js` in the source/Offline tree, or the generated bundle when explicitly requested (`deploy/dev.py --bundle-only` rewrites the copied loader to `cheat/init/setup.bundle.js`; compact Online uses its own loader for `cheat-bundle.js`).
- The overlay entry (source or bundle) mounts the Vue app and renders `MainComponent`. The bundle is generated from `cheat/init/setup.js` and its imports by `pnpm run build:cheat`.
- The separate cheat window follows the same rule: `window.html` loads `js/window-init.js` in the source/Offline tree; `--bundle-only` rewrites the copied page to `js/window-init.bundle.js` (built from `js/window-init.js`), and compact Online's generated pop-out page loads `cheat-bundle.js`.
- Both surfaces build their Vue root through `js/ui/CheatApp.js`, so the Vuetify theme shell is shared instead of duplicated.
- `js/runtime/RpgMakerGlobals.js` owns the pop-out's global list and the live `Object.defineProperty` bridge; `js/runtime/CheatVersion.js` owns the packaged-version read and its numeric comparison.

This is the reason installation requires replacing the game's original `main.js`.

## UI model

The UI sources are plain JavaScript modules, not single-file Vue components. The source tree runs the source entries by default, while generated bundles are used for explicit `--bundle-only` dev-sync and packaging; edit the source modules and rebuild the committed bundles when they change, and never edit `cheat/init/setup.bundle.js` or `cheat/js/window-init.bundle.js` directly.

- `MainComponent.js` is the top-level controller.
- `CheatModal.js` defines the left navigation tree and panel container.
- `cheat/panels/` contains the concrete feature panels such as stats, items, shortcuts, teleport, and translation.
- shared panel conventions now live under `cheat/js/panels/` for reusable panel-safe state shaping and translation display helpers.
- feature-specific panel support modules can live under subfolders there, such as `cheat/js/panels/about/` for the About panel state reader.
- The UI listens for global key events so the overlay can be opened while gameplay is running.
- In NW.js, the UI can also open as a separate window using `window.html` plus `window-init.js` in the source tree, or `window-init.bundle.js` in bundle-only/legacy bundles (built from `window-init.js`).
- `js/ui/CheatApp.js` builds the Vue root for both surfaces and injects the feature runtime into every component as `this.cheatRuntime`. The locator (`js/runtime/FeatureRuntime.js`) remains as the fallback for the preview and pop-out.

## Feature runtime

The runtime object graph is built once by `initializeFeatureRuntime` and
installed on the game window as `window.__cheatFeatures`. That indirection is
not an accident: the separate cheat window runs in its own browser realm and
must read the *game's* live objects, not a copy.

On top of that bridge:

- Components read `this.cheatRuntime` (injected by `CheatApp`) and fall back
  to `getFeatureRuntime()` when they run outside an injected app, such as the
  preview.
- `js/panels/**/*State.js` take the runtime as an argument, so a panel state
  helper is a pure function over the runtime and can be tested with a fake
  instead of a fake `window`.
- `getFeatureRuntime(viewWindow, dependencies)` accepts an explicit runtime,
  which is the same contract the state modules use.

Adding a panel therefore needs no knowledge of where the runtime lives: it
declares `inject: { cheatRuntime: { default: null } }` and passes it to the
state helpers it calls.

Because the game and the UI share the same process, panel code can read and write RPG Maker globals directly.

## Engine integration model

The fork customizes RPG Maker behavior by patching existing engine functions at runtime.

Examples visible in the repo:

- Mouse and wheel handling is patched in `customize_functions.js`.
- Input shortcuts are routed through `GlobalShortcut.js`.
- Overlay entry points are exposed through helper objects such as `GeneralCheat`.
- In-game translation hooks patch classes like `Window_Message`, `Window_Base`, `Game_Actor`, and related display methods.

This means contributors should think in terms of runtime monkey-patching rather than extension hooks provided by a framework.

## Persistence model

The main persistence abstraction is `KeyValueStorage`.

- In NW.js, it stores JSON on disk using Node's `fs`.
- In browser preview mode, it falls back to `localStorage`.
- Settings such as translation configuration, shortcut data, and cached translations are persisted through this mechanism.

One important rule applies across the UI:

::: danger Serialization rule
Do not place live RPG Maker objects directly into reactive Vue state when those objects may be saved by the game. Vue observer metadata can break RPG Maker's save serialization.
:::

Safe pattern:

- Store primitive IDs or lightweight values in component state.
- Resolve `$gameActors`, `$gameParty`, `$dataItems`, `$gameVariables`, and similar globals only when reading or writing.

## Shared feature runtime

`js/runtime/FeatureRuntime.js` initializes once in the game window and exposes the
database editor, battle actions, locks, dialogue history, and game options. Panel
state helpers use `getFeatureRuntime()` rather than installing another set of hooks
in the pop-out. The pop-out also shares the game-owned shortcut manager; its view
models retain local Key snapshots because constructor identity differs by realm.

`DatabaseOverrides.js` chains normal DataManager save/load/new-game hooks, stores
versioned patches in save contents, and restores only edited fields between slots.
`ValueLocks.js` combines setter hooks with a budgeted 250 ms reconciliation pass.
`MessageHistory.js` records queue delivery rather than render frames.
`GameOptions.js` safely discovers option controls and writes through their setters;
`SettingsProfile.js` restricts portable import/export to validated preferences.

Live game/database objects never enter Vue state. Mutating operations execute in
the game-owned runtime, creating replacement arrays in the game realm to preserve
older MV plugin prototype extensions. The browser smoke suite checks this explicitly.

## Game-Native UI Modules

`FeatureRuntime` owns assets, actor party actions and destination previews as well
as the existing battle/database/history features. The popup consumes the same
game-owned runtime instead of creating a second cache or mutation layer.

`GameAssets` describes records using primitive IDs and paints face/character/icon
frames or enemy battlers onto view-owned canvases. Private engine Bitmaps and
`EncryptedImage` use the engine's decryption algorithms inside guarded asynchronous
callbacks, without placing optional preview failures into ImageManager's required
image cache. Requests are bounded and stale paints are
discarded. `GameAsset` defers off-screen artwork until it becomes visible.

`RecordNavigation` passes a primitive actor ID to `CheatModal`, which switches to
the actor editor and selects after mounting. `ActorActions` uses native party
methods, not replacement arrays. `MapBattleEvents` scans bounded active-page and
common-event references without evaluating scripts, then revalidates the selected
event before invoking its normal `start()` method. Standalone battles remain a
separate temporary-troop path.

`MapPreviews` reads detached destination JSON with a four-entry cache and a
separate bounded artwork canvas. Its renderer accepts an explicit map context;
it never swaps `$dataMap` or runs game-map setup. Views keep map/Bitmap/canvas
references in non-reactive instance fields, not Vue data.

`SavedLocationState` owns saved-point normalization, stable IDs and legacy entry
compatibility. Teleport, Save Locations and InteractiveMap use the same persisted
`cheat.locations` collection. `LocationPins` shares tag symbols between live maps
and destination previews; `PreviewGeometry` maps canvas clicks to bounded tiles.
Destination previews share `MapCamera` for fit/pan/zoom and keep canvas coordinates
separate from CSS dimensions. Their bounded artwork renderer requests up to native
48px tile detail; the live minimap retains its 16px default and existing memory cap.
`EventExplorerState` reads plain event identities and distances for the finder,
without rescanning every map command for each finder refresh. Reference extraction
runs for the selected event when its values are inspected.
`MapActors` exposes party identities without inferring actors from event graphics.
`RecordNavigation` carries event/map identifiers between panels and reopens the
overlay when navigation starts from the floating minimap. Event inspection and
explicit command execution remain separate actions.

`LayoutGeometry` provides viewport clamps and a teardown-safe pointer lifecycle.
Overlay resizing and explicit minimap Move mode share it. Settings writes happen
at gesture completion, while normal minimap mode retains click-through behavior.
`GameFont` scopes font choice to the cheat root and registers available font sources
in the popup's separate document.

## Translation architecture

The translation system has two separate responsibilities:

1. Collect and translate text in bulk.
2. Apply cached translations during gameplay.

Main modules:

- `TranslateHelper.js`: translator orchestration, batching flow, and extraction entry points.
- `translation/TranslationConfig.js`: endpoint definitions and chunking limits.
- `translation/TranslationBank.js`: cached translation storage and translation metrics.
- `translation/TranslationBatching.js`: chunk sizing, batch splitting, recursive fallback, and batched-endpoint concurrency.
- `translation/TranslationBasicRequest.js`: shared request helper for simple GET/POST translation endpoints.
- `translation/TranslationLibreRequest.js`: shared request helper for LibreTranslate, API-key handling, and local node round-robin.
- `translation/TranslationLlmRequest.js`: shared request helper for OpenAI-compatible and local LLM translation endpoints.
- `translation/TranslationExtractors.js`: game-data and event-text extraction helpers.
- `translation/TranslationPool.js`: builds the uncached translation pool from extracted target lists.
- `translation/TranslationWorkflow.js`: runs category-by-category translation work and progress updates for uncached strings.
- `translation/TranslateSettings.js`: persisted translation settings and endpoint selection state.
- `translation/TranslateProgress.js`: shared progress state used by the translation UI.
- `runtime/RuntimeEnv.js`: small MV/MZ and NW.js environment helpers used by runtime modules.
- `storage/KeyValueStorage.js`: shared JSON/localStorage persistence helper used by settings and caches.
- `shortcuts/GlobalShortcut.js`: runtime shortcut manager that binds configured shortcuts to actions.
- `shortcuts/ShortcutConfig.js`: shortcut catalog, parameter validation, and action bindings used by the runtime shortcut manager.
- `shortcuts/ShortcutHelper.js`: low-level key-table mapping used by the runtime shortcut manager.
- `shortcuts/KeyCodes.js`: shared key parsing and normalization used by shortcut editing and runtime matching.
- `shortcuts/Tools.js`: small shortcut-support helpers such as deep cloning for shortcut config data.
- `shortcuts/ShortcutPanelState.js`: panel-safe view-state shaping for editing shortcut settings in the UI.
- `shortcuts/ShortcutMigration.js`: default-shortcut migration and conflict handling for older shortcut settings files.
- `shortcuts/ShortcutStorage.js`: read/write helper for persisted shortcut mappings.
- `cheats/GeneralCheat.js`: general overlay, save, console, no-clip, and mouse-teleport helpers.
- `cheats/SpeedCheat.js`: game-speed and message-skip helpers split out of the older shared cheat helper file.
- `cheats/SceneCheat.js`: scene navigation, quick save/load, and file-scene helpers.
- `cheats/BattleCheat.js`: battle mutation and encounter-related cheat helpers.
- `translation/in-game/InGameTranslationData.js`: cache-backed patch and revert helpers for `$data*` arrays and system terms.
- `translation/in-game/InGameTranslationLists.js`: shared helpers for translating runtime command-list entries.
- `translation/in-game/InGameTranslationText.js`: shared text-cleanup and cache-lookup helpers for runtime text hooks.
- `translation/in-game/InGameTranslator.js`: runtime hooks that patch cached text into the game UI and data.
- `KeyValueStorage.js`: persistence for translation settings and the translation bank.

The game is not translated live on every draw. The intended workflow is:

1. Collect strings.
2. Translate them in batches.
3. Cache them.
4. Reuse the cached results during play.

That separation is important for both performance and stability.

Recent cleanup in the fork moved most translation request, batching, and extraction details out of `TranslateHelper.js`. That file now acts mostly as the subsystem coordinator, which makes the request paths and cache flow easier to audit.

Phase 3 moved the translation, shortcut, runtime, and storage implementations into dedicated subfolders such as `cheat-engine/www/cheat/js/translation/`, `cheat-engine/www/cheat/js/shortcuts/`, `cheat-engine/www/cheat/js/runtime/`, and `cheat-engine/www/cheat/js/storage/`. The old top-level module paths are currently kept as compatibility shims so the import migration can stay incremental without destabilizing the runtime.

## MV vs MZ compatibility

The repo supports both engines, but the differences are mostly handled near the bootstrap layer and in a few runtime assumptions.

- MV commonly uses `www/` as the effective root inside the game folder.
- MZ commonly uses the project root directly.
- Boot scripts differ between engines, so there are separate initialization templates.
- Some engine internals and global object behavior vary. Newer code is starting to centralize those checks through `RuntimeEnv.js` instead of branching inline everywhere.

## Developer tooling

The repo includes its own contributor tooling because testing inside a real game is slow.

- `start-preview.py` serves the `preview/` directory for fast browser iteration.
- `preview/` contains browser mocks so panels can render without a running game.
- `pnpm run build:cheat` regenerates the committed overlay bundle and its manifest.
- `deploy/dev.py` links the source tree into a test game and injects the right bootstrap files.
- `deploy/main.py` creates the MV and MZ release archives.
- GitHub Actions build docs and draft release artifacts.

## What contributors should understand first

If you are new to the fork, learn these in order:

1. The plugin replaces `main.js`; it is not a normal drop-in plugin script.
2. The app is a plain-module Vue 2 source tree; default dev-sync and the Offline edition run the source entries, and a prebuilt overlay bundle is used for packaging and bundle-only dev-sync.
3. Most behavior depends on direct interaction with RPG Maker globals.
4. Translation is batch-first and cache-driven, not draw-time API translation.
5. Safe contributions require testing both in preview mode and in a real MV or MZ game.
