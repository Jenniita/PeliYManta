// =========================================================
// API: todas las llamadas a TMDB
// Lo usan las 3 páginas, por eso va en un archivo aparte.
// =========================================================

// Obtener películas para el catálogo (populares, por ejemplo)

// Buscar películas por título

// Obtener el detalle de una película por su id

// Obtener dónde ver una película (/movie/{id}/watch/providers)

const API_KEY = '611856e8455c90dfef0ccbf6ee7d9e58';
const URL_BASE = 'https://api.themoviedb.org/3';
const URL_IMAGENES = 'https://image.tmdb.org/t/p/w500';
const IDIOMA = 'es-ES';
const REGION = 'ES'; // Para "Dónde verla" (plataformas en España)

// Decisión: <async/await>

async function obtenerPeliculas(pagina) {

    //Montamos la URL
    const url = `${URL_BASE}/movie/popular?api_key=${API_KEY}&language=${IDIOMA}&page=${pagina}`;

    //Hacemos la petición y esperamos la respuesta
    const respuesta = await fetch(url);

    // Decisión: comprobar respuesta.ok, porque fetch no da error si la API contesta con un fallo como 401 o 404 (y no fiarnos solo del try/catch, porque solo salta si falla la conexión)
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al cargar las películas`);
    }

    //Convertimos la respuesta a objeto de JavaScript
    const datos = await respuesta.json();

    //Solo devolvemos el array de películas
    return datos.results;
}


// Decisión: bucle for con await, porque espera a que llegue cada página antes de pedir la siguiente (y no forEach, porque no espera a los await y devolvería el array vacío)

async function obtenerVariasPaginas(cantidad) {

    let todas = []; //Aquí vamos juntando las películas de todas las páginas

    for (let pagina = 1; pagina <= cantidad; pagina++) {

        const peliculasPagina = await obtenerPeliculas(pagina);

        // Decisión: spread para crear un array nuevo con las anteriores y las nuevas (y no push, porque así no modifico el array anterior)
        todas = [...todas, ...peliculasPagina];
    }

    return todas;
}