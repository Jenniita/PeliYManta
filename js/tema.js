// =========================================================
// TEMA CLARO / OSCURO
// Se carga en el <head> de las 3 páginas para aplicar el
// tema ANTES de que se pinte la página (evita el parpadeo).
// =========================================================

// PARTE 1 — Se ejecuta en cuanto se carga el archivo:
// 1. Leer el tema guardado en localStorage
// 2. Si no hay ninguno (primera visita), usar la preferencia
//    del sistema: window.matchMedia('(prefers-color-scheme: dark)')
// 3. Ponerlo en <html>: document.documentElement.dataset.bsTheme
//    (eso equivale al atributo data-bs-theme)

//Buscamos en localStorage algo guardado con el nombre "tema" y lo guardamos en temaGuardado. Puede valer dark o ligh si el usuario eligió antes o null si es la primera visita o nunca ha pulsado el botón
const temaGuardado = localStorage.getItem("tema")
const temaOscuro = window.matchMedia("(prefers-color-scheme: dark)").matches //Pregutamos al navegador si el sistema del usuario está en modo oscuro, con .matches. --> True si está en oscuro, false si no.

let temaInicial = "light" //Variable que guardará el tema final, y le damos por defecto un valor, pero es let, su valor cambia en función de los if de abajo

if (temaOscuro) { //Si el sistema está en oscuro, cambiamos el tema a dark. Si es false, no entra y el temaInicial sigue siendo light
    temaInicial = "dark"
}

if (temaGuardado !== null) { //Si hay algo guardado, se sobreescribe el tema con lo que el usuario ha elegido. Los otros dos if dan igual porque por cascada, este es el que manda. Si no hay nada guardado no entra y se queda con lo que salió del sistema
    temaInicial = temaGuardado;
}

document.documentElement.dataset.bsTheme = temaInicial; //Aplicamos el tema

// PARTE 2 — El botón todavía no existe cuando se ejecuta este
// archivo (estamos en el <head>), así que hay que esperar a que
// cargue el HTML: evento DOMContentLoaded
// 1. Seleccionar #btn-tema
// 2. Al hacer clic: cambiar el tema, guardarlo en localStorage
//    y actualizar el texto del botón ("Modo oscuro" / "Modo claro")

//Decisión <DOMContentLoaded> ya que este archivo se carga en el head y el botón todavia no existe. Esperamos a que cargue el HTML para poder seleccionarlo

document.addEventListener("DOMContentLoaded", () => { //Metemos un eventListener dentro de otro, porque en este caso, el DOMContentLoaded solo salta una vez al cargar la página, por lo que el click solo se registra una vez.

    //Constantes
    const botonTema = document.querySelector("#btn-tema")
    const html = document.documentElement //Guardamos el html en una constante para no estar escribiendolo todo el rato

    //Decisión: <función para actualizar el texto del botón> hay que hacerlo en dos momentos, al cargar la página y después de cada clic

    function actualizarTextoBoton() {
        //Si el tema actual es oscuro, el boton ofrece cambiarlo a claro
        if (html.dataset.bsTheme === "dark") {
            botonTema.textContent = "Modo Claro"
        } else { //Si es claro, ofrece cambiarlo a oscuro
            botonTema.textContent = "Modo Oscuro"
        }
    }

    actualizarTextoBoton() //Llamamos a la función

    //Decisión: <evento click> para alternar entre claro y oscuro y guardar la eleccion en LocalStorage

    botonTema.addEventListener("click", ()=>{
        //Por defecto el tema es oscuro
        let nuevoTema = "dark"

        //Pero si ya estamos en oscuro, el nuevo tema será claro
        if(html.dataset.bsTheme === "dark"){
            nuevoTema = "light"
        }

        html.dataset.bsTheme = nuevoTema //Aplicamos el tema
        localStorage.setItem("tema", nuevoTema) //Lo guardamos para la proxima visita
        actualizarTextoBoton() //Cambiamos el texto del botón
    })
})
