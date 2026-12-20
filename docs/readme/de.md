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

### Empfohlen: Extstream

Installieren Sie zuerst [Extstream](https://github.com/Vyachean/extstream) 1.1.0 oder neuer. Verwenden Sie kein sudo. Deaktivieren Sie gegebenenfalls das ursprüngliche Transcode App Search und GNOME Fuzzy App Search und melden Sie sich erneut an.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Melden Sie sich nach der Installation erneut an und aktivieren Sie die Erweiterung. Extstream aktiviert Erweiterungen nicht automatisch. Updates und die Übernahme bestehender Installationen sind in der Extstream-Dokumentation beschrieben. Verwenden Sie nicht beide Updater gleichzeitig.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### Alternative: eigenständiges Skript

Als Desktop-Benutzer ohne sudo ausführen. Benötigt werden Bash, jq, flock, unzip, GNU coreutils, curl, GLib-Schemawerkzeuge und GNOME-Erweiterungswerkzeuge. Deaktivieren Sie gegebenenfalls das ursprüngliche Transcode App Search und GNOME Fuzzy App Search und melden Sie sich neu an: Sie ändern dieselbe Suche.

1. Laden Sie das Skript aus der stabilen Veröffentlichung herunter:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Prüfen Sie das Skript vor der Installation: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Melden Sie sich ab und wieder an und aktivieren Sie die Erweiterung:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Einstellungen

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Beide Funktionen sind standardmäßig aktiviert; Änderungen gelten sofort. Die Update-Prüfung fragt GitHub nur auf Anforderung ab und installiert nichts.

## Aktualisieren und entfernen mit dem eigenständigen Skript

Laden Sie beim Wechsel von v0.1.0 zuerst das neue Skript mit dem obigen Befehl herunter. Führen Sie nur die gewünschte Aktion aus.

- Prüfen: `bash "$HOME/transcode-appsearch-update.sh" check`
- Aktualisieren: `bash "$HOME/transcode-appsearch-update.sh" update`
- Vorherige Version wiederherstellen: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- Deinstallieren: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Melden Sie sich nach Aktualisierung oder Rollback neu an. Aktivierungszustand und eine vorherige Kopie bleiben erhalten. Standardmäßig werden stabile Veröffentlichungen ausgewählt. SHA-256 prüft Integrität, nicht unabhängige Authentizität.

## Weitere Informationen

[Installation und Wiederherstellung (English)](../installation.md) · [Entwicklung (English)](../development.md) · [Architektur (English)](../architecture.md) · [Lokalisierung (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases ist der einzige Vertriebskanal. Fork und Übersetzungen wurden KI-gestützt erstellt. Eine unabhängige Prüfung durch Muttersprachler fehlt; Korrekturen sind willkommen.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
