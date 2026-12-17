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

გაუშვით ბრძანებები საკუთარი მომხმარებლით, sudo-ს გარეშე. თუ დაყენებულია ორიგინალი Transcode App Search ან GNOME Fuzzy App Search, გამორთეთ და ხელახლა შედით სესიაში: ისინი იმავე ძიებას ცვლიან.

დააყენეთ [Extstream](https://github.com/Vyachean/extstream) 1.1.0 ან უფრო ახალი ვერსია (თუ უკვე დაყენებულია, გამოტოვეთ ეს ნაბიჯი). Homebrew-ით:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Homebrew-ის გარეშე მიჰყევით [Extstream-ის ინსტრუქციას](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md). შემდეგ ჩვეულებრივ GNOME Wayland სესიაში:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

შეამოწმეთ წყარო და აირჩიეთ შეტყობინებები (`y`, რეკომენდებულია) ან ავტომატური მიწოდება (`a`). თუ გაფართოება უკვე დაყენებულია, მიჰყევით მისი მართვაში მიღების ინსტრუქციას. ახალი დაყენების შემდეგ გამოდით და ხელახლა შედით სესიაში, შემდეგ ჩართეთ გაფართოება:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## პარამეტრები

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

ორივე ფუნქცია ნაგულისხმევად ჩართულია; ცვლილებები დაუყოვნებლივ მოქმედებს. განახლების შემოწმება მხოლოდ მოთხოვნისას უკავშირდება GitHub-ს და არაფერს აყენებს.

## განახლება და წაშლა

Extstream-ს შეუძლია განახლებების შეტყობინებების ჩვენება. ხელით შემოწმებისა და მიწოდებისთვის აირჩიეთ შესაბამისი ბრძანება:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

GNOME განახლებას Shell-ის შემდეგი გაშვებისას გამოიყენებს. დაბრუნებისთვის ახალი სარეზერვო ასლი არ იქმნება. წაშლა, აღდგენა და ძველი სკრიპტიდან გადასვლა: [დეტალური ინსტრუქცია](../installation.md).

## დამატებითი ინფორმაცია

[დაყენება და აღდგენა (English)](../installation.md) · [შემუშავება (English)](../development.md) · [არქიტექტურა (English)](../architecture.md) · [ლოკალიზაცია (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases გავრცელების ერთადერთი არხია. ფორკი და თარგმანები AI-ის დახმარებით შეიქმნა. თარგმანები დამოუკიდებლად არ შეუმოწმებიათ მშობლიური ენის მცოდნეებს; შესწორებები მისასალმებელია.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
