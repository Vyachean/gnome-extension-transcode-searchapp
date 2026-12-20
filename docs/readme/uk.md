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

### Рекомендовано: Extstream

Спочатку встановіть [Extstream](https://github.com/Vyachean/extstream) 1.1.0 або новішої версії. Не використовуйте sudo. Вимкніть оригінальний Transcode App Search і GNOME Fuzzy App Search, якщо встановлені, та повторно увійдіть у сеанс.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Після встановлення повторно увійдіть у сеанс та увімкніть розширення. Extstream не вмикає розширення автоматично. Оновлення та перехід з наявної установки описані в документації Extstream. Не використовуйте обидва засоби оновлення одночасно.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### Альтернатива: автономний скрипт

Виконуйте від свого користувача без sudo. Потрібні Bash, jq, flock, unzip, GNU coreutils, curl, інструменти схем GLib і розширень GNOME. Вимкніть оригінальний Transcode App Search і GNOME Fuzzy App Search, якщо встановлені, та повторно увійдіть: вони змінюють той самий пошук.

1. Завантажте скрипт зі стабільного випуску:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Перегляньте скрипт перед встановленням: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Вийдіть із сеансу, увійдіть знову й увімкніть розширення:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Налаштування

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Обидві функції ввімкнено за замовчуванням; зміни діють одразу. Перевірка оновлень звертається до GitHub лише за запитом і нічого не встановлює.

## Оновлення та видалення автономним скриптом

Переходячи з v0.1.0, спочатку завантажте новий скрипт командою вище. Виконайте лише потрібну дію.

- Перевірити: `bash "$HOME/transcode-appsearch-update.sh" check`
- Оновити: `bash "$HOME/transcode-appsearch-update.sh" update`
- Відкотити: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- Видалити: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Після оновлення або відкоту повторно увійдіть до сеансу. Зберігаються стан увімкнення й одна попередня копія. За замовчуванням вибираються стабільні випуски. SHA-256 перевіряє цілісність, а не незалежну автентичність.

## Докладніше

[Встановлення й відновлення (English)](../installation.md) · [Розробка (English)](../development.md) · [Архітектура (English)](../architecture.md) · [Локалізація (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases — єдиний канал розповсюдження. Форк і переклади створено за допомогою ШІ. Незалежної перевірки перекладів носіями мови не було; виправлення вітаються.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
