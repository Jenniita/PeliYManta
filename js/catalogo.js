// =========================================================
// CATÁLOGO (index.html)
// =========================================================

// 1. Cargar películas desde la API y pintarlas como tarjetas
//    (cada tarjeta con data-id)

// 2. Delegación de eventos: UN solo listener en #catalogo
//    que detecte qué tarjeta o botón se ha pulsado (dataset)

// 3. Detalle NO semántico: crear el pop-up desde JS

// 4. Ir al detalle semántico: detalle.html?id=...

// 5. Buscador / filtros (métodos de array: filter, map, sort...)

//ESTADO
let peliculas = []; //Aquí guardaremos las películas que lleguen de la API

//CONSTANTES
const catalogo = document.querySelector("#catalogo");
const mensaje = document.querySelector("#mensaje");


// Decisión: función renderizar que pinta a partir del estado, porque así cada vez que cambien los datos solo hay que llamarla

function renderizar() {

    //Limpiamos el contenido
    catalogo.innerHTML = "";

    // Decisión: forEach con desestructuración, porque solo necesito algunos campos de cada película (y no escribir pelicula.title, pelicula.id... cada vez, porque es más largo)
    peliculas.forEach(({ id, title, poster_path, vote_average }) => {

        const columna = document.createElement("div"); //contenedor de las tarjetas. Como la rejilla de Bootstrap funciona con row, sus hijos son columnas
        columna.classList.add("col");

        columna.innerHTML = `
            <article class="card h-100 tarjeta" data-id="${id}">
                <img src="${URL_IMAGENES}${poster_path}" class="card-img-top" alt="Póster de ${title}">
                <div class="card-body">
                    <h2 class="card-title h6">${title}</h2>
                    <p class="card-text small">★ ${vote_average.toFixed(1)}</p>
                </div>
            </article>`;

        catalogo.appendChild(columna);
    });
}


// Decisión: try/catch, porque si falla la carga quiero mostrarle un mensaje al usuario (y no dejar que la página se quede en blanco con el error solo en la consola)

async function iniciar() {

    //Mostramos el mensaje de carga
    mensaje.textContent = "Cargando películas...";
    mensaje.classList.remove("d-none");

    try {
        peliculas = await obtenerVariasPaginas(1);
        console.log(peliculas); //Para ver qué llega (lo quitaremos después)

        mensaje.classList.add("d-none"); //Ya cargó: ocultamos el mensaje
        renderizar();

    } catch (error) {
        mensaje.textContent = "No se pudieron cargar las películas. Inténtalo de nuevo más tarde.";
    }
}

iniciar();
