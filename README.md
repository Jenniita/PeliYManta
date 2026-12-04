# Peli & Manta
 
Tu catálogo de películas para planes de sofá: descubre películas, consulta su información y guarda tus favoritas.
 
## Cómo abrir y usar la aplicación
 
1. Descomprime el ZIP.
2. Abre `index.html` con doble clic en el navegador. También se puede abrir desde VS Code con la extensión **Live Server** (clic derecho → *Open with Live Server*).
3. En el **catálogo** puedes buscar películas por título (la lista se actualiza mientras escribes), filtrarlas por género y ordenarlas por popularidad, nota, fecha o título. Pulsando **Escape** en el buscador se borra la búsqueda.
4. Al pulsar una tarjeta se abre una ventana con más información: título original, estreno, puntuación y sinopsis.
5. Con el corazón (en la tarjeta o en la ventana) guardas la película en **Favoritos** o la quitas.
6. El botón **Cargar más** añade la siguiente página de películas al catálogo.
7. En **Favoritos** ves tus películas guardadas, cuántas tienes y su puntuación media, y puedes quitar cualquiera. Si no tienes ninguna, un mensaje te invita a añadir alguna.
8. El botón **Modo oscuro / Modo claro** de la barra de navegación cambia el tema, y se recuerda aunque cierres el navegador.

La clave de la API va incluida en `js/api.js` para que la aplicación funcione al descomprimirla.
 
## Web desplegada
 
https://jenniita.github.io/PeliYManta/
 
Desplegada con GitHub Pages desde la rama `main`.
 
## Capturas

<!-- ⚠️ REVISAR: haz las capturas, guárdalas en img/capturas/ con estos nombres (o cambia las rutas) -->

**Catálogo**
![Catálogo](img/capturas/catalogo.png)

**Ventana modal de detalle**
![Detalle en ventana modal](img/capturas/modal.png)

**Favoritos**
![Favoritos](img/capturas/favoritos.png)

**Favoritos sin películas guardadas**
![Favoritos vacío](img/capturas/favoritos-vacio.png)

**Modo oscuro**
![Catálogo en modo oscuro](img/capturas/catalogo-oscuro.png)
 
## Estructura
 
```
├── index.html       → Catálogo (con el detalle en ventana modal)
├── favoritos.html   → Favoritos
├── css/styles.css   → Estilos propios y paleta de colores
├── js/
│   ├── tema.js             → Modo claro/oscuro
│   ├── api.js              → Clave, URLs y llamadas a la API
│   ├── storage.js          → Leer, guardar y alternar favoritos en localStorage
│   ├── catalogo.js         → Pantalla de catálogo
│   └── favoritos.js        → Pantalla de favoritos
└── img/                    → Icono, imagen para películas sin póster y capturas
```

Los scripts se cargan en este orden: `api.js` → `storage.js` → `catalogo.js` (o `favoritos.js`), porque cada archivo usa funciones y constantes de los anteriores.
 
## Decisiones técnicas
 
### Datos y asincronía
 
**API de TMDB**
**Dónde:** `js/api.js` (clave, URLs y llamadas).
 
**Por qué:** TMDB, y no TVMaze (la API de ejemplo del enunciado), porque devuelve los datos en español (`language=es-ES`) y la sinopsis como texto limpio, mientras que TVMaze los da en inglés y con etiquetas HTML dentro. Tampoco OMDb, porque tiene menos información.
 
Para obtener la clave me registré en TMDB y la solicité como uso personal para un sitio web. Las URLs base las saqué de la documentación oficial de TMDB y las comprobé con el endpoint `/configuration`, que devuelve la URL base de las imágenes y los tamaños disponibles.
 
**Constantes de la API**
**Por qué:** guardo la clave y las URLs en constantes al principio de `api.js`, y no en un archivo aparte (`config.js`), porque solo ese archivo hace llamadas a la API. Al principio las tenía separadas para no subir la clave a GitHub, pero la web desplegada y el ZIP necesitan la clave para funcionar, así que separarla ya no aportaba nada.

