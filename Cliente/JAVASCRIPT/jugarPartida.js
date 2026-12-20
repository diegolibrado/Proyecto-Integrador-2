
// jugarPartida.js
// El jugador elige una partida y se apunta a ella.
// Valida el formulario y, si todo esta bien, muestra en un
// alert el JSON que se enviara al servidor (tabla "juega").

const usuarioGuardado = sessionStorage.getItem("usuarioActivo");
let idUsuario = 1;      // si no hay sesion, usamos el usuario 1 de prueba

if (usuarioGuardado) {
    const usuario = JSON.parse(usuarioGuardado);
    idUsuario = usuario.id_usuario;
    document.getElementById("nombreCabecera").textContent = usuario.nombre;
}



const partidas = [
    {
        id_partida: 4,
        titulo: "Huida a las montañas",
        campana: "Forajidos de Valentine",
        sesion: 4,
        fecha: "09/01/2027",
        hora: "18:00",
        lugar: "Casa de Guillermo",
        descripcion: "La banda intenta escapar hacia Ambarino."
    },
    {
        id_partida: 6,
        titulo: "La mina abandonada",
        campana: "Fiebre del oro",
        sesion: 2,
        fecha: "16/01/2027",
        hora: "19:00",
        lugar: "Casa de Lucas",
        descripcion: "Primera expedición a la mina."
    }
];

// Elementos de la pagina
const formulario = document.getElementById("formularioJugar");
const selectPartida = document.getElementById("partida");
const confirmar = document.getElementById("confirmar");
const ficha = document.getElementById("ficha");

// Rellenamos el select con las partidas
for (let i = 0; i < partidas.length; i++) {
    const opcion = document.createElement("option");
    opcion.value = partidas[i].id_partida;
    opcion.textContent = partidas[i].titulo + " · " + partidas[i].fecha;
    selectPartida.appendChild(opcion);
}

//Al elegir una partida mostramos sus datos
selectPartida.addEventListener("change", function () {
    // Buscamos la partida elegida en el array
    let elegida = null;
    for (let i = 0; i < partidas.length; i++) {
        if (partidas[i].id_partida == selectPartida.value) {
            elegida = partidas[i];
        }
    }

    // Si vuelve a "Selecciona una partida", escondemos la ficha
    if (elegida == null) {
        ficha.classList.add("oculto");
        return;
    }

    document.getElementById("fichaCampana").textContent = elegida.campana;
    document.getElementById("fichaSesion").textContent = "Nº " + elegida.sesion;
    document.getElementById("fichaFecha").textContent = elegida.fecha;
    document.getElementById("fichaHora").textContent = elegida.hora;
    document.getElementById("fichaLugar").textContent = elegida.lugar;
    document.getElementById("fichaDescripcion").textContent = elegida.descripcion;
    ficha.classList.remove("oculto");
});

// Al enviar: validamos y mostramos el JSON
formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();       // no recargar la pagina
    let correcto = true;

    
    if (selectPartida.value === "") {
        document.getElementById("errorPartida").textContent = "Elige una partida.";
        selectPartida.classList.add("campo-error");
        correcto = false;
    } else {
        document.getElementById("errorPartida").textContent = "";
        selectPartida.classList.remove("campo-error");
    }

  
    if (!confirmar.checked) {
        document.getElementById("errorConfirmar").textContent = "Tienes que confirmar que vas a asistir.";
        correcto = false;
    } else {
        document.getElementById("errorConfirmar").textContent = "";
    }


    if (!correcto) {
        return;
    }

    
    const juega = {
        id_usuario: idUsuario,
        id_partida: Number(selectPartida.value)
    };

   
    alert(JSON.stringify(juega, null, 2));
});