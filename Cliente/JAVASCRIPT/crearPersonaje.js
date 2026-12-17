// Esperamos a que la pagina cargue completamente antes de acceder al DOM
window.onload = function () {

    // Cogemos los elementos de los datos basicos por su id
    let nombre = document.getElementById("nombre");
    let edad = document.getElementById("edad");
    let origen = document.getElementById("origen");
    let arquetipo = document.getElementById("arquetipo");
    let campana = document.getElementById("campana");
    let historia = document.getElementById("historia");
    let imagen = document.getElementById("imagen");
    let formPersonaje = document.getElementById("formPersonaje");
    let error = document.getElementById("error");
    let puntosDisponibles = document.getElementById("puntosDisponibles");

    // Guardamos los campos obligatorios y sus mensajes de error
    let campos = [nombre, edad, origen, arquetipo, campana, historia];
    let errores = document.getElementsByClassName("errorCampo");

    // Guardamos el mensaje correspondiente a cada campo
    let mensajes = [
        "Introduzca un nombre",
        "Introduzca la edad",
        "Selecciona el origen",
        "Selecciona el Arquetipo",
        "Selecciona la campaña",
        "Cuenta la historia del personaje"
    ];

    // Guardamos los nombres de las estadisticas en un array
    let estadisticas = ["Punteria", "Fuerza", "Agilidad", "Carisma", "Destreza", "Sigilo"];

    // Cogemos los campos de las estadisticas
    let valores = [];

    for (let i = 0; i < estadisticas.length; i++) {
        valores[i] = document.getElementById(estadisticas[i].toLowerCase());
    }

    // Funcion para calcular la suma de todas las estadisticas
    function calcularTotal() {
        let total = 0;

        for (let i = 0; i < valores.length; i++) {
            total = total + Number(valores[i].value);
        }

        return total;
    }

    // Actualizamos los puntos que quedan por repartir
    function actualizarPuntos() {
        puntosDisponibles.innerText = "Puntos disponibles: " + (300 - calcularTotal()) + " / 300";
    }

    // Comprobamos que los valores esten entre 0 y 100 y no superen los 300 puntos
    function validarEstadistica(campo) {

        if (campo.value != "") {
            campo.value = parseInt(campo.value);

            if (Number(campo.value) < 0) {
                campo.value = 0;
            }

            if (Number(campo.value) > 100) {
                campo.value = 100;
            }

            if (calcularTotal() > 300) {
                campo.value = Number(campo.value) - (calcularTotal() - 300);
            }
        }

        actualizarPuntos();
    }

    // Recorremos las estadisticas para asignar los eventos a sus campos y botones
    for (let i = 0; i < estadisticas.length; i++) {

        let campo = valores[i];
        let btnSumar = document.getElementById("sumar" + estadisticas[i]);
        let btnRestar = document.getElementById("restar" + estadisticas[i]);

        // Sumamos un punto si quedan puntos disponibles
        btnSumar.onclick = function () {
            if (Number(campo.value) < 100 && calcularTotal() < 300) {
                campo.value++;
                actualizarPuntos();
            }
        };

        // Restamos un punto sin bajar de 0
        btnRestar.onclick = function () {
            if (Number(campo.value) > 0) {
                campo.value--;
                actualizarPuntos();
            }
        };

        // Validamos los puntos cuando el usuario escribe
        campo.oninput = function () {
            validarEstadistica(campo);
        };

        // Si dejamos una estadistica vacia, ponemos un 0
        campo.onblur = function () {
            if (campo.value == "") {
                campo.value = 0;
            }

            validarEstadistica(campo);
        };
    }

    // Funcion para comprobar si un campo obligatorio esta vacio
    function validarCampo(campo, mensaje, texto) {
        if (campo.value.trim() == "") {
            mensaje.innerText = texto;
            return false;
        }

        // Comprobamos que la edad sea un numero entero mayor que 0
        if (campo == edad && (Number(edad.value) < 1 || Number(edad.value) % 1 != 0)) {
            mensaje.innerText = "Introduce una edad valida";
            return false;
        }

        mensaje.innerText = "";
        return true;
    }

    // Recorremos los campos obligatorios para asignarles los eventos
    for (let i = 0; i < campos.length; i++) {

        // Comprobamos el campo cuando el usuario sale de el
        campos[i].onblur = function () {
            validarCampo(campos[i], errores[i], mensajes[i]);
        };

        // Quitamos el mensaje de error cuando se rellena correctamente el campo
        campos[i].oninput = function () {
            if (errores[i].innerText != "") {
                validarCampo(campos[i], errores[i], mensajes[i]);
            }
        };

        // Comprobamos los cambios en los desplegables
        campos[i].onchange = function () {
            if (errores[i].innerText != "") {
                validarCampo(campos[i], errores[i], mensajes[i]);
            }
        };
    }

    // Mostramos la imagen seleccionada
    imagen.onchange = function () {
        let retrato = document.getElementById("retrato");
        retrato.style.backgroundImage = "none";

        if (imagen.files.length > 0) {
            retrato.style.backgroundImage = "url(" + URL.createObjectURL(imagen.files[0]) + ")";
        }
    };

    // Manejador semantico para crear el personaje
    formPersonaje.onsubmit = function () {

        error.innerText = "";

        // Comprobamos todos los campos obligatorios
        let correcto = true;

        for (let i = 0; i < campos.length; i++) {
            if (validarCampo(campos[i], errores[i], mensajes[i]) == false) {
                correcto = false;
            }
        }

        if (correcto == false) {
            return false;
        }

        // Creamos un objeto con todos los datos del personaje
        let personaje = {
            nombre: nombre.value,
            edad: Number(edad.value),
            origen: origen.value,
            arquetipo: arquetipo.value,
            id_campaña: Number(campana.value),
            historia: historia.value,

            // Estadisticas elegidas por el usuario
            punteria: Number(valores[0].value),
            fuerza: Number(valores[1].value),
            agilidad: Number(valores[2].value),
            carisma: Number(valores[3].value),
            destreza: Number(valores[4].value),
            sigilo: Number(valores[5].value),

            // Valores iniciales iguales para todos los personajes
            honor: 0,
            experiencia: 0,
            nivel: 1,
            salud: 100,
            resistencia: 100,
            dinero: 300
        };

        // Convertimos el objeto a JSON y lo mostramos mediante un alert
        let json = JSON.stringify(personaje);
        alert(json);

        // Redirigimos al usuario a la pagina en construccion
        location.href = "enConstruccion.html";

        // Evitamos que se envie el formulario y se recargue la pagina
        return false;
    };

    actualizarPuntos();
};