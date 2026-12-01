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


// Decisión: bucle for con await, porque espera a que llegue cada página antes de pedir la siguiente (y no forEach, porque no espera a los await y devolvería el array vacío)

//Funcion para obtener varias paginas
async function obtenerVariasPaginas(cantidad) { //cantidad son el numero de paginas que queremos

    let todas = []; //Aquí vamos juntando las películas de todas las páginas. Empieza vacio y se va llenando

    //Bucle for, empieza en 1 y sigue mientras NO se pase de cantidad, sumando 1 en cada vuelta. Se usa un for y no un forEach porque el for espera a cada await antes de pasar a la siguiente vuelta 
    for (let pagina = 1; pagina <= cantidad; pagina++) {

        //Pedimos una pagina y esperamos a que llegue
        const peliculasPagina = await obtenerPeliculas(pagina);

        // Decisión: spread para crear un array nuevo con las anteriores y las nuevas (y no push, porque así no modifico el array anterior)
        todas = [...todas, ...peliculasPagina]; //El spread saca los elementos de cada array y los mete en uno nuevo. Si "todas" tenia 20 y llegan otras 20, el nuevo tiene 40
    }

    return todas; //Cuando el bucle temina, devuelve todas las paginas juntas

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