# Development and Test

This fork includes its own contributor tooling because testing inside RPG Maker alone is slow. Use this page as the practical starting point for local development.

## Tooling overview

There are two main workflows:

- Browser preview for fast UI iteration.
- Dev-sync into a real MV or MZ game for runtime validation.

## Prerequisites

### Node and pnpm

Needed for the documentation site, the generated overlay bundle, and repo formatting tasks.

::: code-group
```sh [pnpm]
pnpm install
```
:::

### Python virtual environment

Used for preview, packaging, and dev-sync scripts.

::: code-group
```sh [.py]
.venv\Scripts\python.exe --version
```
:::

### Static-checking foundation

Phase 1 uses a lightweight TypeScript configuration for JavaScript projects:

- `tsconfig.json` provides editor and `checkJs` groundwork without changing runtime packaging.
- `@fenixengine/rmmz-ts` is already wired in as a development-only source of RPG Maker MZ engine declarations.
- `types/` contains the local layer on top of that:
  - MV compatibility gaps
  - cheat-specific globals
  - project-specific data augmentations used by translation and runtime patches
- `@ts-check` is enabled file-by-file so we can improve safety incrementally instead of flooding the repo with errors all at once.
- `pnpm run typecheck` is the main verification step for this foundation.
- `pnpm run check:mv-compat` scans the cheat runtime for newer syntax and array helpers that have caused older MV NW.js regressions before.
- `pnpm run test:unit` runs the behavioral runtime tests (Node 22.14 or newer).
- `pnpm run build:cheat` regenerates the committed overlay bundle from `cheat/init/setup.js` and writes its freshness manifest.
- `pnpm run check:repo` runs unit tests, typecheck, MV compatibility scan, and docs build.

### Automated UI smoke tests

```sh [pnpm]
pnpm run test:browser:install
pnpm run test:browser-runner
pnpm run test:browser
pnpm run test:preview
```

Install the test browser once after installing dependencies, and again when
Playwright is upgraded. These checks use the Chromium headless shell pinned by
the locked Playwright version, in an isolated browser context, and serve local
fixtures over loopback. They wait for the suite's completion signal instead of
dumping the DOM after a fixed virtual-time budget. `CHEAT_TEST_BROWSER` remains an
optional executable override for troubleshooting, but CI uses the pinned browser.
The suite exercises rendered Vue panels plus the real pop-out
bootstrap in a separate browser realm, without changing any game installation or
save. It also boots the committed `cheat/init/setup.bundle.js` in an iframe and the
committed `cheat/js/window-init.bundle.js` in the pop-out fixture, so the files that
actually ship are covered. Browser processes are closed after each run.

Failures save a result report and console log under `tmp/browser-smoke/`, plus
HTML, a screenshot and `trace.zip` when a page was opened. Inspect a trace with
`pnpm exec playwright show-trace <path-to-trace.zip>`. The Windows browser workflow
runs on pull requests and pushes to `main`; releases reuse that same workflow.
Failed GitHub runs upload these files as a `browser-diagnostics` artifact.

These checks complement, but do not replace, manual MV/MZ NW.js testing, particularly
for third-party battle systems, filesystem persistence, and game-specific options.

The translation subsystem was also split into smaller contributor-focused modules during this phase:

- `TranslateHelper.js` now acts as the coordinator instead of owning every translation responsibility directly.
- `TranslationConfig.js`, `TranslationBank.js`, `TranslateSettings.js`, `TranslateProgress.js`, and `TranslationExtractors.js` hold the reusable translation state and config pieces.
- `RuntimeEnv.js` is the new home for small shared MV/MZ and NW.js environment helpers.

## Workflow 1: browser preview

Use this when you are changing layout, panel interactions, or other UI behavior that does not require the full game engine.

### Start the preview server

::: code-group
```sh [.py]
py -3 start-preview.py
```
:::

Then open:

```text
http://localhost:8080/preview/index.html
```

### What preview mode gives you

- Automatic reload after JS/CSS/HTML/JSON changes, plus cache-disabled responses
- A browser-based rendering surface for the cheat UI
- Mocked RPG Maker objects and helper services
- No need to relaunch a full game for every CSS or panel tweak
- Representative original map tiles, NPC sprites, portraits, icons, inventory,
  multipart enemy encounters and selected dialogue responses
- A developer toolbar for any current panel, MV/MZ UI branches, and exploration,
  battle or title/no-save scenes
- Current-panel URL persistence, an **Add dialogue** button and visible Vue errors

The launcher uses the Python standard library, so a virtual environment is optional.
To use your existing virtual environment, run `.venv\Scripts\python.exe start-preview.py`.

