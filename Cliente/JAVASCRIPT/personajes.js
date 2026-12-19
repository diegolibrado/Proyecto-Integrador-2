// Esperamos a que la pagina cargue completamente antes de acceder al DOM
window.onload = function () {

    // Mostramos el nombre del usuario que ha iniciado sesion
    let usuarioGuardado = sessionStorage.getItem("usuarioActivo");

    if (usuarioGuardado) {
        let usuario = JSON.parse(usuarioGuardado);
        document.getElementById("nombreCabecera").innerText = usuario.nombre;
    }

    // Personajes de prueba hasta que se conecte la base de datos
    let personajes = [
        {nombre: "Lobo Auu", arquetipo: "Forajido", campana: "Lejano Oeste", nivel: 1},
        {nombre: "Doc Hartley", arquetipo: "Cazador", campana: "Lejano Oeste", nivel: 2},
        {nombre: "Rosa Delgado", arquetipo: "Pistolero", campana: "Lejano Oeste", nivel: 1},
        {nombre: "El Cuervo", arquetipo: "Médico", campana: "Lejano Oeste", nivel: 3},
        {nombre: "John Morgan", arquetipo: "Forajido", campana: "Lejano Oeste", nivel: 1},
        {nombre: "William Reed", arquetipo: "Cazador", campana: "Lejano Oeste", nivel: 2},
        {nombre: "Arthur Miller", arquetipo: "Pistolero", campana: "Lejano Oeste", nivel: 1},
        {nombre: "Clara Wilson", arquetipo: "Médico", campana: "Lejano Oeste", nivel: 1}
    ];

    // Cogemos las tarjetas del HTML
    let tarjetas = document.getElementsByClassName("tarjeta");

    // Cogemos los elementos del listado y de la paginacion
    let mensaje = document.getElementById("mensaje");
    let paginacion = document.getElementById("paginacion");
    let paginas = document.getElementById("paginas");
    let anterior = document.getElementById("anterior");
    let siguiente = document.getElementById("siguiente");

    let paginaActual = 1;
    let personajesPorPagina = 6;

    // Funcion para mostrar los personajes de la pagina actual
    function mostrarPersonajes() {

        mensaje.innerText = "";

        // Borramos los botones de la paginacion anterior
        paginas.innerText = "";

        // Calculamos desde que personaje empezamos
        let inicio = (paginaActual - 1) * personajesPorPagina;

        // Recorremos las tarjetas del HTML
        for (let i = 0; i < tarjetas.length; i++) {

            let posicion = inicio + i;

            // Comprobamos si existe un personaje para esta tarjeta
            if (posicion < personajes.length) {

                let personaje = personajes[posicion];

                tarjetas[i].className = "tarjeta";

                // Rellenamos la tarjeta con los datos del personaje
                tarjetas[i].querySelector("h2").innerText = personaje.nombre;
                tarjetas[i].querySelector(".arquetipo").innerText = personaje.arquetipo;
                tarjetas[i].querySelector(".campana").innerText = "Campaña: " + personaje.campana;
                tarjetas[i].querySelector(".nivel").innerText = "Nivel " + personaje.nivel;

            } else {

                // Ocultamos la tarjeta si no hay ningun personaje
                tarjetas[i].className = "tarjeta oculto";
            }
        }

        // Si no hay personajes mostramos un mensaje
        if (personajes.length == 0) {
            mensaje.innerText = "Aún no has creado ningún personaje";
            paginacion.className = "paginacion oculto";
            return;
        }

        // Calculamos el numero total de paginas
        let totalPaginas = 0;

        for (let i = 0; i < personajes.length; i = i + personajesPorPagina) {
            totalPaginas++;
        }

        // Ocultamos la paginacion si solo hay una pagina
        if (totalPaginas <= 1) {
            paginacion.className = "paginacion oculto";
        } else {
            paginacion.className = "paginacion";
        }

        // Creamos un boton por cada pagina
        for (let i = 1; i <= totalPaginas; i++) {

            let boton = document.createElement("button");
            boton.type = "button";
            boton.innerText = i;

            if (i == paginaActual) {
                boton.className = "activo";
            }

            boton.onclick = function () {
                paginaActual = i;
                mostrarPersonajes();
            };

            paginas.appendChild(boton);
        }

        // Desactivamos los botones si estamos en la primera o ultima pagina
        anterior.disabled = paginaActual == 1;
        siguiente.disabled = paginaActual == totalPaginas;
    }

    // Pasamos a la pagina anterior
    anterior.onclick = function () {
        paginaActual--;
        mostrarPersonajes();
    };

    // Pasamos a la pagina siguiente
    siguiente.onclick = function () {
        paginaActual++;
        mostrarPersonajes();
    };

    mostrarPersonajes();
};