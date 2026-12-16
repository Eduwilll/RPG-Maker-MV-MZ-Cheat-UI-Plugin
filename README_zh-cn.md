# RPG Maker MV/MZ 修改器界面 + 翻译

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

[English](README.md) · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Русский](README_ru.md) · [Polski](README_pl.md) · [Türkçe](README_tr.md) · **简体中文** · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

一款紧凑的本地优先 RPG Maker MV 与 MZ 修改器覆盖层，提供实时数据库编辑、
交互式地图、可搜索的对话记录以及可选的实时翻译。

它适用于标准 MV/MZ 游戏，也适用于通过
[FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ) 启动的 MZ 游戏。覆盖层运行在
游戏自身的 NW.js 进程中——无需外部修改器、内存扫描器或账号。

**[文档](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[安装](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[功能](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[兼容性](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[更新日志](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## 本地优先且安全

- **在你的电脑上运行。** 界面是游戏进程的一部分。不会向项目服务器发送任何内容，
  也没有遥测。
- **无需联网即可使用。** **离线**版附带完整的未打包插件——源模块、主题、图标和
  字体——因此只从本地文件运行。断开网络后修改器仍可打开。
- **更小的在线包。** **在线（缓存）**版附带紧凑的打包文件。它会一次性获取固定
  版本的依赖项，使用 SHA-256 校验，然后离线运行。
- **翻译功能可选。** 文本只会发送到你选择的端点。本地 LibreTranslate、Ollama
  和 ezTrans 会将文本保留在你的电脑上；公共或云端引擎只会收到你选择翻译的文本。
- **可逆安装。** 安装程序会备份原始游戏文件，并支持恢复和卸载。数据库编辑永远
  不会重写 `data/*.json`。
- **一次自动请求。** 插件在启动时向 GitHub 检查是否有新版本。离线时会静默失败。

[阅读本地、离线与隐私指南 →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![修改器通用面板](docs/public/images/overlay-general.png)

## 快速开始

1. 从[发布页面](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases)
   下载 `RPGMakerCheatInstaller-v*-windows.zip`。
2. 运行安装程序，选择游戏文件夹，选择**离线**（推荐）或**在线（缓存）**，然后
   点击**安装**。
3. 启动游戏并按 **`Ctrl + C`**。

安装程序会检测 MV 或 MZ，备份原始文件，并处理 FOSSIL 游戏。手动步骤见
[安装指南](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)。

[安装程序指南](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[手动 MV](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[手动 MZ](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[故障排除](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## 一览

- 金钱、属性、物品、角色、敌人、敌群、技能、职业、开关和变量的实时编辑器。
- 收藏卡风格的提示框，正面可翻转、背面包含详细信息，并为物品、武器和防具提供
  原生类型筛选。
- 角色与敌人档案页，包含立绘、图标、属性、特性和状态。
- 交互式地图、小地图、传送和已保存位置。
- 带说话者头像、搜索和导出的消息记录。
- 用于图片、画面效果、音频通道和游戏计时器的实用工具。
- 英语、巴西葡萄牙语、西班牙语、法语、德语、俄语、波兰语、土耳其语、简体中文、日语和韩语界面，可在外观中切换。
- 可选的 LibreTranslate、Ollama 或 ezTrans 翻译，并带本地翻译库。

[完整功能参考 →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## 界面示例

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="敌群立绘与战斗行动">
      <br><sub>敌群立绘与战斗行动</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="带实时图块的交互式地图">
      <br><sub>带实时图块的交互式地图</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="可搜索的对话历史">
      <br><sub>可搜索的对话历史</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="角色与队伍编辑">
      <br><sub>角色与队伍编辑</sub>
    </td>
  </tr>
</table>

## 文档

- [快速开始](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [本地、离线与隐私](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [功能参考](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [快捷键](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [翻译](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [插件兼容性](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [故障排除](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [更新日志](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [开发与测试](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## 开发

Vue 2 + Vuetify，资源均在本地打包。需要 Node 22+、pnpm 和 Python 3。

```sh
pnpm install                 # 安装依赖
py -3 start-preview.py      # 在 http://localhost:8080/preview/index.html 预览界面
pnpm run test:unit           # 运行时单元测试
pnpm run test:browser        # 渲染界面检查
pnpm run check:repo          # 单元、类型、MV 兼容性和文档
pnpm run build:cheat         # 重新构建发布用打包文件
```

首次运行浏览器检查前，请先执行一次 `pnpm run test:browser:install`。

将当前源代码直接链接到游戏，而不是使用已安装的发布版：

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # tests/MV 文件夹中的 MV 测试游戏
py -3 deploy\dev.py --mz     # tests/MZ 文件夹中的 MZ 测试游戏
```

同步到真实 MV/MZ 游戏以及发布流程见
[开发与测试指南](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)。

## 致谢

- **原始插件**：[paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **翻译构想**：[sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **地图事件面板**：[Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **维护与扩展**：[Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

基于 [MIT 许可证](LICENSE) 发布。

## 问题与功能请求

- **遇到错误？** 提交[错误报告](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml)，并附上游戏、引擎、插件列表和日志。
- **有想法？** 提交[功能请求](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml)，说明问题以及期望的行为。