```powershell
py -3 start-preview.py --port 8081 --no-browser
py -3 start-preview.py --no-reload
```

`--port 0` selects a free port and prints its URL. Stop with Ctrl+C. The server is
loopback-only and exposes preview, cheat UI and public documentation assets, not
test games, hidden files or arbitrary repository paths. Reload detection scans
only preview/UI source metadata with a bounded, cached fingerprint.

You can open a panel directly:

```text
http://localhost:8080/preview/index.html?panel=map-event-panel
http://localhost:8080/preview/index.html?panel=message-log-panel&engine=MV
```

**Reload demo** resets simulated game data, not stored browser display preferences.
Preview key/value settings use their own browser namespace. The real cheat UI is
mounted, including floating minimap and font/size controls; no game is installed,
launched or read. Translation requests use placeholder responses.

```powershell
pnpm run test:preview
py -3 -B -m unittest discover -s tests -p test_start_preview.py
```

The preview regression loads the actual preview entry point and mounts all current
panels in both engine UI modes. It uses the same vendored stylesheets, icon font
and Roboto files that ship with the plugin, so styling is exercised without a
network dependency. The smoke checks also assert that no CDN assets are
requested.

The preview imports the source modules directly, so UI iteration does not need a bundle rebuild. The generated bundle is only used by the game bootstrap and by the shipped-artifact smoke check.

### Limitations of preview mode

Preview mode is not a replacement for in-game testing.
The engine selector changes mock UI contracts, not a complete MV/MZ engine.

Use a real game when your change affects:

- engine patches
- keyboard handling in NW.js
- translation hooks
- file-system-backed persistence
- boot or packaging behavior

## Workflow 2: dev-sync into a real game

Use this when you need to validate behavior inside an actual RPG Maker MV or MZ runtime.

### Sync with a known game path

::: code-group
```sh [.py]
.venv\Scripts\python.exe deploy\dev.py --game-path "C:/Games/MyTestGame"
```
:::

### Sync with test games in the repo

::: code-group
```sh [.py]
.venv\Scripts\python.exe deploy\dev.py --mv
.venv\Scripts\python.exe deploy\dev.py --mz
```
:::
Default dev-sync links the source `cheat/` folder into the game and runs the
editable source modules (`init/setup.js` and `js/window-init.js`). Add
`--bundle-only` to copy only the generated bundles and test the shipped files;
re-run `pnpm run build:cheat` after runtime changes before each bundle-only sync.

### Choose the test-game UI language

Dev-sync writes `cheat-settings/kv-storage.json` so the synced game starts in a
deterministic interface language instead of following the host. English is the
default. Pass `-pt`, `-es`, `-fr`, `-de`, `-ru`, `-pl`, `-tr`, `-zh`, `-ja` or
`-ko` for Brazilian Portuguese, Spanish, French, German, Russian, Polish,
Turkish, Simplified Chinese, Japanese or Korean; `-en` is the explicit default:

::: code-group
```sh [.py]
.venv\Scripts\python.exe deploy\dev.py --mv -pt
.venv\Scripts\python.exe deploy\dev.py --mz -de
```
:::

The flags only seed the plugin's interface language; the translation feature's
output language stays independent.

### Bundle-only mode (test the shipped bundles)

Default dev-sync **junctions** the source `cheat/` folder, so the game runs the editable source entries (`init/setup.js` for the overlay and `js/window-init.js` for the pop-out) and sees every source module plus both generated bundles. Source edits take effect on <kbd>F5</kbd> without rebuilding. To test the game with only the generated bundles available, add `--bundle-only`:

::: code-group
```sh [.py]
.venv\Scripts\python.exe deploy\dev.py --mv --bundle-only
.venv\Scripts\python.exe deploy\dev.py --mz --bundle-only
```
:::

In this mode the `cheat/` tree is **copied** instead of linked, keeping only `init/setup.bundle.js`, `init/import.js`, `init/customize_functions.js`, `window.html`, `js/window-init.bundle.js`, and the `libs/`/`css/` assets. The copied `init/import.js` and `window.html` loaders are rewritten to load `setup.bundle.js` and `window-init.bundle.js`. All source modules (`CheatModal.js`, `MainComponent.js`, `js/*.js` including `js/window-init.js`, `panels/*.js`, and `init/setup.js`) are excluded. The target still loads the separate vendored files the bundles import (`cheat/libs/vue.js`, `cheat/libs/vuetify.js`, Vuetify CSS, the MDI subset and Roboto) plus the two bundles; the difference is that the ~150 plugin **source modules** are no longer present, so the only plugin code the game can execute is the generated bundles. "Bundle-only" means no source modules, not a single file. The sync validates that both bundles are present and that the copied loaders point at them. Because the target is a copy (not a live link), rebuild and re-sync after every runtime change:

