# Layout-aware App Search

[English / All languages](../../README.md) · 日本語

キーボード配列を切り替えずに、GNOME のアクティビティ画面でアプリを検索できます。軽微な入力ミスにも対応します。

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## 機能

たとえば、アプリ名が「ファイル」の場合、入力ミスの `ファイヌ` でも見つかることがあります。日本語 IME の変換処理自体は対象外です。GNOME 標準の検索結果が優先されます。配列変換と入力ミス補正は個別に無効化できます。設定はシステム言語に従います。実行時に外部 JavaScript ライブラリやバックグラウンドサービスは不要です。

## 互換性

GNOME Shell 51 のみ対応。v0.2.1 は Bluefin で確認済みです。標準 XKB 配列と米国英語配列の変換は最大 3 通り、単語ごとに 1 編集まで。翻字、カスタム配列、入力メソッドの文字合成は非対応です。

## インストール

sudo を使わずデスクトップのユーザーとして実行してください。Bash、jq、flock、unzip、GNU coreutils、curl、GLib スキーマツール、GNOME 拡張機能ツールが必要です。元の Transcode App Search や GNOME Fuzzy App Search がある場合は、同じ検索を変更するため無効化して再ログインしてください。

1. 安定版からスクリプトを取得します。

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. インストール前にスクリプトを確認します。 ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. ログアウトして再ログインし、拡張機能を有効化します。

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## 設定

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

両機能は既定で有効です。変更は即時反映されます。更新確認は要求時のみ GitHub に接続し、何もインストールしません。

## 更新と削除

v0.1.0 から更新する場合は先に上記のコマンドで新しいスクリプトを取得してください。必要な操作だけ実行します。

- 確認: `bash "$HOME/transcode-appsearch-update.sh" check`
- 更新: `bash "$HOME/transcode-appsearch-update.sh" update`
- 以前の版に戻す: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- アンインストール: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

更新やロールバック後は再ログインしてください。有効化状態と直前のコピー 1 つを保持します。既定で安定版が選択されます。SHA-256 は完全性の確認であり、独立した真正性の証明ではありません。

## 関連情報

[インストールと復旧 (English)](../installation.md) · [開発 (English)](../development.md) · [アーキテクチャ (English)](../architecture.md) · [翻訳 (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

配布は GitHub Releases のみです。フォークと翻訳には AI の支援を使用しています。母語話者による独立した校閲は未実施です。修正を歓迎します。

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
