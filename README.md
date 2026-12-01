# Peli & Manta
 
Tu catálogo de películas para planes de sofá: descubre películas, consulta su información y guarda tus favoritas.
 
## Cómo abrir y usar la aplicación
 
1. Descomprime el ZIP.
2. Abre la carpeta del proyecto en VS Code y lanza `index.html` con la extensión **Live Server** (clic derecho → *Open with Live Server*).
3. En el **catálogo** puedes buscar películas por título, filtrarlas por género y ordenarlas. Al pulsar una tarjeta se abre una ventana con más información.
4. Con el botón de favorito (en la tarjeta o en la ventana) guardas la película en **Favoritos**.
5. En **Favoritos** ves tus películas guardadas, cuántas tienes y su puntuación media, y puedes quitar cualquiera.
6. El botón **Modo oscuro / Modo claro** de la barra de navegación cambia el tema, y se recuerda aunque cierres el navegador.
La clave de la API va incluida en `js/api.js` para que la aplicación funcione al descomprimirla.
 
## Web desplegada
 
https://jenniita.github.io/PeliYManta/
 
Desplegada con GitHub Pages desde la rama `main`.
 
## Capturas
 
_(pendiente: una captura del catálogo, de la ventana modal y de favoritos, en modo claro y oscuro)_
 
## Estructura
 
```
├── index.html       → Catálogo (con el detalle en ventana modal)
├── favoritos.html   → Favoritos
├── css/styles.css   → Estilos propios y paleta de colores
├── js/
│   ├── tema.js             → Modo claro/oscuro
│   ├── api.js              → Clave, URLs y llamadas a la API
│   ├── storage.js          → Favoritos en localStorage
│   ├── catalogo.js         → Pantalla de catálogo
│   └── favoritos.js        → Pantalla de favoritos
└── img/
```
 
## Decisiones técnicas
 
### Datos y asincronía
 
**API de TMDB**
**Dónde:** `js/api.js` (clave, URLs y llamadas).
 
**Por qué:** TMDB, y no TVMaze (la API de ejemplo del enunciado), porque devuelve los datos en español (`language=es-ES`) y la sinopsis como texto limpio, mientras que TVMaze los da en inglés y con etiquetas HTML dentro. Tampoco OMDb, porque tiene menos información y no tiene datos de plataformas.
 
Para obtener la clave me registré en TMDB y la solicité como uso personal para un sitio web. Las URLs base las saqué de la documentación oficial de TMDB y las comprobé con el endpoint `/configuration`, que devuelve la URL base de las imágenes y los tamaños disponibles.
 
**Constantes de la API**
**Por qué:** guardo la clave y las URLs en constantes al principio de `api.js`, y no en un archivo aparte (`config.js`), porque solo ese archivo hace llamadas a la API. Al principio las tenía separadas para no subir la clave a GitHub, pero la web desplegada y el ZIP necesitan la clave para funcionar, así que separarla ya no aportaba nada.

Las constantes son:
- `URL_BASE`: dirección de la API (versión 3). Todas las peticiones empiezan por ahí.
- `URL_IMAGENES`: la API no devuelve la imagen completa, solo un trozo de ruta (`poster_path`). Hay que juntarla con esta URL, que incluye el tamaño (`[w342]`).

**Tamaño de las imágenes**
**Por qué:** al principio pedía los pósters en `w500`, pero el catálogo carga muchas películas a la vez y la página tardaba en mostrarse. He reducido el tamaño a `[w342]`, que es suficiente para el tamaño al que se ven las tarjetas, y así todo carga más rápido.
- `IDIOMA` y `REGION`: para recibir los datos en español y las plataformas de España.

**fetch con async/await**
**Dónde:** `obtenerPeliculas()` en `js/api.js` e `iniciar()` en `js/catalogo.js`.
 
**Por qué:** `async`/`await`, y no `.then()`, porque el código se lee de arriba abajo y es más fácil de seguir que encadenar callbacks.
 
**Comprobar la respuesta**
**Por qué:** compruebo `respuesta.ok` antes de usar los datos, porque `fetch` no da error si la API contesta con un fallo (por ejemplo, una clave incorrecta). Si la respuesta no es correcta, lanzo un error con `throw` para que lo capture el `catch`.
 
**try/catch**
**Por qué:** si la carga falla, el usuario ve un mensaje en la página, y no solo un error en la consola. Mientras se cargan los datos se muestra un mensaje de carga.
 
### Métodos de array
 
