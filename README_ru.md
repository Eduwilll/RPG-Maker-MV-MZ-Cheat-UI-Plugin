# RPG Maker MV/MZ Cheat UI + Перевод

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

[English](README.md) · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · **Русский** · [Polski](README_pl.md) · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

Компактный локальный чит-оверлей для RPG Maker MV и MZ с редакторами базы
данных в реальном времени, интерактивной картой, журналом диалогов с поиском и
необязательным переводом в реальном времени.

Он работает со стандартными играми MV/MZ и с играми MZ, которые запускаются
через [FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ). Оверлей выполняется
внутри процесса NW.js самой игры — без внешнего трейнера, сканера памяти или
учётной записи.

**[Документация](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[Установка](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[Возможности](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[Совместимость](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[Журнал изменений](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## Локальность и безопасность

- **Работает на вашем ПК.** Интерфейс является частью процесса игры. Ничего не
  отправляется на сервер проекта, телеметрии нет.
- **Работает без интернета.** Издание **Офлайн** содержит полный несобранный
  плагин — исходные модули, темы, значки и шрифты — и поэтому работает только с
  локальных файлов. Отключите сеть, и чит всё равно откроется.
- **Меньший онлайн-пакет.** **Онлайн (кэшированный)** содержит компактный
  пакет. Он один раз загружает закреплённые зависимости, проверяет их по
  SHA-256 и затем работает офлайн.
- **Перевод по желанию.** Текст отправляется только на выбранную вами конечную
  точку. Локальный LibreTranslate, Ollama и ezTrans сохраняют его на вашей
  машине; публичные или облачные движки получают только текст, который вы
  переводите.
- **Обратимая установка.** Установщик создаёт резервные копии исходных файлов
  игры и поддерживает восстановление и удаление. Изменения базы данных никогда
  не перезаписывают `data/*.json`.
- **Один автоматический запрос.** При запуске плагин проверяет на GitHub
  наличие более новой версии. Без сети это происходит молча.

[Прочитать руководство по локальной работе, офлайн-режиму и конфиденциальности →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![Общая панель Cheat UI](docs/public/images/overlay-general.png)

## Быстрый старт

1. Скачайте `RPGMakerCheatInstaller-v*-windows.zip` со
   [страницы релизов](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases).
2. Запустите установщик, выберите папку игры, выберите **Офлайн** (рекомендуется)
   или **Онлайн (кэшированный)** и нажмите **Установить**.
3. Запустите игру и нажмите **`Ctrl + C`**.

Установщик определяет MV или MZ, создаёт резервные копии исходных файлов и
поддерживает игры FOSSIL. Ручные шаги описаны в
[руководствах по установке](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started).

[Руководство по установщику](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[Ручная установка MV](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[Ручная установка MZ](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[Устранение неполадок](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## Кратко

- Редакторы в реальном времени для золота, характеристик, предметов, актёров,
  врагов, отрядов, навыков, классов, переключателей и переменных.
- Всплывающие подсказки в стиле коллекционных карточек с переворачиваемой
  лицевой стороной и подробной обратной, а также встроенные фильтры по типу для
  предметов, оружия и брони.
- Профили актёров и врагов с иллюстрациями, значками, характеристиками, чертами
  и состояниями.
- Интерактивная карта, миникарта, телепортация и сохранённые места.
- Журнал сообщений с портретами говорящих, поиском и экспортом.
- Утилиты для изображений, экранных эффектов, аудиоканалов и игрового таймера.
- Интерфейс на английском, бразильском португальском, испанском, французском,
  немецком, русском, польском, турецком, упрощённом китайском, японском и
  корейском, переключается в разделе «Внешний вид».
- Необязательный перевод с LibreTranslate, Ollama или ezTrans и локальным банком.

[Полный справочник функций →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## Примеры интерфейса

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="Иллюстрации отрядов и боевые действия">
      <br><sub>Иллюстрации отрядов и боевые действия</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="Интерактивная карта с живыми тайлами">
      <br><sub>Интерактивная карта с живыми тайлами</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="История диалогов с поиском">
      <br><sub>История диалогов с поиском</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="Редактирование актёров и отряда">
      <br><sub>Редактирование актёров и отряда</sub>
    </td>
  </tr>
</table>

## Документация

- [Начало работы](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [Локальность, офлайн и приватность](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [Справочник функций](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [Горячие клавиши](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [Перевод](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [Совместимость плагинов](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [Устранение неполадок](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [Журнал изменений](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [Разработка и тестирование](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## Разработка

Vue 2 + Vuetify с локально включёнными ресурсами. Требуются Node 22+, pnpm и
Python 3.

```sh
pnpm install                 # установка зависимостей
py -3 start-preview.py      # предпросмотр интерфейса на http://localhost:8080/preview/index.html
pnpm run test:unit           # модульные тесты среды выполнения
pnpm run test:browser        # проверки отрисованного интерфейса
pnpm run check:repo          # модульные тесты, типы, совместимость с MV и документация
pnpm run build:cheat         # пересборка поставляемых пакетов
```

Запустите `pnpm run test:browser:install` один раз перед проверками в браузере.

Чтобы подключить текущий исходный код напрямую к игре вместо установленной
версии:

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # тестовая игра MV из папки tests/MV
py -3 deploy\dev.py --mz     # тестовая игра MZ из папки tests/MZ
py -3 deploy\dev.py --mv -ru # запускает тестовую игру с русским интерфейсом
```

Dev-sync в настоящую игру MV/MZ и процесс выпуска описаны в
[руководстве по разработке и тестированию](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development).

## Благодарности

- **Оригинальный плагин**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Идея перевода**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Панель событий карты**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Поддерживает и развивает**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

Распространяется по [лицензии MIT](LICENSE).

## Проблемы и предложения

- **Нашли ошибку?** Откройте
  [отчёт об ошибке](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml)
  с указанием игры, движка, списка плагинов и журналов.
- **Есть идея?** Откройте
  [запрос функции](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml),
  описав проблему и желаемое поведение.