Las constantes son:
- `URL_BASE`: dirección de la API (versión 3). Todas las peticiones empiezan por ahí.
- `URL_IMAGENES`: la API no devuelve la imagen completa, solo un trozo de ruta (`poster_path`). Hay que juntarla con esta URL, que incluye el tamaño (`w342`).
- `IDIOMA`: para recibir los datos en español.

**Tamaño de las imágenes**
**Por qué:** al principio pedía los pósters en `w500`, pero el catálogo carga muchas películas a la vez y la página tardaba en mostrarse. He reducido el tamaño a `w342`, que es suficiente para el tamaño al que se ven las tarjetas, y así todo carga más rápido.

**fetch con async/await**
**Dónde:** `obtenerPeliculas()` y `obtenerGeneros()` en `js/api.js`; `iniciar()` y el botón "Cargar más" en `js/catalogo.js`.
 
**Por qué:** `async`/`await`, y no `.then()`, porque el código se lee de arriba abajo y es más fácil de seguir que encadenar callbacks.

Los géneros se piden antes que las películas, porque las tarjetas necesitan los nombres de los géneros para pintarse.
 
**Comprobar la respuesta**
**Por qué:** compruebo `respuesta.ok` antes de usar los datos, porque `fetch` no da error si la API contesta con un fallo (por ejemplo, una clave incorrecta). Si la respuesta no es correcta, lanzo un error con `throw`. Las funciones de `api.js` no tienen `try/catch`: el error sube hasta quien las llama, que es quien decide qué mensaje enseñar.
 
**try/catch**
**Dónde:** en `iniciar()` y en el botón "Cargar más".

**Por qué:** si la carga falla, el usuario ve un mensaje en la página, y no solo un error en la consola. Mientras se cargan los datos se muestra un mensaje de carga.

**Cargar más películas**
**Por qué:** TMDB devuelve siempre 20 películas por página y no se puede cambiar. Al principio cargaba varias páginas seguidas, pero tardaba más en mostrarse la página. Ahora cargo una al empezar, y el botón "Cargar más" pide **solo** la página siguiente y la añade con spread a las que ya había (y no vuelve a pedir todas, que repetiría peticiones).
 
### Métodos de array
 
Uso 9 métodos de array distintos (ver la tabla más abajo), entre ellos `sort`, que es mutable y lo uso a propósito sobre una copia.
 
Los datos que llegan de la API se guardan en el estado y nunca se modifican: `filter` siempre devuelve un array nuevo, y antes de ordenar con `sort` hago una copia con spread.
 
### Funciones y sintaxis moderna
 
- **Funciones declaradas** (`renderizar`, `obtenerVisibles`, `abrirDetalle`, `selectGeneros`, `obtenerNombresGeneros`, `renderizarFavoritos`, y las de `storage.js`): las uso cuando necesito llamar al mismo código en varios momentos.
- **Funciones asíncronas** (`obtenerPeliculas`, `obtenerGeneros`, `iniciar`): para las llamadas a la API.
- **Funciones flecha** como callbacks de los eventos y de los métodos de array (`filter`, `some`, `reduce`…).
- **Template literals**: para montar las URLs de la API, el HTML de cada tarjeta y algunos textos (`★ ${nota}`).
- **Desestructuración** en el parámetro del `forEach` de `renderizar()` (`{ id, title, poster_path, vote_average, genre_ids }`), en `selectGeneros()` (`{ id, name }`) y en el parámetro de `abrirDetalle()`: saco directamente los campos que necesito, y no escribo `pelicula.title`, `pelicula.id`… cada vez.
- **Spread**:
  - `[...generos]` y `[...visibles]`: copias antes de ordenar con `sort`, para no modificar el original.
  - `[...peliculas, ...pelisNuevas]`: juntar las películas que ya había con las de "Cargar más".
  - `[...favoritos, pelicula]`: añadir una favorita creando un array nuevo (y no con `push`, que modifica el array).
