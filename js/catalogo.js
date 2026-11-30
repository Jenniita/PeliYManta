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

//ESTADO
let peliculas = []; //Aquí guardaremos las películas que lleguen de la API
//array de los generos, donde se iran guardando
let generos = [] //lista de generos id, y name, para traducir los genres_ids de la API

//CONSTANTES del HTML
const catalogo = document.querySelector("#catalogo"); //section donde se guardarán las peliculas
const mensaje = document.querySelector("#mensaje"); //div que guardará el mensaje de estado (cargando, error, sin resultados...)

//PARA EL FILTRO DE GENERO
const filtroGenero = document.querySelector("#filtro-genero")

// -------------- GENEROS ----------------

//Para traducir los numeros a nombres en los generos

function obtenerNombresGeneros(ids){

    //Recorremos cada numero y creamos un array nuevo con el nombre, que es lo que queremos. Con el find, encontramos el primero que tenga ese id y cuando lo encuentre, cogeremos el nombre de ese find. Por eso genero.name. Como son ids unicos, nunca va a haber dos iguales, cada numero corresponde a un genero, por eso podemos usar find.
    const nombres = ids.map(id =>{
        //Buscamos en la lista de generos, el que tenga ese id
        const genero = generos.find(genero => genero.id === id)

        //Si no existe devolvemos texto vacio
        if(genero === "undefined"){
            return ""
        } else { //Si existe, devolvemos el nombre del genero, no el id al que corresponde
            return genero.name;
        }
    })

    return nombres.join (" - ")
}

//Para rellenar las opciones del select en el HTML del filtro de genero, que nos vamos a traer de la API en vez de escribirlas a mano en el HTML, asi si se añadieran nuevos generos, se añadirian directamente en el select

function selectGeneros(){

    //Usamos sort, con un spead para que no me modifique el array directamente, y traernos los generos ordenados alftabeticamente
    const generosOrdenador = [...generos].sort((a,b) => a.name.localeCompare(b.name)) // Con ayuda de la IA, he aplicado el metodo localeCompare que sirve para comparar textos y ordenarlos alfabeticamente
}


// -------------- RENDERIZAR ----------------

// Decisión: función renderizar que pinta a partir del estado, porque así cada vez que cambien los datos solo hay que llamarla

function renderizar() {

    //Limpiamos el contenido
    catalogo.innerHTML = "";

    // Decisión: forEach con desestructuración, porque solo necesito algunos campos de cada película (y no escribir pelicula.title, pelicula.id... cada vez, porque es más largo)
    peliculas.forEach(({ id, title, poster_path, vote_average, genre_ids }) => { //Los nombres salen de los campos que devuelve TMDB

        const tarjeta = document.createElement("div"); //contenedor de las tarjetas. Como la rejilla de Bootstrap funciona con row, sus hijos son columnas
        tarjeta.classList.add("col"); //Le ponemos la clase col de la rejilla de boostrap

        //Si no hay poster, para que no de problemas. El ? : es un ternario, si hay poster, usa la URL_IMAGENES, si no hay, la imagen sin poster
        const imagen = poster_path ? `${URL_IMAGENES}${poster_path}` : "img/sin-poster.png"

        //card con las clases de bootstrap. "tarjeta" es clase propia, para luego encontrarla con closest para darle estilos. data-id guarda el id de la pelicula en la tarjeta. Se usará para el detalle y añadirla a favoritos. El h2 tiene la clase h6 para que esteticamente se vea con las propiedades de un h6, aunque semanticamente es un h2. El tofixed es para redondear a dos decimales, para la puntuacion media.
        tarjeta.innerHTML = `
            <article class="card h-100 tarjeta" data-id="${id}">
                <img src="${imagen}" class="card-img-top" alt="Póster de ${title}">
                <div class="card-body">
                    <h2 class="card-title h6">${title}</h2>
                    <p class="card-text small mb-1">${obtenerNombresGeneros(genre_ids)}</p>
                    <p class="card-text small">★ ${vote_average.toFixed(1)}</p>
                </div>
            </article>`;

        catalogo.appendChild(tarjeta); //Metemos la tarjeta en el catalogo
    });
}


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
        //Pedimos las peliculas, con la funcion de obtener varias paginas, y las paginas que queremos obtener
        peliculas = await obtenerVariasPaginas(5);
        console.log(peliculas); //Para ver qué llega (lo quitaremos después)

        mensaje.classList.add("d-none"); //Cuando cargan, volvemos a ocultar el mensaje de "cargando peliculas..."
        renderizar(); //Y renderizamos

    } catch (error) { //Si algo falla, mostramos un mensaje de error
        mensaje.textContent = "No se pudieron cargar las películas. Inténtalo de nuevo más tarde.";
    }
}

iniciar(); //Llamamos a la funcion de iniciar
