# RPG Maker MV/MZ Cheat UI + Translation

<p align="left">
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases">
    <img src="https://img.shields.io/github/v/release/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Release" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="License" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/stargazers">
    <img src="https://img.shields.io/github/stars/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin?style=social" alt="GitHub Stars" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/network/members">
    <img src="https://img.shields.io/github/forks/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Forks" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues">
    <img src="https://img.shields.io/github/issues/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Issues" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/commits/main">
    <img src="https://img.shields.io/github/last-commit/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Last Commit" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/pulls">
    <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome" />
  </a>
  <br/>
  <a href="https://deepwiki.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin">
    <img src="https://deepwiki.com/badge.svg" alt="Ask DeepWiki" />
  </a>
</p>

**English** · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Русский](README_ru.md) · [Polski](README_pl.md) · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

![RPG Maker MV/MZ Cheat Engine banner with the General overlay and live minimap](docs/public/images/covers/cover-github.png)

A compact, local-first cheat overlay for RPG Maker MV and MZ, with live database
editors, an interactive map, a searchable dialogue log and optional real-time
translation.

It works with standard MV/MZ games and with MZ games that boot through
[FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ). The overlay runs inside the
game's own NW.js process — no external trainer, memory scanner or account.

**[Documentation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[Install](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[Features](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[Compatibility](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[Changelog](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## Local-first and safe

- **Runs on your PC.** The UI is part of the game process. Nothing is sent to a
  project server, and there is no telemetry.
- **Works without internet.** The **Offline** edition ships the complete
  unbundled plugin — source modules, themes, icons and fonts — so it runs from
  local files only. Disconnect the network and the cheat still opens.
- **Smaller online package.** **Online (cached)** ships a compact bundle. It
  fetches pinned dependencies once, verifies them with SHA-256, then runs offline.
- **Translation is opt-in.** Text goes only to the endpoint you choose. Local
  LibreTranslate, Ollama and ezTrans keep it on your machine; public or cloud
  engines receive only the text you translate.
- **API keys stay out of browser storage.** Translator keys are kept in a
  separate credentials entry in the desktop settings file and only in memory
  for browser sessions.
- **Reversible install.** The installer backs up the original game files and
  supports restore and uninstall. Database edits never rewrite `data/*.json`.
- **One automatic request.** The plugin checks GitHub for a newer release at
  startup. It fails silently when offline.

[Read the local, offline and privacy guide →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

## Quick start

1. Download `RPGMakerCheatInstaller-v*-windows.zip` from the
   [Releases page](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases).
2. Run the installer, select your game folder, choose **Offline** (recommended)
   or **Online (cached)**, and click **Install**.
3. Launch the game and press **`Ctrl + C`**.

The installer detects MV or MZ, backs up the original files and handles FOSSIL
games. Manual steps are in the [install guides](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started).

[Installer guide](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[Manual MV](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[Manual MZ](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[Troubleshooting](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## At a glance

- Live editors for gold, stats, items, actors, enemies, troops, skills, classes,
  switches and variables.
- Trading-card style tooltips with flippable fronts and detailed backs, plus
  native type filters for items, weapons and armors.
- Actor and enemy profile sheets with artwork, icons, stats, traits and states.
- Interactive map, minimap, teleport and saved locations.
- Message Log with speaker portraits, search and export.
- Utilities for pictures, screen effects, audio channels and the game timer.
- Interface in English, Brazilian Portuguese, Spanish, French, German, Russian,
  Polish, Turkish, Simplified Chinese, Japanese and Korean, switchable in
  Appearance. The installer and save editor share a language choice, and
  installation can preselect the plugin language.
- Optional LibreTranslate, Ollama or ezTrans translation with a local bank.

[Full feature reference →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## UI samples

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="Troop artwork and battle actions">
      <br><sub>Troop artwork and battle actions</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="Interactive map with live tiles">
      <br><sub>Interactive map with live tiles</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="Searchable dialogue history">
      <br><sub>Searchable dialogue history</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="Actor and party editing">
      <br><sub>Actor and party editing</sub>
    </td>
  </tr>
</table>

## Documentation

- [Getting Started](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [Local, Offline and Private](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [Feature Reference](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [Shortcuts](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [Translation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [Plugin Compatibility](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [Troubleshooting](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [Changelog](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [Development & Test](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## Development

Vue 2 + Vuetify with locally bundled assets. Node 22+, pnpm and Python 3 are
required.

```sh
pnpm install                 # install dependencies
py -3 start-preview.py      # UI preview at http://localhost:8080/preview/index.html
pnpm run test:unit           # runtime unit tests
pnpm run test:browser        # rendered UI checks
pnpm run check:repo          # unit, types, MV compatibility and docs
pnpm run build:cheat         # rebuild the shipped bundles
```

Run `pnpm run test:browser:install` once before the browser checks.

To link the current source directly into a game instead of using an installed
release:

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # bundled MV test game that is in tests/MV folder
py -3 deploy\dev.py --mz     # bundled MZ test game that is in tests/MZ folder
```

Dev-sync runs the editable source modules by default; add `--bundle-only` to
test the generated bundles. Dev-sync into a real MV/MZ game and the release
workflow are in the
[Development & Test guide](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development).

## Credits

- **Original plugin**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Translation idea**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Map Event Panel**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Maintained and expanded by**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

Released under the [MIT License](LICENSE).

## Issues and feature requests

- **Bug?** Open a [bug report](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml) with the game, engine, plugin list and logs.
- **Idea?** Open a [feature request](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml) describing the problem and what it should do.
