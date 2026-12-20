# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · Русский

Поиск приложений в обзоре GNOME без переключения раскладки, даже с небольшими опечатками.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## Возможности

Если выбрана русская раскладка ЙЦУКЕН, наберите `ашкуащч` — поиск может найти Firefox. Опечатка `парамтеры` может найти «Параметры», если приложение имеет такое название. Штатные результаты GNOME имеют приоритет. Преобразование раскладки и исправление опечаток отключаются независимо. Настройки следуют языку системы. Нет сторонних JS-библиотек во время работы и фоновых служб.

## Совместимость

Только GNOME Shell 51; v0.2.1 проверен на Bluefin. До трёх вариантов преобразования стандартных раскладок XKB и US English, одна правка на слово; не транслитерация, не пользовательские раскладки и не композиция метода ввода.

## Установка

### Рекомендуемый способ: Extstream

Сначала установите [Extstream](https://github.com/Vyachean/extstream) 1.1.0 или новее. Выполняйте команды без sudo. Отключите оригинальный Transcode App Search и GNOME Fuzzy App Search, если они установлены, и перезайдите в сеанс.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

После установки перезайдите в сеанс и включите расширение. Extstream не включает расширения автоматически. Обновление и переход с существующей установки описаны в [документации Extstream](https://github.com/Vyachean/extstream). Не используйте оба средства обновления одновременно.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### Альтернатива: автономный скрипт

Запускайте от своего пользователя без sudo. Нужны Bash, jq, flock, unzip, GNU coreutils, curl, инструменты схем GLib и расширений GNOME. Отключите оригинальный Transcode App Search и GNOME Fuzzy App Search, если они установлены, и перезайдите в сеанс: они изменяют тот же поиск.

1. Скачайте скрипт из стабильного релиза:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Проверьте скачанный скрипт перед установкой: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Выйдите и снова войдите в сеанс, затем включите расширение:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Настройки

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Обе функции включены по умолчанию, изменения применяются сразу. Проверка обновлений обращается к GitHub только по запросу и ничего не устанавливает.

## Обновление и удаление автономным скриптом

При переходе с v0.1.0 сначала скачайте новый скрипт командой выше. Выберите только нужную операцию.

- Проверить: `bash "$HOME/transcode-appsearch-update.sh" check`
- Обновить: `bash "$HOME/transcode-appsearch-update.sh" update`
- Откатить: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- Удалить: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

После обновления или отката перезайдите в сеанс. Сохраняются состояние включения и одна предыдущая копия. По умолчанию выбираются стабильные релизы. SHA-256 проверяет целостность, а не независимую подлинность.

## Подробнее

[Установка и восстановление (English)](../installation.md) · [Разработка (English)](../development.md) · [Архитектура (English)](../architecture.md) · [Локализация (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases — единственный канал распространения. Форк и переводы созданы с помощью ИИ. Переводы не прошли независимую проверку носителями языка; исправления приветствуются.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
