# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · ქართული

მოძებნეთ პროგრამები GNOME-ის მიმოხილვაში კლავიატურის განლაგების შეუცვლელად, მცირე შეცდომების შემთხვევაშიც.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## შესაძლებლობები

სტანდარტული ქართული განლაგებით `ფირეფოხ`-ის აკრეფისას ძიებამ შეიძლება Firefox იპოვოს. GNOME-ის ჩვეულებრივ შედეგებს უპირატესობა აქვს. განლაგების გარდაქმნა და შეცდომების გასწორება ცალ-ცალკე ითიშება. პარამეტრები სისტემის ენას იყენებს. არ არის მესამე მხარის JavaScript ბიბლიოთეკები მუშაობისას ან ფონური სერვისები.

## თავსებადობა

მხოლოდ GNOME Shell 51; v0.2.1 შემოწმებულია Bluefin-ზე. სტანდარტული XKB და US English განლაგებების მაქსიმუმ სამი გარდაქმნა, თითო სიტყვაზე ერთი შესწორება; არა ტრანსლიტერაცია, მორგებული განლაგებები ან შეყვანის მეთოდის კომპოზიცია.

## დაყენება

### რეკომენდებული: Extstream

ჯერ დააყენეთ [Extstream](https://github.com/Vyachean/extstream) 1.1.0 ან უფრო ახალი ვერსია. არ გამოიყენოთ sudo. გამორთეთ ორიგინალი Transcode App Search და GNOME Fuzzy App Search, თუ დაყენებულია, შემდეგ ხელახლა შედით სესიაში.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

დაყენების შემდეგ ხელახლა შედით სესიაში და ჩართეთ გაფართოება. Extstream ავტომატურად არ რთავს გაფართოებებს. განახლებისა და არსებული ინსტალაციის გადატანისთვის იხილეთ Extstream-ის დოკუმენტაცია. არ გამოიყენოთ ორივე განახლების საშუალება ერთდროულად.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### ალტერნატივა: დამოუკიდებელი სკრიპტი

გაუშვით საკუთარი მომხმარებლით, sudo-ს გარეშე. საჭიროა Bash, jq, flock, unzip, GNU coreutils, curl, GLib-ის სქემებისა და GNOME-ის გაფართოებების ხელსაწყოები. თუ დაყენებულია ორიგინალი Transcode App Search ან GNOME Fuzzy App Search, გამორთეთ და ხელახლა შედით სესიაში: ისინი იმავე ძიებას ცვლიან.

1. ჩამოტვირთეთ სკრიპტი სტაბილური გამოშვებიდან:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. დაყენებამდე შეამოწმეთ სკრიპტი: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. გამოდით სესიიდან, ხელახლა შედით და ჩართეთ გაფართოება:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## პარამეტრები

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

ორივე ფუნქცია ნაგულისხმევად ჩართულია; ცვლილებები დაუყოვნებლივ მოქმედებს. განახლების შემოწმება მხოლოდ მოთხოვნისას უკავშირდება GitHub-ს და არაფერს აყენებს.

## განახლება და წაშლა დამოუკიდებელი სკრიპტით

v0.1.0-დან გადასვლისას ჯერ ჩამოტვირთეთ ახალი სკრიპტი ზემოთ მოცემული ბრძანებით. შეასრულეთ მხოლოდ საჭირო მოქმედება.

- შემოწმება: `bash "$HOME/transcode-appsearch-update.sh" check`
- განახლება: `bash "$HOME/transcode-appsearch-update.sh" update`
- წინა ვერსიაზე დაბრუნება: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- წაშლა: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

განახლების ან წინა ვერსიაზე დაბრუნების შემდეგ ხელახლა შედით სესიაში. ინახება ჩართვის მდგომარეობა და ერთი წინა ასლი. ნაგულისხმევად აირჩევა სტაბილური გამოშვებები. SHA-256 ამოწმებს მთლიანობას და არა დამოუკიდებელ ავთენტურობას.

## დამატებითი ინფორმაცია

[დაყენება და აღდგენა (English)](../installation.md) · [შემუშავება (English)](../development.md) · [არქიტექტურა (English)](../architecture.md) · [ლოკალიზაცია (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases გავრცელების ერთადერთი არხია. ფორკი და თარგმანები AI-ის დახმარებით შეიქმნა. თარგმანები დამოუკიდებლად არ შეუმოწმებიათ მშობლიური ენის მცოდნეებს; შესწორებები მისასალმებელია.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
