# Layout-aware App Search

[English / All languages](../../README.md) · 繁體中文

無須切換鍵盤配置，即可在 GNOME 概覽中搜尋應用程式，也能處理輕微輸入錯誤。

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## 功能

例如，若應用程式名稱為「計算機」，輸入 `計算肌`（一個同音錯字）也可能找到它。注音或其他輸入法的組字過程不屬於鍵盤配置轉換。GNOME 原生搜尋結果優先。配置轉換與錯字修正可獨立停用。設定介面依循系統語言。執行時不需要第三方 JavaScript 程式庫或背景服務。

## 相容性

僅支援 GNOME Shell 51；v0.2.1 已於 Bluefin 測試。最多嘗試三種標準 XKB 配置與美式英語配置轉換，每個單字最多修正一處錯誤；不支援音譯、自訂配置或輸入法組字。

## 安裝

以桌面使用者身分執行，無須 sudo。需要 Bash、jq、flock、unzip、GNU coreutils、curl、GLib 結構描述工具及 GNOME 擴充套件工具。若已安裝原版 Transcode App Search 或 GNOME Fuzzy App Search，請停用並重新登入：它們修改同一個搜尋機制。

1. 從穩定版下載安裝指令稿：

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. 安裝前檢查下載的指令稿： ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. 登出並重新登入，再啟用擴充套件：

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## 設定

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

兩項功能預設啟用，變更立即生效。僅在主動檢查更新時連線至 GitHub，不會安裝任何內容。

## 更新與移除

從 v0.1.0 升級時，請先透過上方指令下載新版指令稿。僅執行所需操作。

- 檢查: `bash "$HOME/transcode-appsearch-update.sh" check`
- 更新: `bash "$HOME/transcode-appsearch-update.sh" update`
- 還原上一版本: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- 解除安裝: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

更新或還原後請重新登入。保留啟用狀態及一份舊版本。預設選取穩定版本。SHA-256 驗證完整性，而非獨立驗證真實性。

## 更多資訊

[安裝與復原 (English)](../installation.md) · [開發 (English)](../development.md) · [架構 (English)](../architecture.md) · [在地化 (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases 是唯一發行管道。本分支與翻譯藉由 AI 協助完成。翻譯尚未經母語人士獨立審閱，歡迎提供修正。

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
