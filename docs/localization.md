# Localization

The preferences UI has 21 translatable messages. English is the source language. Gettext selects the system locale; no language selector or runtime translation service is needed.

## Coverage policy

The initial expanded set is based on the [GNOME 51 interface translation statistics](https://l10n.gnome.org/releases/gnome-51/), consulted 2026-12-06: include all 45 listed locales with at least 80% UI translation coverage. This measures translation completeness, not the number of users. Arabic, Bengali, Malay, Norwegian Nynorsk, Urdu and Vietnamese are additional widely used languages. Locale variants are preserved (British English, Brazilian Portuguese, both Chinese writing systems, Serbian Cyrillic and Latin). English fallback works for other locales. The resulting set has 51 catalogs, including British English.

The exact list is maintained in [po/LINGUAS](../po/LINGUAS). All translations are AI-assisted drafts; there has been no independent native-speaker or visual review. Contributions and corrections are welcome, especially for right-to-left languages and less widely resourced locales.

## Validation and maintenance

Build-time xgettext extracts the strings from compiled preferences code, msgcmp checks completeness and msgfmt validates catalogs. The packager checks that the locale list, source PO files and compiled MO files agree, and loads every compiled catalog. Keep new strings translated in every listed locale; add new locales explicitly to LINGUAS. GTK/Libadwaita handles directionality; verify long labels, RTL layout, focus order and mixed Latin text on a real GNOME 51 session before stable promotion. These checks do not establish linguistic quality.

CI launches the compiled preferences module with real GTK4/Libadwaita widgets in Xvfb for English, Russian, German, Arabic, Persian, Hebrew, Uyghur, Urdu, Simplified Chinese and Japanese. It verifies locale loading, RTL direction, mapped rows and bidirectional settings bindings. The GNOME preferences resource is replaced by a small test fixture, not a running Shell service; actual Shell integration, visual clipping and native-speaker review remain separate acceptance checks.

## Translated user guides

[README.md](../README.md) is the canonical English user guide. Localized user guides in `docs/readme/` cover a subset of the interface locales; their language codes follow `po/LINGUAS`. Use the language links at the top of the English guide. Keep installation commands, compatibility statements, conflict warnings and update/recovery instructions in sync when changing the English guide; link to shared English technical documentation instead of duplicating it. These guides are AI-assisted drafts, not independently reviewed translations. Documentation languages do not determine which interface locales are packaged.

Prefer locale-specific examples. Use exact XKB physical-key conversions when the layout differs from US, and small typos in displayed app names when letters coincide. Do not publish separate Chinese, Japanese or Korean user guides while input-method composition is unsupported; those UI translations remain available. This documentation policy does not imply that matching already committed text in those scripts is unsupported. The documented examples are covered by unit tests against the bundled layout data and the fuzzy matcher; they assume the named app is installed and native search returns no application. They do not establish IME support or guarantee that the named app is present or has the same localized name on every host.

The ordinary validation pipeline runs `python3 scripts/check-readmes.py` to check language navigation, documented shell compatibility, common commands and local link targets. It deliberately does not fetch external URLs or verify translation semantics.
