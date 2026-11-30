# CLAUDE.md: contexto del proyecto Kukin Web

Lee esto antes de tocar el proyecto. Responde siempre en **español de México**, de tú y en tono cercano. El usuario es Jesús, estudiante; explícale las cosas sin tecnicismos innecesarios.

## Qué es

Sitio promocional de **Kukin**, una app para Android (React + Capacitor, backend Spring Boot + MySQL, versión 1.4, de NaatLabs) que te dice qué cocinar con lo que ya tienes, te avisa antes de que caduque la comida y te arma la lista del súper.

Es el **proyecto final de la materia de diseño de páginas web**. El requisito técnico de Jesús es un **servidor propio con Express** que sirva vistas con un motor de plantillas (**EJS**) y procese los datos del formulario.

Documentos de referencia (léelos cuando la tarea lo pida):
- [PRODUCT.md](PRODUCT.md): qué hace la app, para quién es, tono, y **lo que NO se puede afirmar**.
- [DESIGN.md](DESIGN.md) y `.impeccable/design.json`: el sistema de diseño completo (tokens, componentes, animaciones).
- [ACENTOS-MEXICANOS-APP.md](ACENTOS-MEXICANOS-APP.md): guía para llevar los acentos mexicanos a la app.
- `.impeccable/surfaces/…index-ejs.md`: contrato de dirección del diseño.

## Reglas de contenido (no negociables)

- **Nunca inventes funciones.** La app NO tiene: plan Premium, escáner con cámara/IA, planes semanales, filtros vegano/keto/sin gluten ni nombres en inglés.
- **No menciones precio** (ni gratis ni de paga): no está decidido.
- **No está en Google Play** ni hay versión iOS. Usa "Próximamente en Google Play"; el APK de prueba sale de `APK_DOWNLOAD_URL`.
- No inventes descargas, usuarios, reseñas ni testimonios. Las calorías son **aproximadas**.
- Todo el contenido real vive en arreglos de [pageController.js](KukinWeb/src/controllers/pageController.js) (`funciones`, `recetario` de 14 platillos, `faq`, `pasos`, `demoRecetas`…). Las vistas los recorren con `forEach`; no escribas tarjetas a mano en el HTML.
- Las pantallas del celular son recreaciones en HTML, siempre con el texto "Ilustración de la app".

## Identidad visual

| Rol | Color |
|---|---|
| Verde albahaca: botones principales y marca | `#2D7A47` (oscuro `#236239`) |
| Azul marino: títulos, texto fuerte, footer | `#0B1E36` |
| Crema (fondo) / arena (fondo alterno) | `#FDFBF7` / `#F7F3EE` |
| Texto secundario / líneas | `#5B6577` / `#ECE7DF` |
| Fresco | `#E8F5E9` / `#2E7D32` |
| Por caducar (alerta) | `#FFEBEE` / `#C62828` |
| Ámbar / cempasúchil | `#F59E0B` |
| **Rosa mexicano**: solo acento juvenil | `#E4007C` (oscuro `#B8005F`, fondo `#FDE4F1`) |
| **Azul talavera**: patrones | `#1E4FA3` |
| **Barro**: olla de la pantalla de carga | `#C65D35` |

- **Tipografía:** Fraunces 900 en títulos (eje `SOFT`, tracking −0.03em, Google Fonts) y la fuente del sistema en el texto.
- **Forma:** tarjetas blancas muy redondeadas (14 / 22 / 32 px), botones píldora de 44 px o más, sombras suaves teñidas de marino, emojis grandes para ingredientes.
- **Rosa mexicano:** nunca en botones principales ni en texto pequeño, y nunca en lugar del rojo de alerta.
- **Acentos mexicanos:** papel picado (`partials/papel-picado.ejs`) en los campos verdes, textura de talavera (`--talavera-tile`) en los campos marino y la olla de barro con banda de talavera.
- **Prohibido por el sistema de diseño:** kickers o etiquetas encima de los títulos, texto con degradado, barras de color en un solo lado de una tarjeta redondeada, sombras duras desplazadas y glassmorphism decorativo.

## Estructura y comandos

```
KukinWeb/
  server.js                    Express + Helmet; sirve /vendor/gsap y /vendor/lenis desde node_modules
  scripts/build-static.js      genera la versión estática (GitHub Pages) en dist/
  data/mensajes.json           mensajes del formulario (en .gitignore: contienen correos)
  src/config/env.js            variables de .env (PORT, APP_NAME, APK_DOWNLOAD_URL…)
  src/routes/webRoutes.js      /, /caracteristicas, /como-funciona, /descargar, /contacto (GET/POST), /mensajes
  src/controllers/             contenido y lógica de cada página
  src/models/mensajeModel.js   valida, guarda y lista los mensajes de contacto
  src/views/                   páginas EJS; partials/ tiene head, navbar, footer, loader, phone, faq, cta, papel-picado
  src/public/                  css/styles.css, js/early.js (en <head>), js/main.js, img/
```

- `cd KukinWeb && npm run dev` arranca en http://localhost:3000 (nodemon ignora `data/` y `dist/`).
- `npm run build:static` genera el sitio estático. En Git Bash para Windows usa `MSYS_NO_PATHCONV=1 BASE_PATH=/ProyectoFinalWeb/ npm run build:static`.
- **Publicación:** `.github/workflows/pages.yml` publica en GitHub Pages en cada push a `main`. URL: https://jesusmendozag.github.io/ProyectoFinalWeb/

## Cosas que hay que saber (aprendidas a la mala)