::: code-group
```sh [pnpm]
pnpm run build:cheat
```
:::

Then re-run the same `--bundle-only` sync command. You can also validate an existing bundle-only target without changing it:

::: code-group
```sh [.py]
.venv\Scripts\python.exe deploy\dev.py --mv --bundle-only --validate-only
```
:::

### Validate an existing dev-sync target

Use this when you want to confirm that a game still has the expected cheat bootstrap files without rewriting the target.

::: code-group
```sh [.py]
.venv\Scripts\python.exe deploy\dev.py --game-path "C:/Games/MyTestGame" --validate-only
```
:::

### What dev-sync does

- Detects whether the target is MV or MZ
- Copies the correct injected `main.js`
- Merges support files into the target game
- Links the source `cheat/` folder into the game and runs the source entries by default, or with `--bundle-only` copies a bundle-only tree and rewrites its loaders to the generated bundles
- Writes a development version descriptor
- Seeds the interface language (English by default, or `-pt`/`-es`/`-fr`/`-de`/`-ru`/`-pl`/`-tr`/`-zh`/`-ja`/`-ko`)
- Validates that the cheat bootstrap files and the expected source or bundle loaders are reachable after sync

### Typical edit loop

Default (source) dev-sync:

1. Run `deploy/dev.py` once for the target game.
2. Edit files under `cheat-engine/www/cheat/`.
3. Save changes.
4. Press <kbd>F5</kbd> inside the game to reload.

The linked tree makes the game load `cheat/init/setup.js` and `cheat/js/window-init.js` directly, so source edits appear without rebuilding. Before committing runtime JavaScript changes, still run `pnpm run build:cheat` so the committed bundles and manifest stay current; the unit suite fails when they are stale.

For `--bundle-only`, run `pnpm run build:cheat`, re-run the same `--bundle-only` sync command, then press <kbd>F5</kbd>. The copied tree excludes source modules and its loaders run only `setup.bundle.js` and `window-init.bundle.js`.

## Where to make changes

| Area | Path |
| --- | --- |
| Main overlay lifecycle | `cheat-engine/www/cheat/MainComponent.js` |
| Navigation and panel mounting | `cheat-engine/www/cheat/CheatModal.js` |
| Feature panels | `cheat-engine/www/cheat/panels/` |
| Shared helpers and storage | `cheat-engine/www/cheat/js/` |
| UI translations | `cheat-engine/www/cheat/js/i18n/` |
| Installer translations | `tools/installer/locales/` |
| Bootstrapping and engine patches | `cheat-engine/www/cheat/init/` |
| Browser preview bridge | `preview/` |
| Packaging scripts | `deploy/` |

## UI localization

The overlay ships English, Brazilian Portuguese, Spanish, French, German,
Russian, Polish, Turkish, Simplified Chinese, Japanese and Korean catalogs under
`cheat-engine/www/cheat/js/i18n/locales/`.
English source strings are the dictionary keys, so an unknown key falls back to
the English text. Templates use `$cheatT("English text")`; plain JavaScript uses
`t(...)`, and `tp(...)` picks between singular and plural keys. Add or update all
translated catalogs when you add interface text, then run `pnpm run test:unit` to
check key and placeholder parity.

The installer keeps matching JSON catalogs under `tools/installer/locales/` and
uses the same English-key convention through `tools/installer/i18n.py`.

## Contributor habits that help

- Test UI changes in preview mode first.
- Test engine or translation changes in a real game before merging.
- Keep MV and MZ compatibility in mind when touching bootstrap or path logic.
- Avoid introducing state patterns that store live RPG Maker objects inside Vue reactivity.
- Update docs when behavior or workflow changes.

## Smoke testing before shipping

Phase 4 adds a lightweight regression workflow:

1. Run `pnpm run check:repo`.
2. Smoke-test one MV game and one MZ game when runtime behavior changed.
3. Verify overlay open, About panel, and relevant shortcuts.
4. If translation changed, verify translation startup in a real game.

See [Smoke Testing](/guide/technical/smoke-testing) for the current checklist.

## Related technical references

- [Architecture](/guide/technical/architecture)
- [Repository Structure](/guide/technical/repository-structure)
- [Runtime and Data Flow](/guide/technical/runtime-and-data-flow)
- [Build and Release](/guide/technical/build-and-release)
- [Smoke Testing](/guide/technical/smoke-testing)
