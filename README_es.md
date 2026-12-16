# RPG Maker MV/MZ Cheat UI + Traducción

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

[English](README.md) · [Português (Brasil)](README_pt-br.md) · **Español** · [Français](README_fr.md) · [Deutsch](README_de.md) · [Русский](README_ru.md) · [Polski](README_pl.md) · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

Un overlay de trucos compacto y local-first para RPG Maker MV y MZ, con editores
de base de datos en vivo, mapa interactivo, registro de diálogos con búsqueda y
traducción en tiempo real opcional.

Funciona con juegos MV/MZ estándar y con juegos MZ que arrancan mediante
[FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ). El overlay se ejecuta dentro
del propio proceso NW.js del juego: sin entrenador externo, escáner de memoria
ni cuenta.

**[Documentación](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[Instalación](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[Funciones](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[Compatibilidad](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[Registro de cambios](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## Local-first y seguro

- **Se ejecuta en tu PC.** La interfaz forma parte del proceso del juego. No se
  envía nada a un servidor del proyecto y no hay telemetría.
- **Funciona sin internet.** La edición **Sin conexión** incluye el plugin
  completo sin empaquetar — módulos fuente, temas, iconos y fuentes —, así que
  funciona solo con archivos locales. Desconecta la red y el overlay sigue
  abriéndose.
- **Paquete en línea más pequeño.** **En línea (en caché)** incluye un paquete
  compacto. Descarga las dependencias fijadas una vez, las verifica con SHA-256
  y después funciona sin conexión.
- **La traducción es opcional.** El texto solo va al endpoint que elijas.
  LibreTranslate local, Ollama y ezTrans lo mantienen en tu equipo; los motores
  públicos o en la nube solo reciben el texto que traduces.
- **Instalación reversible.** El instalador hace copia de seguridad de los
  archivos originales del juego y permite restaurar y desinstalar. Las ediciones
  de la base de datos nunca reescriben `data/*.json`.
- **Una solicitud automática.** El plugin busca una versión más reciente en
  GitHub al iniciar. Si no hay conexión, falla en silencio.

[Leer la guía local, sin conexión y de privacidad →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![Panel General de Cheat UI](docs/public/images/overlay-general.png)

## Inicio rápido

1. Descarga `RPGMakerCheatInstaller-v*-windows.zip` desde la
   [página de versiones](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases).
2. Ejecuta el instalador, selecciona la carpeta del juego, elige **Sin conexión**
   (recomendado) o **En línea (en caché)** y haz clic en **Instalar**.
3. Inicia el juego y pulsa **`Ctrl + C`**.

El instalador detecta MV o MZ, hace copia de seguridad de los archivos originales
y admite juegos FOSSIL. Los pasos manuales están en las
[guías de instalación](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started).

[Guía del instalador](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[Instalación manual MV](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[Instalación manual MZ](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[Solución de problemas](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## De un vistazo

- Editores en vivo de oro, estadísticas, objetos, actores, enemigos, tropas,
  habilidades, clases, interruptores y variables.
- Descripciones emergentes estilo tarjeta coleccionable, con anverso que se
  voltea y reverso detallado, además de filtros nativos por tipo para objetos,
  armas y armaduras.
- Fichas de perfil de actores y enemigos con ilustraciones, iconos,
  estadísticas, rasgos y estados.
- Mapa interactivo, minimapa, teletransporte y ubicaciones guardadas.
- Registro de mensajes con retratos de los hablantes, búsqueda y exportación.
- Utilidades para imágenes, efectos de pantalla, canales de audio y el
  temporizador del juego.
- Interfaz en inglés, portugués de Brasil, español, francés, alemán, ruso,
  polaco, turco, chino simplificado, japonés y coreano, que se puede cambiar en
  Apariencia.
- Traducción opcional con LibreTranslate, Ollama o ezTrans y un banco local.

[Referencia completa de funciones →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## Muestras de la interfaz

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="Ilustraciones de tropas y acciones de combate">
      <br><sub>Ilustraciones de tropas y acciones de combate</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="Mapa interactivo con tiles en tiempo real">
      <br><sub>Mapa interactivo con tiles en tiempo real</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="Historial de diálogos con búsqueda">
      <br><sub>Historial de diálogos con búsqueda</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="Edición de actores y del grupo">
      <br><sub>Edición de actores y del grupo</sub>
    </td>
  </tr>
</table>

## Documentación

- [Primeros pasos](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [Local, sin conexión y privado](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [Referencia de funciones](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [Atajos](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [Traducción](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [Compatibilidad de plugins](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [Solución de problemas](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [Registro de cambios](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [Desarrollo y pruebas](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## Desarrollo

Vue 2 + Vuetify con recursos empaquetados localmente. Requiere Node 22+, pnpm y
Python 3.

```sh
pnpm install                 # instala las dependencias
py -3 start-preview.py      # vista previa de la interfaz en http://localhost:8080/preview/index.html
pnpm run test:unit           # pruebas unitarias del runtime
pnpm run test:browser        # comprobaciones de la interfaz renderizada
pnpm run check:repo          # pruebas unitarias, tipos, compatibilidad MV y docs
pnpm run build:cheat         # recompila los paquetes distribuidos
```

Ejecuta `pnpm run test:browser:install` una vez antes de las comprobaciones en el
navegador.

Para enlazar el código fuente actual directamente a un juego en lugar de usar
una versión instalada:

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # juego MV de prueba incluido en la carpeta tests/MV
py -3 deploy\dev.py --mz     # juego MZ de prueba incluido en la carpeta tests/MZ
py -3 deploy\dev.py --mv -es # inicia el juego de prueba con la interfaz en español
```

El dev-sync a un juego MV/MZ real y el flujo de publicación están en la
[guía de Desarrollo y pruebas](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development).

## Créditos

- **Plugin original**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Idea de traducción**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Panel de eventos del mapa**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Mantenido y ampliado por**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

Distribuido bajo la [Licencia MIT](LICENSE).

## Problemas y sugerencias

- **¿Un error?** Abre un
  [informe de error](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml)
  con el juego, el motor, la lista de plugins y los registros.
- **¿Una idea?** Abre una
  [solicitud de función](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml)
  describiendo el problema y lo que debería hacer.
