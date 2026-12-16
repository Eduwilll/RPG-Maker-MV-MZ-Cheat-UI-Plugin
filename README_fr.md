# RPG Maker MV/MZ Cheat UI + Traduction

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

[English](README.md) · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · **Français** · [Deutsch](README_de.md) · [Русский](README_ru.md) · [Polski](README_pl.md) · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

Une surcouche de triche compacte et locale pour RPG Maker MV et MZ, avec des
éditeurs de base de données en direct, une carte interactive, un journal de
dialogues consultable et une traduction en temps réel facultative.

Elle fonctionne avec les jeux MV/MZ standard et avec les jeux MZ qui démarrent
via [FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ). La surcouche s'exécute
dans le processus NW.js du jeu — sans outil de triche externe, scanner de
mémoire ni compte.

**[Documentation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[Installation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[Fonctionnalités](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[Compatibilité](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[Journal des modifications](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## Local-first et sûr

- **S'exécute sur votre PC.** L'interface fait partie du processus du jeu. Rien
  n'est envoyé à un serveur du projet, et il n'y a aucune télémétrie.
- **Fonctionne sans Internet.** L'édition **Hors ligne** fournit le plugin complet
  non regroupé — modules source, thèmes, icônes et polices — et fonctionne donc
  uniquement à partir de fichiers locaux. Déconnectez le réseau : la surcouche
  s'ouvre toujours.
- **Paquet en ligne plus léger.** **En ligne (en cache)** fournit un paquet
  compact. Il télécharge une fois les dépendances épinglées, les vérifie avec
  SHA-256, puis fonctionne hors ligne.
- **La traduction est facultative.** Le texte n'est envoyé qu'au point de
  terminaison que vous choisissez. LibreTranslate local, Ollama et ezTrans le
  gardent sur votre machine ; les moteurs publics ou cloud ne reçoivent que le
  texte que vous traduisez.
- **Installation réversible.** L'installateur sauvegarde les fichiers d'origine
  du jeu et permet la restauration et la désinstallation. Les modifications de
  la base de données ne réécrivent jamais `data/*.json`.
- **Une requête automatique.** Le plugin vérifie au démarrage sur GitHub s'il
  existe une version plus récente. Il échoue silencieusement hors ligne.

[Lire le guide local, hors ligne et confidentialité →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![Panneau Général de Cheat UI](docs/public/images/overlay-general.png)

## Démarrage rapide

1. Téléchargez `RPGMakerCheatInstaller-v*-windows.zip` depuis la
   [page des versions](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases).
2. Lancez l'installateur, sélectionnez le dossier du jeu, choisissez
   **Hors ligne** (recommandé) ou **En ligne (en cache)**, puis cliquez sur
   **Installer**.
3. Lancez le jeu et appuyez sur **`Ctrl + C`**.

L'installateur détecte MV ou MZ, sauvegarde les fichiers d'origine et prend en
charge les jeux FOSSIL. Les étapes manuelles sont décrites dans les
[guides d'installation](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started).

[Guide de l'installateur](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[Installation manuelle MV](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[Installation manuelle MZ](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[Dépannage](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## En un coup d'œil

- Éditeurs en direct pour l'or, les statistiques, les objets, les acteurs, les
  ennemis, les troupes, les compétences, les classes, les interrupteurs et les
  variables.
- Infobulles façon cartes à collectionner, avec recto retournable et verso
  détaillé, plus des filtres de type natifs pour les objets, armes et armures.
- Fiches de profil des acteurs et ennemis avec illustrations, icônes,
  statistiques, traits et états.
- Carte interactive, mini-carte, téléportation et emplacements enregistrés.
- Journal des messages avec portraits des interlocuteurs, recherche et export.
- Utilitaires pour les images, les effets d'écran, les canaux audio et le
  minuteur du jeu.
- Interface en anglais, portugais du Brésil, espagnol, français, allemand,
  russe, polonais, turc, chinois simplifié, japonais et coréen, modifiable dans
  Apparence.
- Traduction facultative avec LibreTranslate, Ollama ou ezTrans et une banque
  locale.

[Référence complète des fonctionnalités →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## Aperçus de l'interface

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="Illustrations de troupes et actions de combat">
      <br><sub>Illustrations de troupes et actions de combat</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="Carte interactive avec tuiles en temps réel">
      <br><sub>Carte interactive avec tuiles en temps réel</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="Historique de dialogues consultable">
      <br><sub>Historique de dialogues consultable</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="Édition des acteurs et de l'équipe">
      <br><sub>Édition des acteurs et de l'équipe</sub>
    </td>
  </tr>
</table>

## Documentation

- [Premiers pas](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [Local, hors ligne et privé](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [Référence des fonctionnalités](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [Raccourcis](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [Traduction](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [Compatibilité des plugins](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [Dépannage](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [Journal des modifications](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [Développement et tests](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## Développement

Vue 2 + Vuetify avec des ressources intégrées localement. Node 22+, pnpm et
Python 3 sont requis.

```sh
pnpm install                 # installe les dépendances
py -3 start-preview.py      # aperçu de l'interface sur http://localhost:8080/preview/index.html
pnpm run test:unit           # tests unitaires du runtime
pnpm run test:browser        # vérifications de l'interface rendue
pnpm run check:repo          # tests unitaires, types, compatibilité MV et docs
pnpm run build:cheat         # reconstruit les paquets distribués
```

Exécutez `pnpm run test:browser:install` une fois avant les vérifications dans
le navigateur.

Pour lier directement le code source actuel à un jeu au lieu d'utiliser une
version installée :

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # jeu MV de test fourni dans le dossier tests/MV
py -3 deploy\dev.py --mz     # jeu MZ de test fourni dans le dossier tests/MZ
py -3 deploy\dev.py --mv -fr # lance le jeu de test avec l'interface en français
```

Le dev-sync vers un vrai jeu MV/MZ et le processus de publication sont décrits
dans le [guide Développement et tests](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development).

## Crédits

- **Plugin original** : [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Idée de traduction** : [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Panneau des événements de carte** : [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Maintenu et enrichi par** : [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

Distribué sous la [licence MIT](LICENSE).

## Problèmes et demandes de fonctionnalités

- **Un bug ?** Ouvrez un
  [rapport de bug](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml)
  avec le jeu, le moteur, la liste des plugins et les journaux.
- **Une idée ?** Ouvrez une
  [demande de fonctionnalité](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml)
  décrivant le problème et le comportement attendu.
