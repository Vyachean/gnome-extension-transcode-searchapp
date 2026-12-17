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

Выполняйте команды от своего пользователя без sudo. Отключите оригинальный Transcode App Search и GNOME Fuzzy App Search, если они установлены, и перезайдите в сеанс: они изменяют тот же поиск.

Установите [Extstream](https://github.com/Vyachean/extstream) версии 1.1.0 или новее (если уже установлен, пропустите этот шаг). С Homebrew:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Без Homebrew следуйте [инструкции Extstream](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md). Затем в обычном сеансе GNOME Wayland:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Проверьте источник и выберите уведомления (`y`, рекомендуется) или автоматическую доставку (`a`). Если расширение уже установлено, следуйте предложенной процедуре принятия под управление. После новой установки выйдите и снова войдите в сеанс, затем включите расширение:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Настройки

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Обе функции включены по умолчанию, изменения применяются сразу. Проверка обновлений обращается к GitHub только по запросу и ничего не устанавливает.

## Обновление и удаление

Extstream проверяет обновления и может уведомлять о них. Для ручной проверки и доставки используйте соответствующую команду:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

GNOME применяет подготовленное обновление при следующем запуске Shell. Extstream не создаёт новую резервную копию для отката при такой доставке. Для удаления, восстановления и перехода со старого скрипта см. [подробную инструкцию](../installation.md).

## Подробнее

[Установка и восстановление (English)](../installation.md) · [Разработка (English)](../development.md) · [Архитектура (English)](../architecture.md) · [Локализация (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases — единственный канал распространения. Форк и переводы созданы с помощью ИИ. Переводы не прошли независимую проверку носителями языка; исправления приветствуются.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
