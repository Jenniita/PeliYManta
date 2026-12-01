// =========================================================
// CATÁLOGO (index.html)
// =========================================================

// 1. Cargar películas desde la API y pintarlas como tarjetas
//    (cada tarjeta con data-id) HECHO

// 2. Delegación de eventos: UN solo listener en #catalogo
//    que detecte si se pulsa la tarjeta o el botón de favorito

// 3. Detalle en ventana modal creada desde JS

// 4. Marcar / desmarcar favoritos (localStorage)

// 5. Buscador, filtro por género y orden (métodos de array)

//arrays vacios, que se iran llenando con lo que se vaya pidiendo
let peliculas = []; //Aquí guardaremos las películas que lleguen de la API
//array de los generos, donde se iran guardando
let generos = [] //lista de generos id, y name, para traducir los genres_ids de la API

//ESTADOS
let generoActivo = "Todos" //id del genero elegido en el select
let textoBusqueda = "" //Lo que el usuario ha escrito en el buscador, ahora mismo está vacio, no hay nada
//Ordenar por el orden que haya. De defecto está por popularidad
let ordenActivo = "popularidad"


//CONSTANTES del HTML
const catalogo = document.querySelector("#catalogo"); //section donde se guardarán las peliculas
const mensaje = document.querySelector("#mensaje"); //div que guardará el mensaje de estado (cargando, error, sin resultados...)

//PARA EL FILTRO DE GENERO - El select
const filtroGenero = document.querySelector("#filtro-genero")
//PARA EL BUSCADOR 
const buscador = document.querySelector("#buscador")
//PARA EL ORDEN - Otro Select
const orden = document.querySelector("#orden")



// -------------- GENEROS ----------------

//Para traducir los numeros a nombres en los generos

function obtenerNombresGeneros(ids) {

    //Recorremos cada numero y creamos un array nuevo con el nombre, que es lo que queremos. Con el find, encontramos el primero que tenga ese id y cuando lo encuentre, cogeremos el nombre de ese find. Por eso genero.name. Como son ids unicos, nunca va a haber dos iguales, cada numero corresponde a un genero, por eso podemos usar find.
    const nombres = ids.map(id => {
        //Buscamos en la lista de generos, el que tenga ese id
        const genero = generos.find(genero => genero.id === id)

        //Si no existe devolvemos texto vacio
        if (genero === undefined) {
            return ""
        } else { //Si existe, devolvemos el nombre del genero, no el id al que corresponde
            return genero.name;
        }
    })

    return nombres.join(" - ")
}

//Para rellenar las opciones del select en el HTML del filtro de genero, que nos vamos a traer de la API en vez de escribirlas a mano en el HTML, asi si se añadieran nuevos generos, se añadirian directamente en el select

function selectGeneros() {

    //Usamos sort, con un spead para que no me modifique el array directamente, y traernos los generos ordenados alftabeticamente
    const generosOrdenados = [...generos].sort((a, b) => a.name.localeCompare(b.name)) // Con ayuda de la IA, he aplicado el metodo localeCompare que sirve para comparar textos y ordenarlos alfabeticamente

    //Ahora con un foreach vamos a ir recorriendo 
    generosOrdenados.forEach(({ id, name }) => {
        const opcionesSelect = document.createElement("option")

        opcionesSelect.value = id; // Lo que lee el JS al elegir: el id
        opcionesSelect.textContent = name;  // Lo que ve el usuario: el nombre 

        filtroGenero.appendChild(opcionesSelect);
    })
}

//---------------------- FILTRAR POR GENEROS ---------------

// Decisión: función obtenerVisibles con filter, porque devuelve un array nuevo solo con las películas del género elegido (y si no hay filtro, devuelve el array completo sin tocarlo)
function obtenerVisibles() {

    let visibles = peliculas; //variable para guardar las peliculas y no editar el array original



    // Si el género activo es distinto de "todos", es cuando filtramos
    if (generoActivo !== "Todos") {
        // Number() porque el select da el id como texto ("878") y genre_ids tiene números (878)
        visibles = visibles.filter(pelicula => pelicula.genre_ids.includes(Number(generoActivo)));
    }

    //Si hay texto en el buscador, de las que quedan, nos quedamos con las que contengan el titulo
    if (textoBusqueda != "") {
        visibles = visibles.filter(pelicula => pelicula.title.toLowerCase().includes(textoBusqueda.toLocaleLowerCase()))
    }

    //PARA EL ORDEN de popular, fehca y nota

    //hacemos un spread de visibles, porque como vamos a aplicar sort para el orden, no queremos que se modifique el array

    visibles = [...visibles]
    switch (ordenActivo) {
        case "popularidad":
            visibles.sort((a, b) => b.popularity - a.popularity) //comparamos la popularidad, que es uno de las claves del objeto "popularity"
            break;

        case "nota":
            visibles.sort((a, b) => b.vote_average - a.vote_average) //Aqui ordenamos por la nota media
            break;

        case "fecha":
            visibles.sort((a, b) => b.release_date.localeCompare(a.release_date)) //Aqui ordenamos por fecha de salida, pero como el valor de release_date es un String, tenemos que usar localeCompare
            break;
    }

    return visibles;

}

// -------------- RENDERIZAR ----------------