- **Operador ternario**: para los datos que pueden faltar (póster, fecha, sinopsis) y para elegir el icono del corazón (relleno o vacío).

### Eventos
 
Uso 5 tipos de evento distintos:
- `change` en el select de género y en el de orden: guardan la opción elegida en el estado y vuelven a pintar.
- `input` en el buscador: la lista se actualiza mientras escribo (y no `change`, que solo salta al salir del campo).
- `keydown` en el buscador: con la tecla **Escape** se borra la búsqueda. Es el evento de teclado del enunciado.
- `click`: botón del tema, botón "Cargar más", corazón de la ventana modal y las dos delegaciones.
- `DOMContentLoaded` en `tema.js`: como el script está en el `<head>`, el botón del tema todavía no existe cuando se ejecuta. Por eso el `click` va dentro de `DOMContentLoaded`. Es seguro porque ese evento solo ocurre una vez, así que el `click` se registra una sola vez. La alternativa era separar el archivo en dos (uno en el `<head>` y otro al final del `<body>`), pero preferí tener todo el tema junto.

**Delegación de eventos**
- En `#catalogo`: un solo listener para todas las tarjetas. Con `closest` busco la tarjeta pulsada y leo su `data-id`. Si se ha pulsado el corazón (`.boton-like`), guardo o quito la favorita y **no** abro la ventana modal; si se ha pulsado el resto de la tarjeta, abro el detalle.
- En `#lista-favoritas`: un solo listener para todos los botones "Quitar".

**Por qué:** las tarjetas se crean desde JS y se vuelven a crear cada vez que se filtra, se busca o se ordena, así que un listener en cada tarjeta habría que volver a ponerlo cada vez.

### DOM y estado
 
- Los datos viven en el estado, no en el HTML:
  - `peliculas` y `generos`: lo que llega de la API.
  - `generoActivo`, `textoBusqueda` y `ordenActivo`: lo que ha elegido el usuario en los filtros.
  - `paginaActual`: la última página pedida, para "Cargar más".
  - `peliculaAbierta`: la película que se está viendo en la ventana modal, para que su botón de favorito sepa cuál guardar.
- Todos los eventos siguen el mismo patrón: **cambian el estado y llaman a `renderizar()`**. `renderizar()` vuelve a pintar el catálogo a partir del estado, y no modifico las tarjetas una a una, porque sería fácil dejar algo desactualizado.
- `obtenerVisibles()` decide qué películas se ven y en qué orden (filtro por género, por título y orden), y `renderizar()` solo las pinta.
- El HTML de las tarjetas se genera desde los datos con template literals, y cada tarjeta guarda su id en `data-id`.
- La ventana modal ya existe en el HTML y la relleno con `textContent`, porque solo cambian los datos.
- Uso `classList` para:
  - mostrar u ocultar los mensajes (`d-none`);
  - cambiar el corazón entre vacío y relleno (`bi-heart` ↔ `bi-heart-fill`).
- Uso `dataset` para leer el `data-id` de las tarjetas y en `tema.js` (`dataset.bsTheme`) para cambiar el atributo `data-bs-theme` del `<html>`.

### Persistencia
 
**LocalStorage**
- **Tema:** guardo el tema elegido porque es una preferencia que tiene que mantenerse entre visitas. No uso sessionStorage porque se borraría al cerrar la pestaña.
- **Favoritos:** se guardan con la clave `"favoritos"`. Como localStorage solo guarda texto, convierto el array con `JSON.stringify` al guardar y con `JSON.parse` al leer. Si todavía no hay nada guardado, `leerFavoritos()` devuelve un array vacío y la aplicación funciona igual.
  - Guardo la película entera y no solo su id, para que `favoritos.html` pueda pintar las tarjetas y calcular la media sin volver a llamar a la API.
  - Las funciones están en `storage.js` porque las usan las dos páginas: el catálogo para guardar y favoritos para leer y quitar.
  - `alternarFavorito()` sirve para el corazón de la tarjeta y el de la ventana modal: con `some` miro si ya está; si está la quito con `filter`, y si no la añado con spread.

