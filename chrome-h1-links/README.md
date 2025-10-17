# Gestor de enlaces con títulos H1

Extensión para Chrome basada en Manifest V3 que guarda enlaces acompañados del título `<h1>` de la página activa y el HTML completo.

## Características

- Guarda la URL activa, su título `<h1>` y una copia del HTML.
- Lista los enlaces almacenados y permite abrirlos en nueva pestaña.
- Copia la URL al portapapeles con un clic.
- Elimina entradas individuales.
- Descarga en bloque los HTML almacenados.
- Mantiene los enlaces durante al menos dos horas utilizando `chrome.storage.local`.

## Instalación

1. Clona o descarga este repositorio.
2. Abre `chrome://extensions/` en Google Chrome.
3. Activa el **Modo desarrollador**.
4. Pulsa en **Cargar sin empaquetar** y selecciona la carpeta `chrome-h1-links`.

## Uso

1. Visita una página y haz clic en el icono de la extensión.
2. Pulsa **“Añadir enlace actual”** para guardar la URL, el título y el HTML.
3. Gestiona los enlaces desde el popup: abrir, copiar o eliminar.
4. Pulsa **“Descargar todos”** para obtener los archivos HTML guardados.

## Permisos utilizados

- `activeTab` y `scripting` para acceder a la pestaña activa y ejecutar scripts.
- `storage` para persistir los enlaces temporalmente.
- `downloads` para generar los archivos HTML.

## Nota

Los enlaces se eliminan automáticamente dos horas después de su creación para garantizar una persistencia mínima y evitar ocupar espacio de manera indefinida.
