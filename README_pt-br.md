# RPG Maker MV/MZ Cheat UI + Tradução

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

[English](README.md) · **Português (Brasil)** · [Español](README_es.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Русский](README_ru.md) · [Polski](README_pl.md) · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

Um overlay de cheat compacto e local-first para RPG Maker MV e MZ, com editores
de banco de dados ao vivo, mapa interativo, histórico de diálogos pesquisável e
tradução em tempo real opcional.

Funciona com jogos MV/MZ padrão e com jogos MZ que iniciam via
[FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ). O overlay roda dentro do
próprio processo NW.js do jogo — sem trainer externo, scanner de memória ou
conta.

**[Documentação](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[Instalação](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[Recursos](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[Compatibilidade](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[Registro de alterações](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## Local-first e seguro

- **Roda no seu PC.** A interface faz parte do processo do jogo. Nada é enviado
  a um servidor do projeto, e não há telemetria.
- **Funciona sem internet.** A edição **Offline** inclui o plugin completo sem
  bundle — módulos-fonte, temas, ícones e fontes —, então roda apenas de
  arquivos locais. Desconecte a rede e o cheat ainda abre.
- **Pacote online menor.** **Online (em cache)** traz um bundle compacto. Ele
  baixa as dependências fixadas uma vez, verifica com SHA-256 e depois funciona
  offline.
- **A tradução é opcional.** O texto vai apenas para o endpoint que você
  escolher. LibreTranslate local, Ollama e ezTrans mantêm tudo na sua máquina;
  motores públicos ou em nuvem recebem apenas o texto que você traduzir.
- **Instalação reversível.** O instalador faz backup dos arquivos originais do
  jogo e permite restaurar e desinstalar. Edições de banco de dados nunca
  reescrevem `data/*.json`.
- **Uma requisição automática.** O plugin verifica no GitHub se há uma versão
  mais recente ao iniciar. Falha em silêncio quando está offline.

[Leia o guia local, offline e de privacidade →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![Painel Geral do Cheat UI](docs/public/images/overlay-general.png)

## Início rápido

1. Baixe `RPGMakerCheatInstaller-v*-windows.zip` na
   [página de versões](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases).
2. Execute o instalador, selecione a pasta do jogo, escolha **Offline**
   (recomendado) ou **Online (em cache)** e clique em **Instalar**.
3. Inicie o jogo e pressione **`Ctrl + C`**.

O instalador detecta MV ou MZ, faz backup dos arquivos originais e dá suporte a
jogos FOSSIL. As etapas manuais estão nos
[guias de instalação](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started).

[Guia do instalador](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[Instalação manual MV](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[Instalação manual MZ](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[Solução de problemas](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## Em resumo

- Editores ao vivo de ouro, atributos, itens, atores, inimigos, tropas,
  habilidades, classes, interruptores e variáveis.
- Dicas no estilo carta colecionável, com frente que vira e verso detalhado,
  além de filtros nativos por tipo para itens, armas e armaduras.
- Fichas de perfil de atores e inimigos com artes, ícones, atributos, traços e
  estados.
- Mapa interativo, minimapa, teleporte e locais salvos.
- Histórico de mensagens com retratos dos falantes, busca e exportação.
- Utilitários para imagens, efeitos de tela, canais de áudio e o cronômetro do
  jogo.
- Interface em inglês, português do Brasil, espanhol, francês, alemão, russo,
  polonês, turco, chinês simplificado, japonês e coreano, alternável em
  Aparência.
- Tradução opcional com LibreTranslate, Ollama ou ezTrans e um banco local.

[Referência completa de recursos →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## Amostras da interface

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="Arte das tropas e ações de batalha">
      <br><sub>Arte das tropas e ações de batalha</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="Mapa interativo com tiles em tempo real">
      <br><sub>Mapa interativo com tiles em tempo real</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="Histórico de diálogos pesquisável">
      <br><sub>Histórico de diálogos pesquisável</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="Edição de atores e do grupo">
      <br><sub>Edição de atores e do grupo</sub>
    </td>
  </tr>
</table>

## Documentação

- [Primeiros passos](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [Local, offline e privado](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [Referência de recursos](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [Atalhos](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [Tradução](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [Compatibilidade de plugins](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [Solução de problemas](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [Registro de alterações](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [Desenvolvimento e testes](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## Desenvolvimento

Vue 2 + Vuetify com recursos empacotados localmente. Requer Node 22+, pnpm e
Python 3.

```sh
pnpm install                 # instala as dependências
py -3 start-preview.py      # prévia da interface em http://localhost:8080/preview/index.html
pnpm run test:unit           # testes unitários do runtime
pnpm run test:browser        # verificações da interface renderizada
pnpm run check:repo          # testes unitários, tipos, compatibilidade MV e docs
pnpm run build:cheat         # recompila os bundles distribuídos
```

Execute `pnpm run test:browser:install` uma vez antes das verificações no
navegador.

Para vincular o código-fonte atual diretamente a um jogo em vez de usar uma
versão instalada:

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # jogo MV de teste incluído na pasta tests/MV
py -3 deploy\dev.py --mz     # jogo MZ de teste incluído na pasta tests/MZ
py -3 deploy\dev.py --mv -pt # inicia o jogo de teste com a interface em português
```

O dev-sync para um jogo MV/MZ real e o fluxo de lançamento estão no
[guia de Desenvolvimento e testes](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development).

## Créditos

- **Plugin original**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Ideia de tradução**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Painel de eventos do mapa**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Mantido e expandido por**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

Distribuído sob a [Licença MIT](LICENSE).

## Problemas e sugestões

- **Encontrou um bug?** Abra um
  [relatório de bug](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml)
  com o jogo, o motor, a lista de plugins e os logs.
- **Tem uma ideia?** Abra uma
  [solicitação de recurso](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml)
  descrevendo o problema e o que deveria acontecer.
