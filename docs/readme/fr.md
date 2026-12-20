# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · Français

Trouvez vos applications dans la vue d’ensemble de GNOME sans changer de disposition de clavier, même avec de petites fautes de frappe.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## Fonctionnalités

Avec la disposition AZERTY française standard, `qudqcity` peut trouver Audacity. Les résultats natifs de GNOME restent prioritaires. Conversion de disposition et correction des fautes sont désactivables séparément. Les préférences suivent la langue du système. Aucune bibliothèque JavaScript tierce à l’exécution ni service en arrière-plan.

## Compatibilité

GNOME Shell 51 uniquement ; v0.2.1 testée sur Bluefin. Jusqu’à trois conversions de dispositions XKB standard et anglais US, une modification par mot ; pas de translittération, de disposition personnalisée ni de composition de méthode de saisie.

## Installation

### Recommandé : Extstream

Installez d’abord [Extstream](https://github.com/Vyachean/extstream) 1.1.0 ou version ultérieure. N’utilisez pas sudo. Désactivez Transcode App Search original et GNOME Fuzzy App Search s’ils sont installés, puis reconnectez-vous.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Après l’installation, reconnectez-vous et activez l’extension. Extstream n’active pas automatiquement les extensions. Consultez sa documentation pour les mises à jour et la reprise d’une installation existante. N’utilisez pas les deux outils de mise à jour simultanément.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### Alternative : script autonome

Exécutez les commandes avec votre compte utilisateur, sans sudo. Bash, jq, flock, unzip, GNU coreutils, curl, les outils de schémas GLib et d’extensions GNOME sont nécessaires. Désactivez Transcode App Search d’origine et GNOME Fuzzy App Search s’ils sont installés, puis reconnectez-vous : ils modifient la même recherche.

1. Téléchargez le script depuis la version stable :

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Examinez le script avant l’installation : ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Déconnectez-vous, reconnectez-vous et activez l’extension :

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Préférences

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Les deux fonctions sont activées par défaut ; les changements sont immédiats. La vérification des mises à jour consulte GitHub uniquement sur demande et n’installe rien.

## Mise à jour et suppression avec le script autonome

Pour migrer depuis v0.1.0, téléchargez d’abord le nouveau script avec la commande ci-dessus. Exécutez uniquement l’action souhaitée.

- Vérifier: `bash "$HOME/transcode-appsearch-update.sh" check`
- Mettre à jour: `bash "$HOME/transcode-appsearch-update.sh" update`
- Revenir à la version précédente: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- Désinstaller: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Reconnectez-vous après une mise à jour ou un retour arrière. L’état d’activation et une copie précédente sont conservés. Les versions stables sont sélectionnées par défaut. SHA-256 vérifie l’intégrité, pas l’authenticité indépendante.

## En savoir plus

[Installation et récupération (English)](../installation.md) · [Développement (English)](../development.md) · [Architecture (English)](../architecture.md) · [Traductions (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases est l’unique canal de distribution. Fork et traductions sont assistés par IA. Les traductions n’ont pas été relues indépendamment par des locuteurs natifs ; les corrections sont bienvenues.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