### Interfaz y estilos
 
**Bootstrap 5.3**
**Dónde:** en las 2 pantallas (navbar, rejilla, formularios, botones, tarjetas y ventana modal).
 
**Por qué:** para la estructura y el responsive, sin tener que escribirlo todo a mano. Todo el responsive se hace con las clases de Bootstrap (`row`, `row-cols-*`, `col-md-*`, `navbar-expand-lg`…), sin `@media` en mi CSS, para no mantener dos sistemas a la vez. Los colores y las fuentes los defino yo en `styles.css`, para que la web no tenga el aspecto típico de Bootstrap.

- **Navbar:** parto del ejemplo oficial de Bootstrap 5.3 (con el menú que se despliega en el móvil) y le cambio el aspecto: sin fondo gris, con una línea inferior y los enlaces en mayúsculas.
- **Ventana modal:** la estructura es la del componente Modal de Bootstrap. La abro desde mi JS con `new bootstrap.Modal(...)` y `.show()`, porque primero tengo que rellenarla con los datos de la película.
- **Iconos:** el corazón de favoritos es de **Bootstrap Icons** (`bi-heart` y `bi-heart-fill`), cargado como fuente. Así puedo cambiar entre vacío y relleno con `classList`, y funciona también abriendo el `index.html` con doble clic.

## CSS propio reducido al mínimo

- Todo lo que se podía hacer con utilidades de Bootstrap (márgenes, padding, colores de texto, alineación, flex, bordes) está en clases en el HTML.
- En `styles.css` solo dejo lo que Bootstrap no cubre: la paleta "Ranking en tinta" (tinta, crema y granate como único color de acento), las tipografías, la doble línea de la cabecera y el pie, y la etiqueta de la nota.
- También tengo tres clases propias pequeñas que reutilizo en el HTML: `.fuente-titulos`, `.fuente-rotulos` y `.color-principal`.
 
## Tabla de métodos de array
 
| Método | Dónde | Para qué | Mutable / Inmutable |
|--------|-------|----------|---------------------|
| `map` | `obtenerNombresGeneros()` | Convertir cada id de género en su nombre | Inmutable (devuelve un array nuevo) |
| `find` | `obtenerNombresGeneros()` y delegación de `#catalogo` | Buscar un género por su id / la película pulsada por su id | Inmutable (no modifica el array) |
| `join` | `obtenerNombresGeneros()` | Unir los nombres de los géneros en un texto ("Acción - Aventura") | Inmutable |
| `filter` | `obtenerVisibles()`, `alternarFavorito()` y quitar en `favoritos.js` | Filtrar por género y por título / quitar una favorita | Inmutable (devuelve un array nuevo) |
| `includes` | `obtenerVisibles()` | Saber si una película tiene el género elegido | Inmutable |
| `sort` | `selectGeneros()` y `obtenerVisibles()` | Ordenar los géneros A–Z y las películas por popularidad, nota, fecha o título | **Mutable**: lo uso a propósito sobre una copia hecha con spread, para no modificar los datos de la API |
| `some` | `alternarFavorito()`, `renderizar()` y `abrirDetalle()` | Saber si una película ya está en favoritos | Inmutable (devuelve true o false) |
| `reduce` | `renderizarFavoritos()` | Sumar las notas de las favoritas para calcular la media | Inmutable (devuelve un valor) |
| `forEach` | `selectGeneros()`, `renderizar()` y `renderizarFavoritos()` | Recorrer los géneros y las películas para crear opciones y tarjetas | No modifica el array (no devuelve nada) |
 
## Diseño
 
