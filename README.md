# Nombre de tu app

Breve descripción: qué es y para quién.

## Cómo ejecutarlo

1. Copia `js/config.example.js`, renómbralo a `js/config.js` y pon tu API key de TMDB.
2. Abre el proyecto en VS Code y lánzalo con la extensión **Live Server**.

## Tecnologías

- HTML5, CSS3, JavaScript
- Bootstrap 5.3.8
- API de TMDB (datos de "Dónde verla" proporcionados por JustWatch)

## Estructura

```
├── index.html       → Catálogo
├── detalle.html     → Detalle semántico
├── favoritos.html   → Mis listas
├── css/styles.css
├── js/
│   ├── tema.js      → Modo claro/oscuro (localStorage)
│   ├── config.js    → Clave y URLs de la API (no se sube)
│   ├── api.js       → Llamadas a la API
│   ├── storage.js   → LocalStorage y SessionStorage
│   ├── catalogo.js
│   ├── detalle.js
│   └── favoritos.js
└── img/
```

## Diferenciativo

Qué hace distinta a esta app y por qué lo elegí.

## Por qué he usado cada cosa

### Bootstrap 5
**Dónde:** en las 3 páginas (navbar, rejilla, formularios y botones).

**Por qué:** para la estructura y el responsive sin tener que escribirlo todo a mano. Los colores y las fuentes los defino yo en `styles.css`, para que la web no tenga el aspecto típico de Bootstrap.

### Modo claro y oscuro
**Dónde:** en `js/tema.js`, enlazado en el `<head>` de las 3 páginas.

**Por qué:** uso el atributo `data-bs-theme` que trae Bootstrap 5.3 en el `<html>`, así todos sus componentes cambian solos. Cargo el script en el `<head>` para que el tema se aplique antes de que se pinte la página y no haya parpadeo.

**Decisiones:**
- **Orden de prioridad:** si el usuario ya eligió un tema, se respeta. Si es su primera visita, se usa la preferencia de su sistema (`prefers-color-scheme`). Si no, claro por defecto. Lo hice con un valor por defecto y dos `if` seguidos, donde el último (el del usuario) es el que manda.
- **Listener dentro de `DOMContentLoaded`:** como el script está en el `<head>`, el botón todavía no existe cuando se ejecuta. Por eso el `click` va dentro de `DOMContentLoaded`. Es seguro porque ese evento solo ocurre una vez, así que el `click` se registra una sola vez. La alternativa era separarlo en dos archivos, pero preferí tener todo el tema junto.

### LocalStorage
**Dónde:** en `js/tema.js`.

**Por qué:** guardo el tema elegido porque es una preferencia que tiene que mantenerse entre visitas. No uso SessionStorage porque se borraría al cerrar la pestaña.

### data-* y dataset
**Dónde:** en `js/tema.js` (`dataset.bsTheme`).

**Por qué:** para leer y cambiar el atributo `data-bs-theme` del `<html>` desde JavaScript.

### Tipos de funciones
**Dónde:** en `js/tema.js`.

**Por qué:**
- **Función declarada** (`actualizarTextoBoton`): la necesito en dos momentos, al cargar y después de cada clic, así que la escribo una vez y la llamo dos.
- **Funciones flecha:** como callbacks de los eventos (`DOMContentLoaded` y `click`).

### Paleta y tipografías
**Dónde:** en `css/styles.css`, con variables CSS.

**Por qué:** paleta proporcionada con la IA con estilo retro. Fuentes: "DM Serif Display" para los títulos y "Work Sans" para el texto. Con variables CSS cambio toda la paleta desde un solo sitio y tengo una versión para cada modo. En el modo oscuro no me limité a invertir fondo y texto: aclaré algunos colores de acento para que se leyeran bien sobre fondo oscuro.
## Uso de IA

### Dónde he usado IA y por qué

**Paleta de colores**
Le pedí a la IA propuestas de paletas que no tuvieran el aspecto típico de una interfaz generada con IA. Me dio varias opciones, cada una con versión clara y oscura. La usé porque me ayudaba a ver rápido varias combinaciones que funcionaran bien juntas y que tuvieran buen contraste en los dos modos.

**Tipografías**
Le pedí fuentes de Google Fonts que encajaran con el estilo de cada paleta. Elegí "DM Serif Display para los títulos y "Work Sans" para el texto. Las enlacé y las apliqué en el CSS yo misma.

**Modo claro/oscuro con LocalStorage**
Le pedí a la IA que me guiara paso a paso para montarlo, de forma sencilla y usando lo que hemos visto en clase (`querySelector`, `addEventListener`, `if`, funciones y LocalStorage). Primero me explicó la idea general y después cada línea del código, hasta que entendí qué hacía cada parte y por qué iba en ese orden. También la usé para resolver dudas concretas: cómo evitar el `else if`, por qué hay un listener dentro de otro y por qué el valor por defecto del botón puede ser claro u oscuro.

**Estructura base del proyecto**
La IA generó las carpetas, los 3 HTML con la estructura de Bootstrap y los archivos JS vacíos con comentarios. La usé para empezar con una organización clara y dedicar mi tiempo a la parte de JavaScript y al diseño.

### Dónde NO he usado IA y por qué

-

## Dónde falla mi proyecto

-
