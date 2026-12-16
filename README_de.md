# RPG Maker MV/MZ Cheat UI + Übersetzung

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

[English](README.md) · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · [Français](README_fr.md) · **Deutsch** · [Русский](README_ru.md) · [Polski](README_pl.md) · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

Ein kompaktes, lokal arbeitendes Cheat-Overlay für RPG Maker MV und MZ mit
Live-Datenbank-Editoren, interaktiver Karte, durchsuchbarem Dialogprotokoll und
optionaler Echtzeit-Übersetzung.

Es funktioniert mit Standard-MV/MZ-Spielen und mit MZ-Spielen, die über
[FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ) starten. Das Overlay läuft im
NW.js-Prozess des Spiels — kein externer Trainer, kein Speicherscanner und kein
Konto.

**[Dokumentation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[Installation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[Funktionen](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[Kompatibilität](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[Änderungsprotokoll](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## Lokal und sicher

- **Läuft auf Ihrem PC.** Die Oberfläche ist Teil des Spielprozesses. Nichts wird
  an einen Projektserver gesendet, und es gibt keine Telemetrie.
- **Funktioniert ohne Internet.** Die **Offline**-Edition enthält das
  vollständige, nicht gebündelte Plugin — Quellmodule, Themes, Symbole und
  Schriften — und läuft daher nur aus lokalen Dateien. Trennen Sie das Netzwerk,
  und das Cheat-Overlay öffnet sich weiterhin.
- **Kleineres Online-Paket.** **Online (zwischengespeichert)** enthält ein
  kompaktes Bündel. Es lädt die festgeschriebenen Abhängigkeiten einmal herunter,
  prüft sie mit SHA-256 und läuft danach offline.
- **Übersetzung ist optional.** Text geht nur an den von Ihnen gewählten
  Endpunkt. Lokales LibreTranslate, Ollama und ezTrans behalten ihn auf Ihrem
  Rechner; öffentliche oder Cloud-Dienste erhalten nur den Text, den Sie
  übersetzen.
- **Umkehrbare Installation.** Der Installer sichert die Originaldateien des
  Spiels und unterstützt Wiederherstellung und Deinstallation.
  Datenbankänderungen schreiben `data/*.json` nie neu.
- **Eine automatische Anfrage.** Das Plugin prüft beim Start auf GitHub, ob eine
  neuere Version vorliegt. Offline schlägt dies still fehl.

[Leitfaden zu lokal, offline und Datenschutz lesen →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![Cheat UI General-Panel](docs/public/images/overlay-general.png)

## Schnellstart

1. Laden Sie `RPGMakerCheatInstaller-v*-windows.zip` von der
   [Releases-Seite](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases)
   herunter.
2. Führen Sie den Installer aus, wählen Sie den Spielordner, wählen Sie
   **Offline** (empfohlen) oder **Online (zwischengespeichert)** und klicken Sie
   auf **Installieren**.
3. Starten Sie das Spiel und drücken Sie **`Ctrl + C`**.

Der Installer erkennt MV oder MZ, sichert die Originaldateien und unterstützt
FOSSIL-Spiele. Manuelle Schritte finden Sie in den
[Installationsanleitungen](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started).

[Installer-Leitfaden](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[Manuelle MV-Installation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[Manuelle MZ-Installation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[Fehlerbehebung](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## Auf einen Blick

- Live-Editoren für Gold, Werte, Gegenstände, Akteure, Gegner, Truppen,
  Fähigkeiten, Klassen, Schalter und Variablen.
- Sammelkartenartige Tooltips mit wendbarer Vorderseite und detaillierter
  Rückseite sowie nativen Typfiltern für Gegenstände, Waffen und Rüstungen.
- Profilblätter für Akteure und Gegner mit Artwork, Symbolen, Werten, Merkmalen
  und Zuständen.
- Interaktive Karte, Minimap, Teleport und gespeicherte Orte.
- Nachrichtenprotokoll mit Sprecherporträts, Suche und Export.
- Werkzeuge für Bilder, Bildschirmeffekte, Audiokanäle und den Spieltimer.
- Oberfläche auf Englisch, brasilianischem Portugiesisch, Spanisch, Französisch,
  Deutsch, Russisch, Polnisch, Türkisch, vereinfachtem Chinesisch, Japanisch und
  Koreanisch, umschaltbar unter Darstellung.
- Optionale Übersetzung mit LibreTranslate, Ollama oder ezTrans und einer lokalen
  Datenbank.

[Vollständige Funktionsreferenz →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## UI-Beispiele

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="Truppen-Artwork und Kampfaktionen">
      <br><sub>Truppen-Artwork und Kampfaktionen</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="Interaktive Karte mit Live-Tiles">
      <br><sub>Interaktive Karte mit Live-Tiles</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="Durchsuchbarer Dialogverlauf">
      <br><sub>Durchsuchbarer Dialogverlauf</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="Akteur- und Gruppenbearbeitung">
      <br><sub>Akteur- und Gruppenbearbeitung</sub>
    </td>
  </tr>
</table>

## Dokumentation

- [Erste Schritte](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [Lokal, offline und privat](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [Funktionsreferenz](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [Tastenkürzel](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [Übersetzung](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [Plugin-Kompatibilität](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [Fehlerbehebung](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [Änderungsprotokoll](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [Entwicklung und Tests](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## Entwicklung

Vue 2 + Vuetify mit lokal gebündelten Ressourcen. Node 22+, pnpm und Python 3
sind erforderlich.

```sh
pnpm install                 # installiert die Abhängigkeiten
py -3 start-preview.py      # UI-Vorschau unter http://localhost:8080/preview/index.html
pnpm run test:unit           # Unit-Tests der Laufzeit
pnpm run test:browser        # Prüfungen der gerenderten Oberfläche
pnpm run check:repo          # Unit-Tests, Typen, MV-Kompatibilität und Docs
pnpm run build:cheat         # baut die ausgelieferten Bündel neu
```

Führen Sie `pnpm run test:browser:install` einmal vor den Browserprüfungen aus.

Um den aktuellen Quellcode direkt in ein Spiel einzubinden, statt eine
installierte Version zu verwenden:

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # Testspiel MV aus dem Ordner tests/MV
py -3 deploy\dev.py --mz     # Testspiel MZ aus dem Ordner tests/MZ
py -3 deploy\dev.py --mv -de # startet das Testspiel mit deutscher Oberfläche
```

Dev-Sync in ein echtes MV/MZ-Spiel und der Release-Ablauf sind im
[Leitfaden Entwicklung und Tests](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)
beschrieben.

## Danksagungen

- **Original-Plugin**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Übersetzungsidee**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Kartenereignis-Panel**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Gepflegt und erweitert von**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

Veröffentlicht unter der [MIT-Lizenz](LICENSE).

## Probleme und Funktionswünsche

- **Ein Fehler?** Öffnen Sie einen
  [Fehlerbericht](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml)
  mit Spiel, Engine, Plugin-Liste und Protokollen.
- **Eine Idee?** Öffnen Sie eine
  [Funktionsanfrage](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml)
  und beschreiben Sie das Problem und das gewünschte Verhalten.