**Estilo:** revista de cine impresa, en la versión que llamé "Ranking en tinta". La referencia fue un catálogo de películas en tríptico, con secciones por género, pósters con sombra y fichas con los datos debajo. Lo adapté a una sola tinta con un único color de acento, para que encaje con el nombre "Peli & Manta": una revista para elegir qué ver en el sofá.

**Paleta:** tinta negra, papel crema y granate como único color de acento (en la nota, el "&" del nombre y los antetítulos). Fue propuesta con ayuda de la IA y tiene versión clara y oscura. En el modo oscuro no me limité a invertir fondo y texto: aclaré el granate para que se leyera bien sobre fondo oscuro.
 
**Tipografías:** "DM Serif Display" para los títulos (aire de cabecera de revista), "Work Sans" para el texto y "Bebas Neue" para las notas.

**Detalles de revista:**
- Cabecera tipo portada: "Nº 01 · Diciembre 2026", el nombre en grande y un lema.
- Antetítulo sobre el título de cada página ("Sección · En cartelera", "Sección · Tu colección") y una entradilla en cursiva al lado.
- Separadores con una línea y un adorno ✦ en el centro, y un remate "— ✦ ✦ ✦ —" al final de la sección.
- Tarjetas sin caja: el póster con sombra, la nota en una etiqueta en la esquina y los géneros en mayúsculas pequeñas.
- Doble línea bajo la cabecera y sobre el pie, como el corte de una página.
 
**Qué he aportado yo:**
<!-- ⚠️ REVISAR: deja solo lo que sea cierto y escríbelo con tus palabras -->
- La idea del estilo revista y la imagen de referencia del tríptico.
- Elegir entre varias propuestas: probé una versión con un color por género y la descarté porque complicaba mucho el código y la paleta. Me quedé con la de una sola tinta y un acento.
- Elegir qué detalles añadir (antetítulo, separadores…) y cuáles dejar fuera.
- Decidir que todo lo posible se hiciera con clases de Bootstrap y reducir mi CSS al mínimo.
- Cambiar el icono del corazón para que funcione abriendo la página con doble clic.
 
**Por qué encaja con la aplicación y con quien la va a usar:** la app es para alguien que quiere elegir una película para ver en casa, con calma. Una revista de cine es justo eso: un formato para hojear y descubrir películas. Los colores cálidos de papel y la tipografía de revista dan un aire acogedor, que encaja con la idea de "peli y manta", y al usar un solo color de acento, lo importante (la nota y los favoritos) destaca sin distraer de los pósters.
 
## Cómo cambiar la paleta de colores
 
Toda la paleta está en `css/styles.css`, en variables CSS:
- Apartado 2: colores del **modo claro** (`[data-bs-theme="light"]`).
- Apartado 3: colores del **modo oscuro** (`[data-bs-theme="dark"]`).

Cambiando los valores de esas variables cambia el color de toda la aplicación. En el apartado 4 las variables están conectadas con las de Bootstrap (`--bs-body-bg`, `--bs-body-color`, `--bs-border-color`…), así que sus componentes y sus clases de utilidad usan los mismos colores.
 
## Reto personal
 
### Modo claro y oscuro que se recuerda
**Dónde:** en `js/tema.js`, enlazado en el `<head>` de las 2 pantallas.
 
**Por qué:** uso el atributo `data-bs-theme` que trae Bootstrap 5.3 en el `<html>`, así todos sus componentes cambian solos. Cargo el script en el `<head>` para que el tema se aplique antes de que se pinte la página y no haya parpadeo.
 
**Orden de prioridad:** si el usuario ya eligió un tema, se respeta. Si es su primera visita, se usa la preferencia de su sistema (`prefers-color-scheme`). Si no, claro por defecto. Lo hice con un valor por defecto y dos `if` seguidos, donde el último (el del usuario) es el que manda.

### Cargar más películas
**Dónde:** botón "Cargar más" en `catalogo.js`.