_(pendiente: ver la tabla de métodos más abajo)_
 
Los datos que llegan de la API se guardan en el estado y nunca se modifican: para buscar, filtrar y ordenar trabajo sobre copias.
 
### Funciones y sintaxis moderna
 
- **Función declarada** (`actualizarTextoBoton` en `tema.js`, `renderizar` en `catalogo.js`): las uso cuando necesito llamar al mismo código en varios momentos.
- **Funciones asíncronas** (`obtenerPeliculas`, `iniciar`): para las llamadas a la API.
- **Funciones flecha** como callbacks de los eventos y de `forEach`.
- **Template literals**: para montar la URL de la API y el HTML de cada tarjeta.
- **Desestructuración** en el parámetro del `forEach` de `renderizar()` (`{ id, title, poster_path, vote_average }`): saco directamente los campos que necesito, y no escribo `pelicula.title`, `pelicula.id`… cada vez.
- **Spread**: _(pendiente)_
### Eventos
 
- `DOMContentLoaded` en `tema.js`: como el script está en el `<head>`, el botón del tema todavía no existe cuando se ejecuta. Por eso el `click` va dentro de `DOMContentLoaded`. Es seguro porque ese evento solo ocurre una vez, así que el `click` se registra una sola vez. La alternativa era separar el archivo en dos (uno en el `<head>` y otro al final del `<body>`), pero preferí tener todo el tema junto.
- `click` en el botón del tema.
- _(pendiente: evento de teclado, búsqueda mientras se escribe, delegación en el catálogo)_
### DOM y estado
 
- Las películas viven en el estado (`let peliculas = []`), no en el HTML.
- La función `renderizar()` vuelve a pintar el catálogo a partir del estado cada vez que cambia, y no modifico las tarjetas una a una, porque sería fácil dejar algo desactualizado.
- El HTML de las tarjetas se genera desde los datos, y cada tarjeta guarda su id en `data-id`.
- Uso `classList` para mostrar u ocultar el mensaje de carga (`d-none`).
- Uso `dataset` en `tema.js` (`dataset.bsTheme`) para leer y cambiar el atributo `data-bs-theme` del `<html>`.
### Persistencia
 
**LocalStorage**
- **Tema:** guardo el tema elegido porque es una preferencia que tiene que mantenerse entre visitas. No uso sessionStorage porque se borraría al cerrar la pestaña.
- **Favoritos:** _(pendiente)_
### Interfaz y estilos
 
**Bootstrap 5**
**Dónde:** en las 2 pantallas (navbar, rejilla, formularios y botones).
 
**Por qué:** para la estructura y el responsive, sin tener que escribirlo todo a mano. Todo el responsive se hace con las clases de Bootstrap (`row`, `col-*`, `col-md-*`…), sin `@media` en mi CSS, para no mantener dos sistemas a la vez. Los colores y las fuentes los defino yo en `styles.css`, para que la web no tenga el aspecto típico de Bootstrap.

## CSS propio reducido al mínimo
- Todo lo que se podía hacer con utilidades de Bootstrap (márgenes, padding,
  colores de texto, alineación, flex) ha pasado a clases en el HTML.
- En `style.css` solo dejo lo que Bootstrap no cubre: la paleta
  "Ranking en tinta" (tinta, crema y granate como único color de acento)
  y la tipografía.


 
## Tabla de métodos de array
 
| Método | Dónde | Para qué | Mutable / Inmutable |
|--------|-------|----------|---------------------|
| `forEach` | `renderizar()` en `catalogo.js` | Recorrer las películas y crear una tarjeta por cada una | No modifica el array (no devuelve nada) |
| _(pendiente)_ | | | |
 
## Diseño
 
**Estilo:** retro, inspirado en las taquillas y los programas de mano de los cines antiguos, con un aire acogedor que encaja con el nombre "Peli & Manta".
 
**Paleta:** propuesta con ayuda de la IA, con versión clara y oscura. En el modo oscuro no me limité a invertir fondo y texto: aclaré algunos colores de acento para que se leyeran bien sobre fondo oscuro.
 
**Tipografías:** "DM Serif Display" para los títulos y "Work Sans" para el texto.
 
**Qué he aportado yo:** _(pendiente: elección de la paleta y las fuentes, logo, detalles visuales…)_
 
**Por qué encaja con la aplicación y con quien la va a usar:** _(pendiente)_
 
## Cómo cambiar la paleta de colores
 
