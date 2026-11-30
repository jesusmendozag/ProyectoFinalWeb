<div align="center">

<img src="KukinWeb/src/public/img/icono.svg" width="84" alt="Ícono de Kukin">

# Kukin · sitio web

**¿Qué hago de comer hoy? Kukin te dice, con lo que ya tienes.**

Sitio promocional de **Kukin**, una app para Android que te sugiere qué cocinar con lo que hay en tu alacena, te avisa antes de que se te eche a perder la comida y te arma la lista del súper.

[**Ver el sitio en vivo →**](https://jesusmendozag.github.io/ProyectoFinalWeb/)

![Express](https://img.shields.io/badge/Express-4-0B1E36?logo=express&logoColor=white)
![EJS](https://img.shields.io/badge/EJS-plantillas-2D7A47)
![GSAP](https://img.shields.io/badge/GSAP-animaciones-E4007C?logo=greensock&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-18%2B-2D7A47?logo=node.js&logoColor=white)

</div>

---

## Capturas

| Inicio | Pantalla de carga interactiva |
|---|---|
| ![Inicio de Kukin](docs/capturas/inicio.png) | ![Olla de barro en la pantalla de carga](docs/capturas/pantalla-de-carga.png) |
| **Demo "Pruébalo aquí"** | **Cocina interactiva del recetario** |
| ![Demo interactiva de recetas](docs/capturas/demo-interactiva.png) | ![Olla de barro con ingredientes y charola](docs/capturas/cocina-interactiva.png) |
| **Cómo funciona: camino que se dibuja con el scroll** | **Formulario procesado por el servidor** |
| ![Camino curvo con un chile que lo recorre](docs/capturas/como-funciona.png) | ![Resumen de los datos recibidos](docs/capturas/formulario.png) |

<p align="center"><img src="docs/capturas/movil.png" width="260" alt="Versión móvil"></p>

> Las pantallas del celular que aparecen en el sitio son **ilustraciones** de la app, hechas en HTML. Se reemplazarán por capturas reales.

---

## Qué tiene el sitio

- **5 páginas:** Inicio, Funciones, Cómo funciona, Descargar y Contacto (más una página 404).
- **Pantalla de carga interactiva:** una olla de barro hierve mientras carga la página. Al terminar, el visitante mete los 6 ingredientes con la rueda del mouse, deslizando el dedo, tocando la olla o con el teclado. Al final la olla explota y sube el telón. Se puede saltar.
- **Celular que cambia de pantalla con el scroll:** alacena → recetas → modo cocina → lista del súper.
- **Demo "Pruébalo aquí":** eliges lo que tienes en tu cocina y las recetas se reordenan en vivo (con animación Flip) según el porcentaje de ingredientes que ya tienes. Lo que falta se puede mandar a una mini lista del súper.
- **Cocina interactiva en el recetario:**
  - arrastras (o tocas) ingredientes y los metes a una olla de barro;
  - la olla te dice qué receta sale o qué te falta;
  - al cocinar, la olla explota y el platillo vuela a su lugar en el recetario.

  Los 14 platillos son una colección ("3 de 14 cocinados") que se guarda en el navegador.
- **"Cómo funciona":** un camino curvo se dibuja mientras haces scroll y un chile 🌶️ lo recorre de paso en paso.
- **Identidad de la app con acentos mexicanos:** verde albahaca y azul marino como base, más rosa mexicano, azul talavera, olla de barro y papel picado.
- **Animaciones** con GSAP y Lenis: textos que se arman letra por letra, scroll suave, pista horizontal de funciones con tarjetas que se inclinan según la velocidad del scroll, botones magnéticos y transiciones entre páginas. Hay un botón en el pie para **pausarlas**.
- **Formulario de contacto que guarda y muestra los datos:**
  - valida en el navegador y en el servidor con las mismas reglas (nombre, correo válido, tema y mensaje de 10 a 1000 caracteres);
  - si hay errores, vuelve a mostrar lo que escribiste con el error de cada campo;
  - al enviar, guarda el mensaje en `data/mensajes.json` y te muestra lo que recibió el servidor;
  - la página **/mensajes** lista todos los mensajes guardados, con el correo oculto en parte por privacidad.
- **Contenido real:** todo lo que dice el sitio está en la versión 1.4 de la app. No hay precios, reseñas ni funciones inventadas.
- **Accesible:** letra grande, buen contraste, botones de 44 px o más, navegación con teclado y menú móvil.

---

## Tecnologías

| Parte | Herramienta |
|---|---|
| Servidor | [Express](https://expressjs.com/) + [Helmet](https://helmetjs.github.io/) (cabeceras de seguridad) |
| Vistas | [EJS](https://ejs.co/) con plantillas parciales |
| Estilos | CSS propio, sin frameworks |
| Animaciones | [GSAP](https://gsap.com/) con ScrollTrigger, SplitText, Flip, Draggable, DrawSVG y MotionPath, más [Lenis](https://lenis.darkroom.engineering/) para el scroll suave. Se sirven desde `node_modules`, sin CDN, y cada página carga solo los plugins que usa. |
| Datos | Arreglos en el controlador (funciones, recetario, FAQ…) y `data/mensajes.json` para los mensajes del formulario |
| Tipografía | [Fraunces](https://fonts.google.com/specimen/Fraunces) en títulos y la fuente del sistema en el texto |
| Publicación | GitHub Pages con GitHub Actions |

---

## Cómo correrlo en tu computadora

Necesitas [Node.js](https://nodejs.org/) 18 o superior.

```bash
git clone https://github.com/jesusmendozag/ProyectoFinalWeb.git
cd ProyectoFinalWeb/KukinWeb
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm run dev               # o: npm start
```

Abre **http://localhost:3000**.

### Variables de entorno (`KukinWeb/.env`)

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `APP_NAME` | Nombre que se muestra | `Kukin` |
| `APK_DOWNLOAD_URL` | Enlace del APK de prueba. Si se deja vacío, el sitio dice "Próximamente en Google Play". | `https://github.com/.../releases/latest` |
| `CONTACT_EMAIL`, `SMTP_*` | Reservadas para conectar el formulario de contacto a un correo | — |

> El archivo `.env` **nunca se sube** al repositorio (está en `.gitignore`). Usa `.env.example` como guía.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor con recarga automática (nodemon) |
| `npm start` | Servidor normal |
| `npm run build:static` | Genera la versión estática del sitio en `KukinWeb/dist` |

---

## Publicación en GitHub Pages

GitHub Pages solo sirve archivos estáticos, así que el script [`scripts/build-static.js`](KukinWeb/scripts/build-static.js) convierte el sitio a HTML. Para eso reutiliza **los mismos controladores y vistas** del servidor, así que el contenido siempre coincide.

El flujo [`.github/workflows/pages.yml`](.github/workflows/pages.yml) construye y publica el sitio automáticamente **cada vez que se hace push a `main`**.

El sitio ya está publicado en **https://jesusmendozag.github.io/ProyectoFinalWeb/**. Si haces un *fork*, actívalo una vez en **Settings → Pages → Build and deployment → Source: GitHub Actions**.

En la versión de GitHub Pages el **formulario de contacto aparece desactivado**, porque no hay servidor que reciba los mensajes. En la versión con Express sí funciona: guarda cada mensaje y los muestra en **/mensajes**.

Para probar la versión estática en tu computadora:

```bash
cd KukinWeb
BASE_PATH=/ProyectoFinalWeb/ npm run build:static
# En Git Bash para Windows antepón: MSYS_NO_PATHCONV=1
```

---

## Estructura

```
ProyectoFinalWeb/
├── KukinWeb/
│   ├── server.js                 # Servidor Express
│   ├── scripts/build-static.js   # Genera la versión para GitHub Pages
│   ├── data/                     # mensajes.json se crea aquí al recibir el primer mensaje (no se sube)
│   └── src/
│       ├── config/env.js         # Variables de entorno
│       ├── controllers/          # Contenido real de la app (funciones, recetas, FAQ…) y lógica de cada página
│       ├── models/               # mensajeModel.js: valida, guarda y lista los mensajes de contacto
│       ├── routes/               # Rutas del sitio
│       ├── views/                # Páginas EJS
│       │   └── partials/         # Cabecera, menú, pie, teléfono, pantalla de carga, olla, papel picado…
│       └── public/               # CSS, JS e imágenes
├── .github/workflows/pages.yml   # Publicación automática en GitHub Pages
├── docs/capturas/                # Imágenes de este README
├── PRODUCT.md                    # Qué es Kukin, para quién es y qué NO afirmar
├── DESIGN.md                     # Sistema de diseño: colores, tipografía, componentes y animaciones
├── ACENTOS-MEXICANOS-APP.md      # Guía para llevar los acentos mexicanos a la app
└── CLAUDE.md                     # Contexto del proyecto para el asistente de IA (Claude Code)
```

---

## Sobre el proyecto

Proyecto final de la materia de **diseño de páginas web**. Presenta **Kukin**, una app desarrollada en la materia de Desarrollo de aplicaciones móviles. La app está hecha con React + Capacitor, con backend en Spring Boot + MySQL.

- **Estado de la app:** versión 1.4. Todavía no está en Google Play y por ahora es solo para Android.
- **Desarrollado por:** Jesús Mendoza Gómez · NaatLabs, Zapopan, Jalisco.
