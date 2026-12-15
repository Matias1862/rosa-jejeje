# Una rosa para ti 🌹

Una pequeña web romántica con una rosa 3D formada por frases de amor en varios idiomas.

## Ejecutar en tu PC
Como usa módulos JavaScript, abre la carpeta con VS Code y ejecuta `index.html` con la extensión **Live Server**.

También puedes usar cualquier servidor estático local.

## Publicar gratis con GitHub Pages
1. Crea un repositorio público en GitHub, por ejemplo `rosa-para-ti`.
2. Sube `index.html`, `style.css`, `script.js` y `README.md` a la raíz del repositorio.
3. En GitHub abre **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**.
5. Selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
6. Espera un momento. GitHub te dará una dirección parecida a:
   `https://TU-USUARIO.github.io/rosa-para-ti/`

Comparte esa dirección con tu novia. No necesita instalar nada.

## Personalizar
- Cambia el texto principal y el mensaje en `index.html`.
- Cambia la frase secreta en el botón, también en `index.html`.
- Puedes añadir o quitar idiomas en el arreglo `phrases` de `script.js`.

La página carga Three.js desde jsDelivr y las fuentes desde Google Fonts, por lo que necesita internet.
