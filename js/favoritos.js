// =========================================================
// MIS LISTAS (favoritos.html)
// =========================================================

// 1. Leer las listas de LocalStorage

// 2. Pintar la lista seleccionada

// 3. Delegación de eventos: cambiar de lista, quitar película,
//    mover de "Pendientes" a "Vistas"...

// 4. Crear una lista personalizada

// =========================================================
// FAVORITOS (favoritos.html)
// =========================================================

//CONSTANTES del HTML
const listaFavoritas = document.querySelector("#lista-favoritas") //Donde se pintan las tarjetas
const totalFavoritas = document.querySelector("#total-favoritas") //Número de favoritas
const mediaFavoritas = document.querySelector("#media-favoritas") //Puntuación media
const sinFavoritas = document.querySelector("#sin-favoritas") //Mensaje cuando no hay ninguna

// -------------- FECHA DE LA PORTADA ----------------

// Decisión: calcular la fecha con Date, para que la portada muestre siempre el mes actual (y no escribirla a mano y tener que cambiarla cada mes)
const hoy = new Date() //La fecha de hoy
const mes = hoy.toLocaleDateString("es-ES", { month: "long" }) //Nombre del mes en español: "diciembre"
document.querySelector("#fecha-portada").textContent = `${mes} ${hoy.getFullYear()}` //"diciembre 2026"


// -------------- RENDERIZAR ----------------

// Decisión: función que pinta a partir de lo guardado en localStorage, porque así después de quitar una solo hay que volver a llamarla
function renderizarFavoritos() {

    const favoritos = leerFavoritos() //Las favoritas guardadas, funcion de storage

    listaFavoritas.innerHTML = "" //Limpiamos antes de pintar

    //Si no hay ninguna: mostramos el mensaje, y en el resumen 0 y un guion
    if (favoritos.length === 0) {
        sinFavoritas.classList.remove("d-none")
        totalFavoritas.textContent = 0
        mediaFavoritas.textContent = "–"
        return //No hay nada más que pintar
    }

    sinFavoritas.classList.add("d-none") //Si hay alguna, ocultamos el mensaje

    //Resumen: cuántas hay y su puntuación media
    totalFavoritas.textContent = favoritos.length

    // Decisión: reduce para sumar todas las notas en un solo número, y luego dividir entre cuántas hay
    const suma = favoritos.reduce((acumulador, pelicula) => acumulador + pelicula.vote_average, 0)
    mediaFavoritas.textContent = (suma / favoritos.length).toFixed(1)

    //Una tarjeta por favorita
    favoritos.forEach(({ id, title, poster_path, vote_average }) => {

        const tarjeta = document.createElement("div")
        tarjeta.classList.add("col")

        const imagen = poster_path ? `${URL_IMAGENES}${poster_path}` : "img/sin-poster.png"

        tarjeta.innerHTML = `
            <article class="card h-100 tarjeta border-0 bg-transparent" data-id="${id}">
                <img src="${imagen}" class="card-img-top shadow" alt="Póster de ${title}" loading="lazy">
                <div class="card-body px-0 pb-0">
                    <h2 class="card-title h6">${title}</h2>
                    <p class="card-text badge nota fuente-rotulos fs-6 position-absolute top-0 end-0">★ ${vote_average.toFixed(1)}</p>
                    <button type="button" class="boton-quitar btn btn-sm btn-outline-secondary rounded-pill text-uppercase">Quitar</button>
                </div>
            </article>`

        listaFavoritas.appendChild(tarjeta)
    })
}


// -------------- EVENTOS ----------------

// Decisión: un solo listener en la lista (delegación), porque las tarjetas se crean desde JS y desaparecen al quitarlas (y no un listener en cada botón)
listaFavoritas.addEventListener("click", (evento) => {

    const botonQuitar = evento.target.closest(".boton-quitar")

    if (botonQuitar === null) { //Si no se ha pulsado "Quitar", no hacemos nada
        return
    }

    const id = Number(botonQuitar.closest(".tarjeta").dataset.id) //El id de la tarjeta donde está el botón

    // Decisión: filter para quedarnos con todas MENOS la que se quita (y no splice, que modifica el array)
    const restantes = leerFavoritos().filter(favorita => favorita.id !== id)
    guardarFavoritos(restantes)

    renderizarFavoritos() //Volvemos a pintar con la lista nueva
})


renderizarFavoritos() //Pintamos al abrir la página