# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · Українська

Пошук програм в огляді GNOME без перемикання розкладки, навіть із невеликими помилками.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## Можливості

На стандартній українській розкладці `тфгешдгі` може знайти Nautilus (Files). Звичайні результати GNOME мають пріоритет. Перетворення розкладки й виправлення помилок можна вимикати незалежно. Налаштування використовують мову системи. Немає сторонніх бібліотек JavaScript під час роботи чи фонових служб.

## Сумісність

Лише GNOME Shell 51; v0.2.1 перевірено на Bluefin. До трьох перетворень стандартних розкладок XKB та US English, одна зміна на слово; без транслітерації, власних розкладок і композиції методу введення.

## Встановлення

Виконуйте команди від свого користувача без sudo. Вимкніть оригінальний Transcode App Search і GNOME Fuzzy App Search, якщо вони встановлені, та увійдіть у сеанс знову: вони змінюють той самий пошук.

Встановіть [Extstream](https://github.com/Vyachean/extstream) версії 1.1.0 або новішої (пропустіть цей крок, якщо вже встановлено). З Homebrew:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Без Homebrew дотримуйтеся [інструкції Extstream](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md). Потім у звичайному сеансі GNOME Wayland:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Перевірте джерело й виберіть сповіщення (`y`, рекомендовано) або автоматичне доставлення (`a`). Якщо розширення вже встановлене, дотримуйтеся запропонованої процедури прийняття під керування. Після нового встановлення вийдіть і знову увійдіть у сеанс, тоді увімкніть розширення:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Налаштування

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Обидві функції ввімкнено за замовчуванням; зміни діють одразу. Перевірка оновлень звертається до GitHub лише за запитом і нічого не встановлює.

## Оновлення та видалення

Extstream може сповіщати про оновлення. Для ручної перевірки та доставлення виберіть потрібну команду:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

GNOME застосовує підготовлене оновлення під час наступного запуску Shell. Нова резервна копія для відкату не створюється. Видалення, відновлення та перехід зі старого скрипту: [докладна інструкція](../installation.md).

## Докладніше

[Встановлення й відновлення (English)](../installation.md) · [Розробка (English)](../development.md) · [Архітектура (English)](../architecture.md) · [Локалізація (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases — єдиний канал розповсюдження. Форк і переклади створено за допомогою ШІ. Незалежної перевірки перекладів носіями мови не було; виправлення вітаються.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