Toda la paleta está en `css/styles.css`, en variables CSS:
- Apartado 2: colores del **modo claro** (`[data-bs-theme="light"]`).
- Apartado 3: colores del **modo oscuro** (`[data-bs-theme="dark"]`).
Cambiando los valores de esas variables cambia el color de toda la aplicación. Las variables también están conectadas con las de Bootstrap (`--bs-body-bg`, `--bs-body-color`), así que sus componentes usan los mismos colores.
 
## Reto personal
 
### Modo claro y oscuro que se recuerda
**Dónde:** en `js/tema.js`, enlazado en el `<head>` de las 2 pantallas.
 
**Por qué:** uso el atributo `data-bs-theme` que trae Bootstrap 5.3 en el `<html>`, así todos sus componentes cambian solos. Cargo el script en el `<head>` para que el tema se aplique antes de que se pinte la página y no haya parpadeo.
 
**Orden de prioridad:** si el usuario ya eligió un tema, se respeta. Si es su primera visita, se usa la preferencia de su sistema (`prefers-color-scheme`). Si no, claro por defecto. Lo hice con un valor por defecto y dos `if` seguidos, donde el último (el del usuario) es el que manda.
 
_(pendiente: otros añadidos)_
 
## Uso de IA
 
### Dónde he usado IA y por qué
 
**Paleta de colores**
Le pedí a la IA propuestas de paletas que no tuvieran el aspecto típico de una interfaz generada con IA. Me dio varias opciones, cada una con versión clara y oscura. La usé porque me ayudaba a ver rápido varias combinaciones que funcionaran bien juntas y que tuvieran buen contraste en los dos modos.
 
**Tipografías**
Le pedí fuentes de Google Fonts que encajaran con el estilo de cada paleta. Elegí "DM Serif Display" para los títulos y "Work Sans" para el texto. Las enlacé y las apliqué en el CSS yo misma.
 
**Modo claro/oscuro con LocalStorage**
Le pedí a la IA que me guiara paso a paso para montarlo, de forma sencilla y usando lo que hemos visto en clase (`querySelector`, `addEventListener`, `if`, funciones y LocalStorage). Primero me explicó la idea general y después cada línea del código, hasta que entendí qué hacía cada parte y por qué iba en ese orden. También la usé para resolver dudas concretas: cómo evitar el `else if`, por qué hay un listener dentro de otro y por qué el valor por defecto del botón puede ser claro u oscuro.
 
**Estructura base del proyecto**
La IA generó las carpetas, los HTML con la estructura de Bootstrap y los archivos JS vacíos con comentarios. La usé para empezar con una organización clara y dedicar mi tiempo a la parte de JavaScript y al diseño.
 
**Elección y configuración de la API**
Le pedí a la IA que me recomendara una API y me explicara por qué. Me guió en el registro en TMDB (qué tipo de uso elegir y qué clave copiar) y en dónde guardar la clave y las URLs. También le pregunté de dónde salían las URLs base, y me enseñó a comprobarlas yo misma en la documentación y con el endpoint `/configuration`.
 
**Carga de películas con fetch**
La IA me explicó primero cómo funcionan `fetch`, `async`/`await` y `try`/`catch`, y después me guió para escribir `obtenerPeliculas()` y la primera versión de `renderizar()`, siguiendo la misma estructura que usé en los ejercicios de clase.
 
**Revisión del enunciado**
Le pedí a la IA que comparara mi planteamiento con el enunciado. Me ayudó a ver que la aplicación tenía que tener 2 pantallas (con el detalle en ventana modal) y no 3, y qué requisitos me faltaban.
 
### Dónde NO he usado IA y por qué
 
- **Registro en TMDB y configuración de la clave:** lo hice yo siguiendo los pasos.
- **Comprobar que la API funciona:** probé yo los endpoints en el navegador. Cuando me dio el error "Invalid API key", revisé la clave hasta encontrar el fallo y conseguir que funcionara.
- **Nombre de la app:** la IA me dio varias ideas y elegí "Peli & Manta".
- **Despliegue en GitHub Pages:** lo hice yo desde VS Code y la configuración del repositorio.

## Dónde falla mi proyecto
 
- La clave de la API de TMDB es visible en la web desplegada: está en `está en js/api.js` y cualquiera puede verla con las herramientas de desarrollador. En una web solo de frontend esto no se puede evitar; la solución sería un backend que hiciera las peticiones a TMDB. Lo asumo porque la clave solo da acceso de lectura a datos públicos y se puede regenerar en cualquier momento.
 