- **CSP de Helmet:** no se permiten scripts inline. Todo el JS va en archivos dentro de `public/js`. Los estilos inline y las imágenes `data:` sí se permiten.
- **El usuario suele tener `npm run dev` corriendo en el puerto 3000.** No lo mates. Para pruebas, levanta tu propio servidor en otro puerto (`PORT=3100 node server.js`) y apágalo al terminar.
- **Animaciones:** están **encendidas por defecto, incluso con "reducir movimiento"**; fue decisión explícita del usuario. El botón "Pausar animaciones" del pie guarda la preferencia (`localStorage` `kukin-sin-movimiento`) y recarga la página. Todo el CSS de animación cuelga de `html.motion`.
- **Pantalla de carga** (`partials/loader.ejs`): sale una vez por visita (`sessionStorage` `kukin-carga`). Al terminar de cargar, el visitante mete 6 ingredientes a la olla con la rueda, el dedo, un toque o el teclado. Al caer el sexto, explota sola y sube el telón. Las entradas del hero esperan pausadas en `alSalir`. Hay red de seguridad de 7 s en `early.js`.
- **GSAP: nunca animes la misma propiedad desde dos tweens.** Ya causó un bug: la entrada animaba `yPercent` del celular y el parallax también, y el celular se quedaba abajo. Usa propiedades distintas (`yPercent` frente a `y`) o `fromTo` con `immediateRender: false`. Las transiciones CSS de `transform` también chocan con GSAP: para los hovers usa `translate`, `rotate` y `scale` individuales.
- **Plugins de GSAP por página** (los decide `partials/footer.ejs` según `activePage`; `main.js` registra solo los que estén cargados): en Inicio, **Flip** (reordenar recetas de la demo), **Draggable + InertiaPlugin** (platillos del recetario que se arrastran y avientan, solo con mouse y pantalla de más de 920 px). En Cómo funciona, **DrawSVG + MotionPath** (camino curvo que se dibuja y chile 🌶️ que lo recorre). Si agregas un plugin, cópialo también en `scripts/build-static.js`.
- **Scroll:** con GSAP activo, todo lo ligado al scroll va con ScrollTrigger: barra de progreso, frases, paso del celular, línea de tiempo y apariciones (`ScrollTrigger.batch`). La función `onScroll` es solo el respaldo sin GSAP. **No vuelvas a medir con `getBoundingClientRect` en cada scroll.** Para lo que sigue al mouse usa `gsap.quickTo`.
- **Las tarjetas `.hcard` se inclinan (skewX) según la velocidad del scroll.** Por eso su hover usa `translate` y `rotate` individuales, no `transform`.
- **Cocina interactiva** (sección "Sabor de casa, incluido", función `iniciarJuego` en `main.js`): se meten ingredientes a la olla de barro (arrastrando o tocando). La olla dice qué receta sale o qué falta, usando `demoRecetas` del controlador (pasadas en `data-recetas`). "¡Cocinar!" tapa, tiembla, explota y el platillo vuela a su pastilla del recetario, que queda con ✓. Los ingredientes se recargan y el progreso se guarda en `localStorage` (`kukin-cocinados`). La olla SVG es un parcial compartido (`partials/olla-svg.ejs`) con la pantalla de carga. Sus animaciones CSS de traqueteo, vapor y burbujas solo aplican dentro de `.loader`; en el juego las controla GSAP. **Lección:** en grids con contenido `nowrap` pon `min-width: 0` a los hijos, o la columna se estira.
- **Versión estática:** las vistas reciben `estatico: true`. El formulario se muestra desactivado con un aviso y el enlace a `/mensajes` se oculta.
- **Skills útiles:** `impeccable` (diseño, con PRODUCT.md y DESIGN.md), las de GSAP (`gsap-core`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-plugins`, `gsap-performance`) y `webapp-testing` / Playwright. Para capturas con Playwright usa `channel: 'msedge'`, porque no hay Chrome instalado.
- Después de cambios de interfaz, corre el detector: `~/.claude/skills/impeccable/scripts/impeccable detect --json KukinWeb/src/views KukinWeb/src/public/css/styles.css`.

## Git

- Repositorio: `github.com/jesusmendozag/ProyectoFinalWeb`, rama `main`. Haz commit o push **solo cuando Jesús lo pida**.
- **Nunca subir:** `.env`, `node_modules/`, `KukinWeb/data/*.json`, ni los `package.json` / `package-lock.json` de la **raíz** (son la instalación local de Claude Code). Ya están en `.gitignore`.

## Pendientes (actualizado el 29 de noviembre de 2026)

- [x] **Bootstrap: descartado por Jesús** (29 nov 2026). No integrar Bootstrap ni Tailwind; el sitio usa CSS propio.
- [x] **Todo subido** a `main` (commit `ffc6085`, 29 nov 2026): formulario con modelo y JSON, `/mensajes`, cocina interactiva, plugins de GSAP, arreglos del hero y la pantalla de carga, README, DESIGN.md y este archivo.
- [x] **GitHub Pages activo:** https://jesusmendozag.github.io/ProyectoFinalWeb/ se publica solo en cada push a `main`.
- [ ] **Guion de la exposición** (3 a 5 min, 10 % de la calificación): ofrecido, no hecho.
- [ ] Reemplazar las pantallas ilustradas por **capturas reales** de la app y el ícono provisional (`img/icono.svg`) por el real cuando Jesús los pase.
- [ ] Los ingredientes de la demo "Pruébalo aquí" son simplificados. Cambiarlos por las listas reales de la app si Jesús las comparte.
