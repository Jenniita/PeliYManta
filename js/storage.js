// =========================================================
// STORAGE: LocalStorage y SessionStorage
// =========================================================

// --- LocalStorage (persiste aunque cierres el navegador) ---
// Listas del usuario: favoritos, pendientes, vistas y personalizadas

// --- SessionStorage (se borra al cerrar la pestaña) ---
// Ideas: última búsqueda o filtro del catálogo,
// o caché de respuestas de la API durante la sesión

//CONSTANTES

// Nombre con el que se guardan las favoritas en localStorage
const CLAVE_FAVORITOS = "favoritos"


//FUNCIONES 

// Decisión: JSON.parse al leer, porque localStorage solo guarda texto y necesito recuperar el array de películas
function leerFavoritos() {

    //Cogemos el item del localStorage de favoritos
    const guardado = localStorage.getItem(CLAVE_FAVORITOS) //Texto guardado, o null si todavía no hay nada

    //PRIMERA VISITA
    if (guardado === null) { //Primera visita: no hay favoritas guardadas
        return []
    } else {
        //Si si hay elementos los parseamos
        return JSON.parse(guardado) //Convertimos el texto en array
    }
}

// Decisión: JSON.stringify al guardar, porque localStorage no puede guardar arrays ni objetos, solo texto
function guardarFavoritos(lista) {
    localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(lista)) //De array a texto
}

// Decisión: some para saber si ya está, filter para quitarla y spread para añadirla, sin modificar el array leído (y no push/splice, que lo modifican)
function alternarFavorito(pelicula) {

    const favoritos = leerFavoritos() //Las que hay guardadas ahora

    //some devuelve true si alguna favorita tiene el mismo id
    const yaEsta = favoritos.some(favorita => favorita.id === pelicula.id)

    if (yaEsta) {
        //Si ya estaba: nos quedamos con todas MENOS esa
        guardarFavoritos(favoritos.filter(favorita => favorita.id !== pelicula.id))
    } else {
        //Si no estaba: array nuevo con las de antes y la nueva al final
        guardarFavoritos([...favoritos, pelicula])
    }
}

