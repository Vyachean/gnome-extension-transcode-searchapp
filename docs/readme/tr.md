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

Komutları masaüstü kullanıcısı olarak sudo olmadan çalıştırın. Kuruluysa özgün Transcode App Search ve GNOME Fuzzy App Search'ü devre dışı bırakıp oturumu yeniden açın: aynı aramayı değiştirirler.

[Extstream](https://github.com/Vyachean/extstream) 1.1.0 veya daha yeni sürümünü kurun (zaten kuruluysa bu adımı atlayın). Homebrew ile:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Homebrew yoksa [Extstream kılavuzunu](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md) izleyin. Ardından normal bir GNOME Wayland oturumunda:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Kaynağı inceleyip bildirimleri (`y`, önerilir) veya otomatik teslimi (`a`) seçin. Uzantı zaten kuruluysa yönetim altına alma yönergelerini izleyin. Yeni kurulumdan sonra oturumu kapatıp tekrar açın ve uzantıyı etkinleştirin:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Tercihler

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

İki özellik varsayılan olarak açıktır; değişiklikler hemen uygulanır. Güncelleme denetimi yalnızca istendiğinde GitHub'a başvurur ve hiçbir şey kurmaz.

## Güncelleme ve kaldırma

Extstream güncellemeleri bildirebilir. Elle kontrol veya teslim için uygun komutu seçin:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

GNOME hazırlanan güncellemeyi sonraki Shell başlangıcında uygular. Geri alma için yeni yedek oluşturulmaz. Kaldırma, kurtarma ve eski betikten geçiş: [ayrıntılı kılavuz](../installation.md).

## Daha fazla bilgi

[Kurulum ve kurtarma (English)](../installation.md) · [Geliştirme (English)](../development.md) · [Mimari (English)](../architecture.md) · [Yerelleştirme (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases tek dağıtım kanalıdır. Çatal ve çeviriler yapay zekâ desteğiyle hazırlanmıştır. Çeviriler ana dili konuşan kişilerce bağımsız incelenmemiştir; düzeltmeler memnuniyetle karşılanır.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
