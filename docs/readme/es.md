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

### Recomendado: Extstream

Instala primero [Extstream](https://github.com/Vyachean/extstream) 1.1.0 o posterior. No uses sudo. Desactiva Transcode App Search original y GNOME Fuzzy App Search si están instalados y vuelve a iniciar sesión.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Tras instalar, vuelve a iniciar sesión y activa la extensión. Extstream no activa extensiones automáticamente. Consulta su documentación para actualizar y adoptar una instalación existente. No uses ambos actualizadores simultáneamente.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### Alternativa: script independiente

Ejecuta como usuario de escritorio, sin sudo. Se necesitan Bash, jq, flock, unzip, GNU coreutils, curl, herramientas de esquemas GLib y extensiones GNOME. Desactiva Transcode App Search original y GNOME Fuzzy App Search si están instalados, y vuelve a iniciar sesión: modifican la misma búsqueda.

1. Descarga el script de la versión estable:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Revisa el script antes de instalar: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Cierra y vuelve a iniciar sesión, y activa la extensión:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Preferencias

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Ambas funciones están activadas por defecto; los cambios son inmediatos. La comprobación de actualizaciones consulta GitHub solo cuando se solicita y no instala nada.

## Actualización y eliminación con el script independiente

Si actualizas desde v0.1.0, descarga primero el nuevo script con el comando anterior. Ejecuta solo la acción deseada.

- Comprobar: `bash "$HOME/transcode-appsearch-update.sh" check`
- Actualizar: `bash "$HOME/transcode-appsearch-update.sh" update`
- Volver a la versión anterior: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- Desinstalar: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Vuelve a iniciar sesión tras actualizar o revertir. Se conservan el estado de activación y una copia anterior. Por defecto se eligen versiones estables. SHA-256 verifica integridad, no autenticidad independiente.

## Más información

[Instalación y recuperación (English)](../installation.md) · [Desarrollo (English)](../development.md) · [Arquitectura (English)](../architecture.md) · [Localización (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases es el único canal de distribución. El fork y las traducciones se crearon con ayuda de IA. No ha habido revisión independiente de hablantes nativos; se agradecen las correcciones.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
