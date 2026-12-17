# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · Deutsch

Anwendungen in der GNOME-Übersicht finden, ohne das Tastaturlayout zu wechseln, auch mit kleinen Tippfehlern.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## Funktionen

Mit deutscher QWERTZ-Belegung kann `yotero` die Anwendung Zotero finden. Native GNOME-Ergebnisse haben Vorrang. Layoutkorrektur und Tippfehlerkorrektur sind einzeln abschaltbar. Die Einstellungen folgen der Systemsprache. Keine externen JavaScript-Laufzeitbibliotheken oder Hintergrunddienste.

## Kompatibilität

Nur GNOME Shell 51; v0.2.1 wurde unter Bluefin getestet. Bis zu drei Korrekturen standardmäßiger XKB-Layouts einschließlich US-Englisch, eine Änderung pro Wort; keine Transliteration, benutzerdefinierten Layouts oder Eingabemethoden-Komposition.

## Installation

Führen Sie die Befehle als Desktop-Benutzer ohne sudo aus. Deaktivieren Sie gegebenenfalls das ursprüngliche Transcode App Search und GNOME Fuzzy App Search und melden Sie sich neu an: Sie ändern dieselbe Suche.

Installieren Sie [Extstream](https://github.com/Vyachean/extstream) ab Version 1.1.0 (überspringen, falls bereits installiert). Mit Homebrew:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Ohne Homebrew folgen Sie der [Extstream-Anleitung](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md). Anschließend in einer normalen GNOME-Wayland-Sitzung:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Prüfen Sie die Quelle und wählen Sie Benachrichtigungen (`y`, empfohlen) oder automatische Bereitstellung (`a`). Ist die Erweiterung bereits installiert, folgen Sie den Anweisungen zur Übernahme. Nach einer Neuinstallation ab- und wieder anmelden und die Erweiterung aktivieren:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Einstellungen

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Beide Funktionen sind standardmäßig aktiviert; Änderungen gelten sofort. Die Update-Prüfung fragt GitHub nur auf Anforderung ab und installiert nichts.

## Aktualisieren und entfernen

Extstream kann über Updates benachrichtigen. Wählen Sie zum manuellen Prüfen oder Bereitstellen den passenden Befehl:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

GNOME übernimmt das vorbereitete Update beim nächsten Shell-Start. Dabei entsteht keine neue Sicherung für einen Rollback. Deinstallation, Wiederherstellung und Wechsel vom alten Skript: [ausführliche Anleitung](../installation.md).

## Weitere Informationen

[Installation und Wiederherstellung (English)](../installation.md) · [Entwicklung (English)](../development.md) · [Architektur (English)](../architecture.md) · [Lokalisierung (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases ist der einzige Vertriebskanal. Fork und Übersetzungen wurden KI-gestützt erstellt. Eine unabhängige Prüfung durch Muttersprachler fehlt; Korrekturen sind willkommen.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