**Qué hace:** pide la siguiente página a TMDB y la añade a las películas que ya hay, respetando los filtros, la búsqueda y el orden que estén elegidos. Uso un estado (`paginaActual`) para saber qué página toca pedir, y tiene su propio `try/catch` por si falla la conexión.

### Borrar la búsqueda con Escape
**Dónde:** evento `keydown` en el buscador.

**Qué hace:** al pulsar Escape se vacían el buscador y el estado `textoBusqueda`, y vuelven a salir todas las películas.
 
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
Le pedí a la IA que comparara mi planteamiento con el enunciado. Me ayudó a ver que la aplicación tenía que tener 2 pantallas (con el detalle en ventana modal) y no 3, y qué requisitos me faltaban (por ejemplo, el evento de teclado y marcar favoritas desde la ventana modal).

**Diseño estilo revista**
Le pedí ideas para que la web no pareciera una plantilla de Bootstrap, y maquetas visuales para ver cada idea antes de tocar el código. A partir de ahí elegí el estilo y los detalles. También me ayudó a pasar la mayor parte de mis estilos a clases de Bootstrap y a reducir mi CSS.

**Dudas de Bootstrap**
La usé para entender las partes del navbar y de la ventana modal, y me ayudó a ver que algunos ejemplos que encontré eran de Bootstrap 6 y no funcionaban con la versión 5.3 que uso.

**Favoritos en LocalStorage**
Me guió paso a paso para hacer los favoritos con localStorage y el botón "Cargar más". Le pedí que me lo explicara antes de ver el código. El código lo fui escribiendo y adaptando yo.

 
### Dónde NO he usado IA y por qué
 
**JavaScript de los filtros**
El filtro por género, el buscador y el orden (`obtenerVisibles()` y sus eventos en `js/catalogo.js`) los he ido haciendo en base a los ejercicios que ya habíamos hecho en clase. Guardar la opción elegida en un estado, filtrar con `filter`, ordenar con `sort` y volver a pintar. La excepción es `localeCompare`, para ordenar textos alfabéticamente, que lo apliqué con ayuda de la IA.

**Registro en TMDB y configuración de la clave**
La IA me indicó los pasos, pero el registro, la solicitud de la clave y su configuración los hice yo, porque es una cuenta personal.

**Comprobar que la API funciona**
Probé yo los endpoints en el navegador, porque quería ver directamente qué datos devolvía la API. Cuando me dio el error "Invalid API key", revisé la clave hasta encontrar el fallo y conseguir que funcionara.

**Despliegue en GitHub Pages**
Lo hice yo desde VS Code y la configuración del repositorio, porque son pocos pasos y no necesitaba ayuda.

**Elección del nombre y del icono**
La IA me dio ideas para el nombre de la app, pero "Peli & Manta" lo elegí yo. El icono del corazón lo busqué y lo elegí yo en Bootstrap Icons. Son decisiones de gusto personal y quería tomarlas yo.


## Dónde falla mi proyecto
 
- La clave de la API de TMDB es visible en la web desplegada: está en `js/api.js` y cualquiera puede verla con las herramientas de desarrollador. En una web solo de frontend esto no se puede evitar; la solución sería un backend que hiciera las peticiones a TMDB. Lo asumo porque la clave solo da acceso de lectura a datos públicos y se puede regenerar en cualquier momento.
- El buscador y el filtro por género solo buscan entre las películas que ya están cargadas. Si una película no está en las páginas pedidas, no aparece aunque exista en TMDB. Para buscar en todo TMDB habría que hacer una petición a la API con cada búsqueda.
- El orden también se aplica solo a lo cargado: "Mejor valoradas" son las mejores de las que se han cargado, no las mejores de TMDB.
- En Favoritos no se ven los géneros de las películas, porque los nombres de los géneros vienen de la API y esa página no la llama.
- Algunas películas no tienen sinopsis en español; en ese caso se muestra un texto por defecto.
- "Cargar más" podría traer alguna película repetida si la lista de populares de TMDB cambia entre una petición y otra.