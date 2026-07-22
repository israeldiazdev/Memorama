# Color Memory 3D

Juego de memorama en Three.js con tarjetas 3D, degradados, iluminación dinámica y múltiples tonalidades de color.

## Características

- Escena 3D con cámara en perspectiva.
- Tarjetas geométricas con formas variadas: cubo, esfera, toro, cono, octaedro y cilindro.
- Materiales con degradados y luces ambientales/direccionales.
- Mecánica de pares con puntuación y contador de intentos.
- Interacción por mouse y teclado (tecla R para reiniciar).

## Ejecutar localmente

1. Clona o descarga este repositorio.
2. Abre la carpeta en tu navegador directamente o usa un servidor simple como `python3 -m http.server 8000`.
3. Visita `http://localhost:8000`.

## Estructura

- `index.html` — interfaz principal.
- `css/style.css` — estilos visuales.
- `js/main.js` — inicialización de Three.js.
- `js/game.js` — lógica del juego.
- `js/graphics.js` — creación de luces, entorno y geometrías.

## Publicación

El proyecto se publica automáticamente con GitHub Pages usando el workflow de `.github/workflows/deploy.yml`.

URL esperada del sitio:

`https://israeldiazdev.github.io/Memorama/`
