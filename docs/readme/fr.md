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

Exécutez les commandes avec votre compte de bureau, sans sudo. Désactivez Transcode App Search d’origine et GNOME Fuzzy App Search s’ils sont installés, puis reconnectez-vous : ils modifient la même recherche.

Installez [Extstream](https://github.com/Vyachean/extstream) 1.1.0 ou ultérieur (ignorez cette étape s’il est déjà installé). Avec Homebrew :

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Sans Homebrew, suivez le [guide Extstream](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md). Ensuite, dans une session GNOME Wayland normale :

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Vérifiez la source et choisissez les notifications (`y`, recommandé) ou la livraison automatique (`a`). Si l’extension est déjà installée, suivez les instructions de prise en charge. Après une nouvelle installation, déconnectez-vous puis reconnectez-vous et activez l’extension :

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Préférences

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Les deux fonctions sont activées par défaut ; les changements sont immédiats. La vérification des mises à jour consulte GitHub uniquement sur demande et n’installe rien.

## Mise à jour et suppression

Extstream peut vous notifier des mises à jour. Pour vérifier ou livrer manuellement une mise à jour, choisissez la commande appropriée :

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

GNOME applique la mise à jour préparée au prochain démarrage de Shell. Aucune nouvelle sauvegarde de restauration n’est créée. Désinstallation, récupération et migration de l’ancien script : [guide détaillé](../installation.md).

## En savoir plus

[Installation et récupération (English)](../installation.md) · [Développement (English)](../development.md) · [Architecture (English)](../architecture.md) · [Traductions (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases est l’unique canal de distribution. Fork et traductions sont assistés par IA. Les traductions n’ont pas été relues indépendamment par des locuteurs natifs ; les corrections sont bienvenues.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
