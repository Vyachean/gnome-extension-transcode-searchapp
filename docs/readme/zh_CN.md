# Layout-aware App Search

[English / All languages](../../README.md) · 简体中文

无需切换键盘布局，即可在 GNOME 概览中搜索应用，也能处理轻微输入错误。

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## 功能

例如，若应用名称为「计算器」，输入 `计算气`（一个同音错字）也可能找到它。拼音输入法的组字过程不属于键盘布局转换。GNOME 原生搜索结果优先。布局转换和错字纠正可独立关闭。设置界面跟随系统语言。运行时无需第三方 JavaScript 库或后台服务。

## 兼容性

仅支持 GNOME Shell 51；v0.2.1 已在 Bluefin 上测试。最多尝试三种标准 XKB 布局与美式英语布局转换，每个单词最多纠正一处错误；不支持音译、自定义布局或输入法组合输入。

## 安装

以桌面用户身份运行，无需 sudo。需要 Bash、jq、flock、unzip、GNU coreutils、curl、GLib 架构工具和 GNOME 扩展工具。如果安装了原版 Transcode App Search 或 GNOME Fuzzy App Search，请禁用并重新登录：它们修改同一个搜索机制。

1. 从稳定版下载安装脚本：

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. 安装前检查下载的脚本： ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. 注销并重新登录，然后启用扩展：

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## 设置

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

两项功能默认开启，修改立即生效。仅在主动检查更新时访问 GitHub，不会安装任何内容。

## 更新与卸载

从 v0.1.0 升级时，请先通过上方命令下载新脚本。只执行所需操作。

- 检查: `bash "$HOME/transcode-appsearch-update.sh" check`
- 更新: `bash "$HOME/transcode-appsearch-update.sh" update`
- 回退: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- 卸载: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

更新或回退后请重新登录。保留启用状态及一份旧版本。默认选择稳定版本。SHA-256 验证完整性，而非独立验证真实性。

## 更多信息

[安装与恢复 (English)](../installation.md) · [开发 (English)](../development.md) · [架构 (English)](../architecture.md) · [本地化 (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases 是唯一发布渠道。本分支和翻译借助 AI 完成。翻译尚未经过母语人士的独立审核，欢迎纠正。

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
