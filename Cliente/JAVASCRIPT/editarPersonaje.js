// =========================================================
// editarPersonaje.js
// 1. Lee el id del personaje de la direccion (editarPersonaje.html?id=3)
// 2. Rellena el formulario con los datos de ese personaje
// 3. Valida los cambios y muestra el JSON en un alert
// 4. Boton para eliminar el personaje (con confirmacion)
// =========================================================

// ---------------------------------------------------------
// DATOS DE EJEMPLO
// De momento no hay servidor. Cuando lo haya, estos datos
// llegaran desde PHP y se podran borrar de aqui.
// ---------------------------------------------------------
let origenes = ["Nuevo Hanover", "West Elizabeth", "Lemoyne", "Ambarino", "New Austin", "Nuevo Paraíso"];

let arquetipos = ["Pistolero", "Forajido", "Cazador", "Médico", "Tahúr", "Explorador"];

let campanas = [
    { id: 1, titulo: "Lejano Oeste" },
    { id: 2, titulo: "Forajidos de Valentine" },
    { id: 3, titulo: "Fiebre del oro" }
];

let personajes = [
    { id: 1, nombre: "Lobo Auu", edad: 31, origen: "Nuevo Hanover", arquetipo: "Forajido", id_campaña: 1,
      historia: "Creció en los ranchos de Nuevo Hanover y aprendió a disparar antes que a leer.",
      punteria: 70, fuerza: 50, agilidad: 60, carisma: 30, destreza: 50, sigilo: 40,
      honor: 45, experiencia: 20, nivel: 1 },
    { id: 2, nombre: "Doc Hartley", edad: 52, origen: "Lemoyne", arquetipo: "Cazador", id_campaña: 1,
      historia: "Antiguo médico de Saint Denis que ahora vive de cazar en las montañas.",
      punteria: 60, fuerza: 40, agilidad: 40, carisma: 50, destreza: 60, sigilo: 50,
      honor: 70, experiencia: 60, nivel: 2 },
    { id: 3, nombre: "Rosa Delgado", edad: 27, origen: "Nuevo Paraíso", arquetipo: "Pistolero", id_campaña: 1,
      historia: "La pistolera más rápida de la frontera. Nadie sabe de dónde viene.",
      punteria: 90, fuerza: 30, agilidad: 70, carisma: 50, destreza: 40, sigilo: 20,
      honor: 55, experiencia: 35, nivel: 1 },
    { id: 4, nombre: "El Cuervo", edad: 45, origen: "Ambarino", arquetipo: "Médico", id_campaña: 1,
      historia: "Cura heridas a cambio de oro y nunca pregunta cómo se hicieron.",
      punteria: 30, fuerza: 30, agilidad: 40, carisma: 70, destreza: 80, sigilo: 50,
      honor: 30, experiencia: 80, nivel: 3 },
    { id: 5, nombre: "John Morgan", edad: 36, origen: "West Elizabeth", arquetipo: "Forajido", id_campaña: 1,
      historia: "Antiguo miembro de una banda de Blackwater. Callado y leal.",
      punteria: 60, fuerza: 70, agilidad: 50, carisma: 30, destreza: 40, sigilo: 50,
      honor: 60, experiencia: 10, nivel: 1 },
    { id: 6, nombre: "William Reed", edad: 29, origen: "New Austin", arquetipo: "Cazador", id_campaña: 1,
      historia: "Rastreador que conoce el desierto como la palma de su mano.",
      punteria: 70, fuerza: 50, agilidad: 60, carisma: 20, destreza: 40, sigilo: 60,
      honor: 80, experiencia: 50, nivel: 2 }
];

