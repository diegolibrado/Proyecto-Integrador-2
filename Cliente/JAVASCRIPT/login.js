// Ruta a la API del login
const URL_API_LOGIN = "../../Servidor/PUBLIC/API/login.php";

// Elementos del HTML
const formulario = document.getElementById("formulario-login");
const inputUsuario = document.getElementById("usuario");
const inputPassword = document.getElementById("password");
const mensaje = document.querySelector(".mensaje");
const botonEntrar = formulario.querySelector('button[type="submit"]');

/**
 * Muestra mensajes de error o exito
 * @param {*} texto 
 * @param {*} tipo 
 */
function mostrarMensaje(texto, tipo = "") {
    mensaje.textContent = texto;
    
    if (tipo) {
        mensaje.className = "mensaje " + tipo;
    } else {
        mensaje.className = "mensaje";
    }
}

/**
 * Reactiva el boton si falla la peticion o las credenciales
 */
function restaurarBoton() {
    botonEntrar.disabled = false;
    botonEntrar.textContent = "Entrar";
}

// Limpiamos el aviso en cuanto el usuario vuelve a escribir
inputUsuario.addEventListener("input", function () {
    mostrarMensaje("");
});

inputPassword.addEventListener("input", function () {
    mostrarMensaje("");
});

// Envio del formulario
formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    mostrarMensaje("");

    const usuario = inputUsuario.value.trim();
    const password = inputPassword.value;

    // Validacion en la parte CLIENTE
    if (usuario === "" || password === "") {
        mostrarMensaje("Rellena el usuario y la contraseña", "error");
        return;
    }

    // Construimos el JSON que se enviara al servidor
    const datosLogin = {
        email: usuario,
        password: password
    };
    const jsonEnvio = JSON.stringify(datosLogin);

    // Bloqueamos el boton mientras esperamos a que el servidor responda
    botonEntrar.disabled = true;
    botonEntrar.textContent = "Comprobando...";

    // Guardamos el tipo de codigo HTTP para el then
    let respuestaHttpOk = false;

    // Consulta real al servidor PHP mediante promises
    fetch(URL_API_LOGIN, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include", 
        body: jsonEnvio
    })
        // Recibimos la respuesta HTTP y leemos el cuerpo como un JSON (Guarda si el codigo HTTP es correcto y 
        // ejecuta el return que devcuelve una segunda promesa con el texto JSON ya convertido el objeto JS)
        .then(function (respuesta) {
            respuestaHttpOk = respuesta.ok;
            return respuesta.json();
        })
        // Tenemos el objeto JSON devuelto por PHP (Comprueba si el login es valido, guarda el usuario en sessionStorage
        // y redirige a inicioUsuario.html)
        .then(function (datosServidor) {

            if (!respuestaHttpOk || !datosServidor.ok) {
                mostrarMensaje(datosServidor.mensaje || "Usuario o contraseña incorrectos.", "error");
                restaurarBoton();
                return;
            }

            // Guardamos los datos basicos del usuario para usarlos en la pagina inicial del usuario
            if (datosServidor.usuario) {
                sessionStorage.setItem("usuarioActivo", JSON.stringify(datosServidor.usuario));
            }

            mostrarMensaje("Sesion iniciada correctamente.", "exito");
            window.location.href = "inicioUsuario.html";
        })

        // Si falla cualquier cosa, entra en el catch (Captura cualquier fallo de conexion, error en un JSON o
        // simplemente que login.php no exista.)
        .catch(function (error) {  
            console.error("Error al conectar con el servidor:", error);
            mostrarMensaje("No se pudo conectar con el servidor", "error");
            restaurarBoton();            
        });
});