// Decisión: función renderizar que pinta a partir del estado, porque así cada vez que cambien los datos solo hay que llamarla

function renderizar() {

    //Limpiamos el contenido
    catalogo.innerHTML = "";

    const visibles = obtenerVisibles();

    //Si no hay peliculas, avisamos de que no hay coincidencias
    if (visibles.length === 0) {
        mensaje.textContent = "No hay coincidencias con su búsqueda"
        mensaje.classList.remove("d-none")
    } else {
        mensaje.classList.add("d-none")
    }

    // Decisión: forEach con desestructuración, porque solo necesito algunos campos de cada película (y no escribir pelicula.title, pelicula.id... cada vez, porque es más largo)
    visibles.forEach(({ id, title, poster_path, vote_average, genre_ids }) => { //Los nombres salen de los campos que devuelve TMDB


        const tarjeta = document.createElement("div"); //contenedor de las tarjetas. Como la rejilla de Bootstrap funciona con row, sus hijos son columnas
        tarjeta.classList.add("col"); //Le ponemos la clase col de la rejilla de boostrap

        //Si no hay poster, para que no de problemas. El ? : es un ternario, si hay poster, usa la URL_IMAGENES, si no hay, la imagen sin poster
        const imagen = poster_path ? `${URL_IMAGENES}${poster_path}` : "img/sin-poster.png"

        //card con las clases de bootstrap. "tarjeta" es clase propia, para luego encontrarla con closest para darle estilos. data-id guarda el id de la pelicula en la tarjeta. Se usará para el detalle y añadirla a favoritos. El h2 tiene la clase h6 para que esteticamente se vea con las propiedades de un h6, aunque semanticamente es un h2. El tofixed es para redondear a dos decimales, para la puntuacion media.
        tarjeta.innerHTML = `
            <article class="card h-100 tarjeta border-0 bg-transparent" data-id="${id}">
                 <img src="${imagen}" class="card-img-top shadow" alt="Póster de ${title}">
                <button id="boton-like" type="button" class="btn btn-icon btn-dark rounded-circle p-2 d-flex align-items-center justify-content-center position-absolute top-0 start-0 m-2" aria-label="Añadir ${title} a favoritos">
                    <svg width="20" height="20" fill="currentColor" aria-hidden="true"><use href="img/favorito.svg#favorito"></use></svg>
                </button>
                  <div class="card-body px-0 pb-0">
                     <h2 class="card-title h6">${title}</h2>
                     <p class="card-text small text-uppercase text-body-secondary mb-1">${obtenerNombresGeneros(genre_ids)}</p>
                     <p class="card-text badge nota fuente-rotulos fs-6 position-absolute top-0 end-0">★ ${vote_average.toFixed(1)}</p>
                     </div>
                </article>`;

        catalogo.appendChild(tarjeta); //Metemos la tarjeta en el catalogo
    });
}

// -------------- EVENTOS ----------------

//Evento para el FILTRO GENEROS, -Seccion- , por eso tiene un CHANGE, para que funcione cuando se cambie la opcion

filtroGenero.addEventListener("change", () => {
    generoActivo = filtroGenero.value //Guardamos en el estado generoActivo el valor del filtro elegido
    renderizar() //Y renderizamos
})

//Evento para el INPUT, para la busqueda

buscador.addEventListener("input", () => {
    //Aplicamos en el estado de textoBusqueda, el valor, es decir el texto, que haya en el buscador, y le aplicamos trim para quitar los espacios del principio y del final
    textoBusqueda = buscador.value.trim()
    renderizar() //Y llamamos a la funcion de renderizar, porque sino, es que no renderiza
})

//Evento para el SELECT "Ordenar por" que cambia el ORDEN 
orden.addEventListener("change", () => {
    ordenActivo = orden.value //guardamos en el estado el valor del filtro de orden
    renderizar()
})

// Decisión: try/catch, porque si falla la carga quiero mostrarle un mensaje al usuario (y no dejar que la página se quede en blanco con el error solo en la consola)

async function iniciar() { //es async porque dentro usa await

    //Mostramos el mensaje de carga y le quitamos el display-none (clase de boostrap para ocultar elementos)
    mensaje.textContent = "Cargando películas...";
    mensaje.classList.remove("d-none");

    //try-catch
    try {

        //Obtenemos el array de los generos
        generos = await obtenerGeneros() //Va antes que el peliculas, porque renderizar() necesita los generos antes de pintar lar tarjetas
        console.log(generos)

        //llamamos al select de generos despues de obtener los generos, que estan arriba
        selectGeneros()

        //Pedimos las peliculas, con la funcion de obtener varias paginas, y las paginas que queremos obtener, para que nos den varias peliculas
        peliculas = await obtenerVariasPaginas(1);
        console.log(peliculas); //Para ver qué llega (lo quitaremos después)

        mensaje.classList.add("d-none"); //Cuando cargan, volvemos a ocultar el mensaje de "cargando peliculas..."
        renderizar(); //Y renderizamos

    } catch (error) { //Si algo falla, mostramos un mensaje de error
        mensaje.textContent = "No se pudieron cargar las películas. Inténtalo de nuevo más tarde.";
    }
}

iniciar(); //Llamamos a la funcion de iniciar
