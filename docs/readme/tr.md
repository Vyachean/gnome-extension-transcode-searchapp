# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · Türkçe

Klavye düzenini değiştirmeden, küçük yazım hataları olsa bile GNOME genel görünümünde uygulamaları bulun.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## Özellikler

Türkçe Q klavye düzeninde `fırefox` yazarak Firefox'u bulabilirsiniz. GNOME'un yerleşik arama sonuçları önceliklidir. Düzen dönüşümü ve yazım düzeltmesi ayrı ayrı kapatılabilir. Tercihler sistem dilini kullanır. Çalışma sırasında harici JavaScript kitaplıkları veya arka plan hizmetleri yoktur.

## Uyumluluk

Yalnızca GNOME Shell 51; v0.2.1 Bluefin üzerinde test edildi. Standart XKB ve ABD İngilizcesi düzenleri için en fazla üç dönüşüm, sözcük başına bir düzenleme; harf çevirisi, özel düzenler veya giriş yöntemi bileşimi desteklenmez.

## Kurulum

### Önerilen: Extstream

Önce [Extstream](https://github.com/Vyachean/extstream) 1.1.0 veya daha yeni sürümünü kurun. sudo kullanmayın. Kuruluysa özgün Transcode App Search ve GNOME Fuzzy App Search uzantılarını devre dışı bırakıp yeniden oturum açın.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Kurulumdan sonra yeniden oturum açıp uzantıyı etkinleştirin. Extstream uzantıları otomatik etkinleştirmez. Güncelleme ve mevcut kurulumu devralma için Extstream belgelerine bakın. İki güncelleyiciyi aynı anda kullanmayın.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### Alternatif: bağımsız betik

Masaüstü kullanıcısı olarak sudo olmadan çalıştırın. Bash, jq, flock, unzip, GNU coreutils, curl, GLib şema araçları ve GNOME uzantı araçları gerekir. Özgün Transcode App Search veya GNOME Fuzzy App Search kuruluysa devre dışı bırakıp yeniden oturum açın: aynı aramayı değiştirirler.

1. Kararlı sürümden betiği indirin:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Kurulumdan önce betiği inceleyin: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Oturumu kapatıp yeniden açın ve uzantıyı etkinleştirin:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Tercihler

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

İki özellik varsayılan olarak açıktır; değişiklikler hemen uygulanır. Güncelleme denetimi yalnızca istendiğinde GitHub'a başvurur ve hiçbir şey kurmaz.

## Bağımsız betikle güncelleme ve kaldırma

v0.1.0 sürümünden geçerken önce yukarıdaki komutla yeni betiği indirin. Yalnızca istediğiniz işlemi çalıştırın.

- Denetle: `bash "$HOME/transcode-appsearch-update.sh" check`
- Güncelle: `bash "$HOME/transcode-appsearch-update.sh" update`
- Önceki sürüme dön: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- Kaldır: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Güncelleme veya geri alma sonrasında yeniden oturum açın. Etkinlik durumu ve önceki bir kopya korunur. Varsayılan olarak kararlı sürümler seçilir. SHA-256 bütünlüğü doğrular, bağımsız özgünlüğü değil.

## Daha fazla bilgi

[Kurulum ve kurtarma (English)](../installation.md) · [Geliştirme (English)](../development.md) · [Mimari (English)](../architecture.md) · [Yerelleştirme (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases tek dağıtım kanalıdır. Çatal ve çeviriler yapay zekâ desteğiyle hazırlanmıştır. Çeviriler ana dili konuşan kişilerce bağımsız incelenmemiştir; düzeltmeler memnuniyetle karşılanır.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
