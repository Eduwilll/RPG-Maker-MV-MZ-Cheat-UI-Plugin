# Local, Offline and Private

Cheat UI is a local tool. It runs inside your game on your own computer, not on a
remote service. There is no account, no external trainer, and no telemetry.

## What stays on your PC

- The overlay, themes, icons, fonts and runtime are installed with the plugin.
- Settings and the translation cache live in `cheat-settings/` beside the game
  (MV: `www/cheat-settings`, MZ: `cheat-settings`).
- Database edits apply to the running game and its save data. Original
  `data/*.json` files are never rewritten.
- Installer backups live under `cheat-installer-backups/` in the game folder.
- Game saves are never uploaded anywhere.

## When the plugin uses the network

| Situation | What happens | Required? |
| --- | --- | --- |
| Offline edition at runtime | The UI loads from local files. No dependency downloads. | No |
| Online (cached) install or repair | Pinned dependencies are downloaded once and verified by size and SHA-256. | Only during install or repair |
| Game startup | The plugin checks GitHub for a newer release. | No; it fails silently when offline |
| Translation | The selected text is sent to the endpoint you choose. | Only when you enable translation |

The Offline edition is the portable default and ships the complete unbundled
plugin, so every script, theme, icon and font is already local. The Online
(cached) edition is a compact bundle, prepares a shared cache in
`%LOCALAPPDATA%\RPGMakerCheatUI\dependencies`, and then runs offline. Copying an
Online installation to another computer may require another download.

## Translation privacy

Translation is opt-in. Nothing is translated until you choose an endpoint and
start a translation.

- **Local engines** such as LibreTranslate Docker, Ollama and ezTrans keep the
  text on your machine or local network.
- **Public or cloud engines** such as the public LibreTranslate API, OpenAI or
  Gemini receive the text you ask them to translate. Their own privacy policies
  apply.
- The translation bank is a local JSON cache. You can delete it at any time.

For local setup, see [Translation Engines](/guide/translation/translation-engines)
and [Server Setup](/guide/translation/translation-setup).

## Safe installation

- The installer detects MV or MZ, backs up the original files and supports
  restore and uninstall.
- Manual installs replace the game entry point (`www/js/main.js` on MV,
  `js/main.js` on MZ). Back up the original file first.
- Use the plugin on games you own, and keep a save backup before making large
  database changes.
- Do not use the plugin in multiplayer or competitive games where cheats are not
  allowed.

## Verify what you download

Release packages come from the
[GitHub Releases page](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases).
The source is available under the MIT license, and Online dependencies are
fetched from pinned immutable sources with size and SHA-256 checks.

If you prefer to inspect or build everything yourself, see
[Development & Test](/guide/introduction/development) and
[Build and Release](/guide/technical/build-and-release).
