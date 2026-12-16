# RPG Maker MV/MZ Cheat UI + Tłumaczenie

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

[English](README.md) · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Русский](README_ru.md) · **Polski** · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

Kompaktowa, działająca lokalnie nakładka Cheat dla RPG Maker MV i MZ, z
edytorami bazy danych na żywo, interaktywną mapą, przeszukiwalnym dziennikiem
dialogów i opcjonalnym tłumaczeniem w czasie rzeczywistym.

Działa ze standardowymi grami MV/MZ oraz grami MZ uruchamianymi przez
[FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ). Nakładka działa w procesie
NW.js gry — bez zewnętrznego trenera, skanera pamięci czy konta.

**[Dokumentacja](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[Instalacja](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[Funkcje](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[Zgodność](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[Dziennik zmian](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## Lokalnie i bezpiecznie

- **Działa na Twoim komputerze.** Interfejs jest częścią procesu gry. Nic nie
  trafia na serwer projektu i nie ma telemetrii.
- **Działa bez internetu.** Wydanie **Offline** zawiera kompletną,
  niezbundlowaną wtyczkę — moduły źródłowe, motywy, ikony i czcionki — więc
  działa wyłącznie z plików lokalnych. Odłącz sieć, a Cheat nadal się otworzy.
- **Mniejszy pakiet online.** **Online (w pamięci podręcznej)** zawiera
  kompaktowy bundle. Pobiera raz przypięte zależności, weryfikuje je przez
  SHA-256, a potem działa offline.
- **Tłumaczenie jest opcjonalne.** Tekst trafia tylko do wybranego punktu
  końcowego. Lokalny LibreTranslate, Ollama i ezTrans trzymają go na Twoim
  komputerze; publiczne lub chmurowe silniki otrzymują tylko tłumaczony tekst.
- **Odwracalna instalacja.** Instalator tworzy kopie zapasowe oryginalnych
  plików gry i obsługuje przywracanie oraz odinstalowanie. Edycje bazy danych
  nigdy nie nadpisują `data/*.json`.
- **Jedno automatyczne zapytanie.** Wtyczka sprawdza GitHub w poszukiwaniu
  nowszego wydania przy starcie. W trybie offline kończy się po cichu.

[Przeczytaj przewodnik po trybie lokalnym, offline i prywatności →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![Panel Ogólne w Cheat UI](docs/public/images/overlay-general.png)

## Szybki start

1. Pobierz `RPGMakerCheatInstaller-v*-windows.zip` ze
   [strony wydań](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases).
2. Uruchom instalator, wybierz folder gry, wybierz **Offline** (zalecane)
   lub **Online (w pamięci podręcznej)** i kliknij **Zainstaluj**.
3. Uruchom grę i naciśnij **`Ctrl + C`**.

Instalator wykrywa MV lub MZ, tworzy kopie zapasowe oryginalnych plików i
obsługuje gry FOSSIL. Ręczne kroki opisano w
[przewodnikach instalacji](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started).

[Przewodnik instalatora](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[Ręczna instalacja MV](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[Ręczna instalacja MZ](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[Rozwiązywanie problemów](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## W skrócie

- Edytory na żywo złota, statystyk, przedmiotów, bohaterów, wrogów, grup wrogów,
  umiejętności, klas, przełączników i zmiennych.
- Podpowiedzi w stylu kart kolekcjonerskich z obracanymi przodami i szczegółowymi
  tyłami oraz natywnymi filtrami typów przedmiotów, broni i zbroi.
- Karty profilu bohaterów i wrogów z grafiką, ikonami, statystykami, cechami i
  stanami.
- Interaktywna mapa, minimapa, teleportacja i zapisane lokalizacje.
- Dziennik wiadomości z portretami mówców, wyszukiwaniem i eksportem.
- Narzędzia do obrazów, efektów ekranu, kanałów audio i zegara gry.
- Interfejs w językach angielskim, portugalskim (Brazylia), hiszpańskim,
  francuskim, niemieckim, rosyjskim, polskim, tureckim, chińskim uproszczonym,
  japońskim i koreańskim, przełączany w Wyglądzie.
- Opcjonalne tłumaczenie LibreTranslate, Ollama lub ezTrans z lokalnym bankiem.

[Pełny opis funkcji →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## Przykłady interfejsu

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="Grafika grupy wrogów i akcje bojowe">
      <br><sub>Grafika grupy wrogów i akcje bojowe</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="Interaktywna mapa z kafelkami na żywo">
      <br><sub>Interaktywna mapa z kafelkami na żywo</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="Przeszukiwalna historia dialogów">
      <br><sub>Przeszukiwalna historia dialogów</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="Edycja bohaterów i drużyny">
      <br><sub>Edycja bohaterów i drużyny</sub>
    </td>
  </tr>
</table>

## Dokumentacja

- [Pierwsze kroki](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [Tryb lokalny, offline i prywatność](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [Opis funkcji](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [Skróty](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [Tłumaczenie](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [Zgodność wtyczek](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [Rozwiązywanie problemów](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [Dziennik zmian](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [Rozwój i testy](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## Rozwój

Vue 2 + Vuetify z lokalnie dołączonymi zasobami. Wymagane są Node 22+, pnpm i
Python 3.

```sh
pnpm install                 # zainstaluj zależności
py -3 start-preview.py      # podgląd UI na http://localhost:8080/preview/index.html
pnpm run test:unit           # testy jednostkowe środowiska uruchomieniowego
pnpm run test:browser        # testy renderowanego interfejsu
pnpm run check:repo          # testy jednostkowe, typy, zgodność MV i dokumentacja
pnpm run build:cheat         # przebuduj dostarczane bundle
```

Uruchom `pnpm run test:browser:install` raz przed testami przeglądarki.

Aby podłączyć bieżące źródła bezpośrednio do gry zamiast zainstalowanego
wydania:

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # dołączona gra testowa MV w folderze tests/MV
py -3 deploy\dev.py --mz     # dołączona gra testowa MZ w folderze tests/MZ
```

Dev-sync do prawdziwej gry MV/MZ i proces wydania opisano w
[przewodniku Rozwój i testy](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development).

## Autorzy

- **Oryginalna wtyczka**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Pomysł na tłumaczenie**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Panel wydarzeń mapy**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Rozwijany i rozszerzany przez**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

Wydane na licencji [MIT](LICENSE).

## Problemy i propozycje funkcji

- **Błąd?** Otwórz [zgłoszenie błędu](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml) z grą, silnikiem, listą wtyczek i logami.
- **Pomysł?** Otwórz [propozycję funkcji](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml), opisując problem i oczekiwane działanie.
