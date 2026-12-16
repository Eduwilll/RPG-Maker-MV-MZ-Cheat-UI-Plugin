# RPG Maker MV/MZ チート UI + 翻訳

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

[English](README.md) · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Русский](README_ru.md) · [Polski](README_pl.md) · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · **日本語** · [한국어](README_ko-kr.md)

RPG Maker MV/MZ 向けのコンパクトでローカル優先のチートオーバーレイです。リアルタイムの
データベース編集、インタラクティブマップ、検索可能な会話ログ、任意のリアルタイム翻訳を
提供します。

標準の MV/MZ ゲームに加え、[FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ) で起動する
MZ ゲームでも動作します。オーバーレイはゲーム自身の NW.js プロセス内で動作するため、
外部トレーナー、メモリスキャナー、アカウントは不要です。

**[ドキュメント](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[インストール](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[機能](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[互換性](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[変更履歴](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## ローカル優先で安全

- **お使いの PC 上で動作。** UI はゲームプロセスの一部です。プロジェクトサーバーへ
  何も送信せず、テレメトリーもありません。
- **インターネットなしで動作。** **オフライン**版には未バンドルの完全なプラグイン
  （ソースモジュール、テーマ、アイコン、フォント）が含まれるため、ローカルファイル
  だけで動作します。ネットワークを切断してもチートは開けます。
- **より小さなオンラインパッケージ。** **オンライン（キャッシュ）**版はコンパクトな
  バンドルを同梱します。固定バージョンの依存関係を一度取得し、SHA-256 で検証してから
  オフラインで動作します。
- **翻訳は任意。** テキストは選択したエンドポイントにのみ送信されます。ローカルの
  LibreTranslate、Ollama、ezTrans なら PC 内に留まります。公開またはクラウドの
  エンジンには、翻訳するテキストだけが送信されます。
- **元に戻せるインストール。** インストーラーは元のゲームファイルをバックアップし、
  復元とアンインストールに対応します。データベース編集で `data/*.json` を書き換える
  ことはありません。
- **自動リクエストは 1 回だけ。** プラグインは起動時に GitHub で新しいリリースを確認
  します。オフラインの場合は何も表示せず失敗します。

[ローカル・オフライン・プライバシーガイドを読む →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![チート UI の一般パネル](docs/public/images/overlay-general.png)

## クイックスタート

1. [リリースページ](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases)
   から `RPGMakerCheatInstaller-v*-windows.zip` をダウンロードします。
2. インストーラーを実行し、ゲームフォルダーを選択して、**オフライン**（推奨）または
   **オンライン（キャッシュ）**を選び、**インストール**をクリックします。
3. ゲームを起動して **`Ctrl + C`** を押します。

インストーラーは MV と MZ を検出し、元のファイルをバックアップして FOSSIL ゲームにも
対応します。手動の手順は
[インストールガイド](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
にあります。

[インストーラーガイド](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[手動 MV](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[手動 MZ](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[トラブルシューティング](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## 概要

- ゴールド、能力値、アイテム、アクター、敵、トループ、スキル、クラス、スイッチ、
  変数のリアルタイム編集。
- 表面をめくれるトレーディングカード風ツールチップと詳細な裏面、アイテム・武器・
  防具のネイティブ種類フィルター。
- アクターと敵のプロフィールシート（グラフィック、アイコン、能力値、特徴、ステート）。
- インタラクティブマップ、ミニマップ、テレポート、保存した場所。
- 話者ポートレート、検索、エクスポートを備えたメッセージログ。
- ピクチャ、画面効果、オーディオチャンネル、ゲームタイマー用のユーティリティ。
- 英語、ブラジルポルトガル語、スペイン語、フランス語、ドイツ語、ロシア語、
  ポーランド語、トルコ語、簡体字中国語、日本語、韓国語の UI（外観で切り替え可能）。
- 任意の LibreTranslate、Ollama、ezTrans 翻訳とローカル翻訳バンク。

[機能リファレンス全体 →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## UI サンプル

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="トループのグラフィックと戦闘行動">
      <br><sub>トループのグラフィックと戦闘行動</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="ライブタイル付きインタラクティブマップ">
      <br><sub>ライブタイル付きインタラクティブマップ</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="検索可能な会話履歴">
      <br><sub>検索可能な会話履歴</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="アクターとパーティの編集">
      <br><sub>アクターとパーティの編集</sub>
    </td>
  </tr>
</table>

## ドキュメント

- [はじめに](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [ローカル・オフライン・プライバシー](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [機能リファレンス](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [ショートカット](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [翻訳](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [プラグイン互換性](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [トラブルシューティング](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [変更履歴](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [開発とテスト](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## 開発

Vue 2 + Vuetify を使用し、アセットはすべてローカルにバンドルされています。Node 22+、
pnpm、Python 3 が必要です。

```sh
pnpm install                 # 依存関係をインストール
py -3 start-preview.py      # http://localhost:8080/preview/index.html で UI をプレビュー
pnpm run test:unit           # ランタイムのユニットテスト
pnpm run test:browser        # レンダリングされた UI のチェック
pnpm run check:repo          # ユニット、型、MV 互換性、ドキュメント
pnpm run build:cheat         # 配布用バンドルを再ビルド
```

ブラウザチェックの前に、一度だけ `pnpm run test:browser:install` を実行してください。

インストール済みリリースを使わず、現在のソースをゲームへ直接リンクする場合:

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # tests/MV フォルダーの MV テストゲーム
py -3 deploy\dev.py --mz     # tests/MZ フォルダーの MZ テストゲーム
```

実際の MV/MZ ゲームへの同期とリリース手順は
[開発とテストガイド](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)
にあります。

## クレジット

- **オリジナルプラグイン**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **翻訳のアイデア**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **マップイベントパネル**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **保守と拡張**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

[MIT ライセンス](LICENSE) の下で公開されています。

## 問題と機能リクエスト

- **バグを見つけた場合:** ゲーム、エンジン、プラグイン一覧、ログを添えて
  [バグレポート](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml)
  を開いてください。
- **アイデアがある場合:** 問題と期待する動作を書いて
  [機能リクエスト](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml)
  を開いてください。
