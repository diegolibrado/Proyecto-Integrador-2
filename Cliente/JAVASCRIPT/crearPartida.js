// =========================================================
// crearPartida.js
// Valida el formulario de Crear partida y, si todo está bien,
// muestra en un alert el JSON que se enviará al servidor.
// =========================================================

// Nombre del usuario en la cabecera (lo guarda login.js)
const usuarioGuardado = sessionStorage.getItem("usuarioActivo");
if (usuarioGuardado) {
    document.getElementById("nombreCabecera").textContent = JSON.parse(usuarioGuardado).nombre;
}

// Elementos del formulario
const formulario = document.getElementById("formularioPartida");
const titulo = document.getElementById("titulo");
const fecha = document.getElementById("fecha");
const hora = document.getElementById("hora");
const campana = document.getElementById("campana");
const descripcion = document.getElementById("descripcion");

// Muestra un error debajo de un campo y le pone el borde rojo
function mostrarError(campo, idError, texto) {
    document.getElementById(idError).textContent = texto;
    campo.classList.add("campo-error");
}

// Quita el error de un campo
function quitarError(campo, idError) {
    document.getElementById(idError).textContent = "";
    campo.classList.remove("campo-error");
}

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();       // no recargar la página
    let correcto = true;

    // Título: obligatorio, entre 3 y 100 caracteres
    const textoTitulo = titulo.value.trim();
    if (textoTitulo === "") {
        mostrarError(titulo, "errorTitulo", "Escribe un título para la partida.");
        correcto = false;
    } else if (textoTitulo.length < 3 || textoTitulo.length > 100) {
        mostrarError(titulo, "errorTitulo", "El título debe tener entre 3 y 100 caracteres.");
        correcto = false;
    } else {
        quitarError(titulo, "errorTitulo");
    }

    // Fecha: obligatoria y no puede ser anterior a hoy
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaElegida = new Date(fecha.value + "T00:00:00");
    if (fecha.value === "") {
        mostrarError(fecha, "errorFecha", "Elige una fecha.");
        correcto = false;
    } else if (fechaElegida < hoy) {
        mostrarError(fecha, "errorFecha", "La partida tiene que ser hoy o en el futuro.");
        correcto = false;
    } else {
        quitarError(fecha, "errorFecha");
    }

    // Hora: obligatoria
    if (hora.value === "") {
        mostrarError(hora, "errorHora", "Elige una hora.");
        correcto = false;
    } else {
        quitarError(hora, "errorHora");
    }

    // Campaña: hay que elegir una
    if (campana.value === "") {
        mostrarError(campana, "errorCampana", "Elige la campaña de esta partida.");
        correcto = false;
    } else {
        quitarError(campana, "errorCampana");
    }

    // Descripción: opcional, máximo 500 caracteres
    if (descripcion.value.trim().length > 500) {
        mostrarError(descripcion, "errorDescripcion", "La descripción no puede pasar de 500 caracteres.");
        correcto = false;
    } else {
        quitarError(descripcion, "errorDescripcion");
    }

    // Si hay algún error, no seguimos
    if (!correcto) {
        return;
    }

    // Construimos el objeto con los datos (mismos nombres que la base de datos)
    const partida = {
        titulo: textoTitulo,
        fecha: fecha.value,
        hora: hora.value,
        id_campana: Number(campana.value),
        descripcion: descripcion.value.trim()
    };

    // De momento no hay servidor: mostramos el JSON en un alert
    alert(JSON.stringify(partida, null, 2));
});