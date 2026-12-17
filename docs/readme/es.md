# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · Español

Encuentra aplicaciones en la vista general de GNOME sin cambiar la distribución del teclado, incluso con pequeñas erratas.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## Funciones

En un teclado español, una pequeña errata como `calcladora` puede encontrar una aplicación llamada «Calculadora». Las letras comunes de QWERTY coinciden con las del teclado estadounidense; no siempre hay algo que convertir. Los resultados nativos de GNOME tienen prioridad. La conversión de distribución y la corrección de erratas se desactivan por separado. Las preferencias siguen el idioma del sistema. Sin bibliotecas JavaScript externas en ejecución ni servicios en segundo plano.

## Compatibilidad

Solo GNOME Shell 51; v0.2.1 probada en Bluefin. Hasta tres conversiones de distribuciones XKB estándar e inglés estadounidense, una modificación por palabra; no admite transliteración, distribuciones personalizadas ni composición de métodos de entrada.

## Instalación

Ejecuta los comandos como usuario de escritorio, sin sudo. Desactiva Transcode App Search original y GNOME Fuzzy App Search si están instaladas y vuelve a iniciar sesión: modifican la misma búsqueda.

Instala [Extstream](https://github.com/Vyachean/extstream) 1.1.0 o posterior (omite este paso si ya está instalado). Con Homebrew:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Sin Homebrew, sigue la [guía de Extstream](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md). Después, en una sesión normal de GNOME Wayland:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Revisa la fuente y elige notificaciones (`y`, recomendado) o entrega automática (`a`). Si la extensión ya está instalada, sigue las instrucciones de adopción. Tras una instalación nueva, cierra la sesión, vuelve a entrar y activa la extensión:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Preferencias

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Ambas funciones están activadas por defecto; los cambios son inmediatos. La comprobación de actualizaciones consulta GitHub solo cuando se solicita y no instala nada.

## Actualización y eliminación

Extstream puede notificar las actualizaciones. Para comprobarlas o entregarlas manualmente, elige el comando correspondiente:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

GNOME aplica la actualización preparada al iniciar Shell de nuevo. No se crea una nueva copia para revertirla. Desinstalación, recuperación y migración desde el script anterior: [guía detallada](../installation.md).

## Más información

[Instalación y recuperación (English)](../installation.md) · [Desarrollo (English)](../development.md) · [Arquitectura (English)](../architecture.md) · [Localización (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases es el único canal de distribución. El fork y las traducciones se crearon con ayuda de IA. No ha habido revisión independiente de hablantes nativos; se agradecen las correcciones.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
