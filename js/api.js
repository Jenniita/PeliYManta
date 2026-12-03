// =========================================================
// API: constantes y llamadas a TMDB
// Lo usa el catálogo. Las funciones no capturan errores:
// los lanzan con throw para que los gestione quien las llama.
// =========================================================

//CONSTANTES 

const API_KEY = '611856e8455c90dfef0ccbf6ee7d9e58'; //API de mi TMDB
const URL_BASE = 'https://api.themoviedb.org/3'; //Cogida de la documentación de TMDB
const URL_IMAGENES = 'https://image.tmdb.org/t/p/w342'; //Cogida de la documentación de TMDB
const IDIOMA = 'es-ES';
const REGION = 'ES'; // Para "Dónde verla" (plataformas en España)

//Como las funciones de abajo las usan, las instanciamos arriba. También, como api.js se carga antes que catalogo.js en el HTML, catalojo.js TAMBIEN puede usar URL_IMAGES

// Decisión: <async/await>

//Llamada a la API
//Funcion para obtener las peliculas. ASYNC avisa que dentro hay operaciones que tardan. Sin el async NO podemos usar AWAIT
async function obtenerPeliculas(pagina) { //pagina es el parametro, para que esta funcion sirva para cualquier pagina, sin necesidad de repetir el codigo

    //Montamos la URL. Esta es la URL entera de la petición, usando las comillas invertidas, podemos usar las constantes que hemos declarado arriba y el parametro de la pagina
    const url = `${URL_BASE}/movie/popular?api_key=${API_KEY}&language=${IDIOMA}&page=${pagina}`; //Se ha sacado la direccion de la pagina "popular" de la documentacion

    //Hacemos la petición y esperamos la respuesta
    const respuesta = await fetch(url); //fetch(url) hace la peticion a esa url -> la constante que hemos hecho arriba. Await espera hasta que TMDB conteste

    // Decisión: comprobar respuesta.ok, porque fetch no da error si la API contesta con un fallo como 401 o 404 (y no fiarnos solo del try/catch, porque solo salta si falla la conexión)
    if (!respuesta.ok) { //respuesta.ok vale true si el codigo está entre 200 y 299, con el '!' negamos --> Si la respuesta NO está bien
        throw new Error(`Error ${respuesta.status} al cargar las películas`); //Lanza un error, la funcion se corta y el error sube hasta el catch de iniciar() de catalogo.js
    }

    //Convertimos la respuesta a objeto de JavaScript
    const datos = await respuesta.json(); 

    //Solo devolvemos el array de películas, que es lo que necesita el catalogo
    return datos.results;
}

//Función para pedir los generos
async function obtenerGeneros() {

    //constante de la url que pide los generos a la API
    const url = `${URL_BASE}/genre/movie/list?api_key=${API_KEY}&language=${IDIOMA}`

    //respuesta
    const respuesta = await fetch(url)

    //Igual que en las otras funciones, si la respuesta no es la que esperamos, lanzamos un mensaje

    if(!respuesta.ok){
        throw new Error (`Error ${respuesta.status} al cargar los generos`)
    }

    //guardamos los datos de la respuesta

    const datos = await respuesta.json()

    return datos.genres; //Array de id y nombre

}