// Esperamos a que la pagina cargue completamente antes de acceder al DOM
window.onload = function () {

    // Nombre del usuario en la cabecera (lo guarda login.js)
    let usuarioGuardado = sessionStorage.getItem("usuarioActivo");
    if (usuarioGuardado) {
        document.getElementById("nombreCabecera").innerText = JSON.parse(usuarioGuardado).nombre;
    }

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
    let btnEliminar = document.getElementById("btnEliminar");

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

    // ---------------------------------------------------------
    // RELLENAR LOS DESPLEGABLES
    // ---------------------------------------------------------
    for (let i = 0; i < origenes.length; i++) {
        origen.innerHTML += "<option value='" + origenes[i] + "'>" + origenes[i] + "</option>";
    }

    for (let i = 0; i < arquetipos.length; i++) {
        arquetipo.innerHTML += "<option value='" + arquetipos[i] + "'>" + arquetipos[i] + "</option>";
    }

    for (let i = 0; i < campanas.length; i++) {
        campana.innerHTML += "<option value='" + campanas[i].id + "'>" + campanas[i].titulo + "</option>";
    }

    // ---------------------------------------------------------
    // BUSCAR EL PERSONAJE QUE SE VA A EDITAR
    // La lista de personajes enlaza asi: editarPersonaje.html?id=3
    // Si se abre la pagina sin id, cargamos el primero para poder probarla.
    // ---------------------------------------------------------
    let parametros = new URLSearchParams(location.search);
    let idPersonaje = Number(parametros.get("id")) || 1;

    let personaje = null;

    for (let i = 0; i < personajes.length; i++) {
        if (personajes[i].id == idPersonaje) {
            personaje = personajes[i];
        }
    }

    // Si no existe ese personaje, avisamos y no seguimos
    if (personaje == null) {
        error.innerText = "No se ha encontrado el personaje.";
        return;
    }

    // ---------------------------------------------------------
    // RELLENAR EL FORMULARIO CON SUS DATOS
    // ---------------------------------------------------------
    nombre.value = personaje.nombre;
    edad.value = personaje.edad;
    origen.value = personaje.origen;
    arquetipo.value = personaje.arquetipo;
    campana.value = personaje.id_campaña;
    historia.value = personaje.historia;

    valores[0].value = personaje.punteria;
    valores[1].value = personaje.fuerza;
    valores[2].value = personaje.agilidad;
    valores[3].value = personaje.carisma;
    valores[4].value = personaje.destreza;
    valores[5].value = personaje.sigilo;

    // Honor y experiencia (solo se ven, no se pueden cambiar)
    document.getElementById("textoHonor").innerText = personaje.honor + " / 100";
    document.getElementById("barraHonor").style.width = personaje.honor + "%";

    document.getElementById("textoExperiencia").innerText = "Nivel " + personaje.nivel + " · " + personaje.experiencia + " / 100";
    document.getElementById("barraExperiencia").style.width = personaje.experiencia + "%";

    // ---------------------------------------------------------
    // ESTADISTICAS (igual que en crear personaje)
    // ---------------------------------------------------------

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

    // ---------------------------------------------------------
    // VALIDACION DE LOS CAMPOS (igual que en crear personaje)
    // ---------------------------------------------------------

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

    // Mostramos la nueva imagen seleccionada
    imagen.onchange = function () {
        let retrato = document.getElementById("retrato");
        retrato.style.backgroundImage = "none";

        if (imagen.files.length > 0) {
            retrato.style.backgroundImage = "url(" + URL.createObjectURL(imagen.files[0]) + ")";
        }
    };

    // ---------------------------------------------------------
    // GUARDAR CAMBIOS
    // ---------------------------------------------------------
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

        // Creamos un objeto con los datos del personaje ya modificados
        let personajeEditado = {
            id_personaje: personaje.id,
            nombre: nombre.value,
            edad: Number(edad.value),
            origen: origen.value,
            arquetipo: arquetipo.value,
            id_campaña: Number(campana.value),
            historia: historia.value,

            // Estadisticas
            punteria: Number(valores[0].value),
            fuerza: Number(valores[1].value),
            agilidad: Number(valores[2].value),
            carisma: Number(valores[3].value),
            destreza: Number(valores[4].value),
            sigilo: Number(valores[5].value),

            // Estos datos no se pueden cambiar desde aqui
            honor: personaje.honor,
            experiencia: personaje.experiencia,
            nivel: personaje.nivel
        };

        // Convertimos el objeto a JSON y lo mostramos mediante un alert
        alert(JSON.stringify(personajeEditado));

        // Volvemos a la lista de personajes
        location.href = "personajes.html";

        // Evitamos que se envie el formulario y se recargue la pagina
        return false;
    };

    // ---------------------------------------------------------
    // ELIMINAR PERSONAJE
    // ---------------------------------------------------------
    btnEliminar.onclick = function () {

        // Pedimos confirmacion antes de borrar
        let seguro = confirm("¿Seguro que quieres eliminar a " + personaje.nombre + "? Esta acción no se puede deshacer.");

        if (seguro) {
            // Mostramos el JSON que se enviaria al servidor para borrarlo
            alert(JSON.stringify({ id_personaje: personaje.id }));

            // Volvemos a la lista de personajes
            location.href = "personajes.html";
        }
    };

    actualizarPuntos();
};