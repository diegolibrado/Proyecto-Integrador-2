<?php
require_once __DIR__ . "/respuestas.php";

/**
* Arranca la sesion de PHP con opciones seguras en caso de que no este ya iniciada
* @return void
*/
function iniciarSesion() {
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([ // PHPSESSID
            "lifetime"  => 0,       // Se elimina al cerrar el navegador    
            "path"      => "/",     // Valida en todo el proyecto, tanto en cliente como en servidor
            "httponly"  => true,    // JS no puede leer la cookie PHPSESSID
            "samesite"  => "Lax"    // Por seguridad
        ]);
        session_start();            // Segun la cookie enviada, crea una nueva sesion o recupera la que ya tenia el navegador
    }
}

/**
* Guarda los datos publicos del usuario en sesion, nunca la contraseña
* @param mixed $usuario
* @return void
*/
function guardarUsuarioEnSesion($usuario) {
    iniciarSesion();
    session_regenerate_id(true);    // Evita la reutilizacion de ID de sesion antiguos para que no tengan la misma id dos sesiones diferentes
    $_SESSION["usuario"] = $usuario;
}

/**
* Devuelve los datos del usuario autenticado en esta sesion o null si no existe la sesion
*/
function obtenerUsuarioSesion() {
    iniciarSesion();
    // El nombre de usuario o null (depende si existe o no)
    return $_SESSION["usuario"] ?? null;
}

/**
* Protege endpoints privados: envia 401 y corta si no hay una sesion activa
* @return 
*/
function exigirSesion() {
    $usuario = obtenerUsuarioSesion();

    if ($usuario === null) {
        enviarJson([
            "ok" => false,
            "mensaje" => "Acceso denegado. Debes iniciar sesión."
        ], 401);
    }

    return $usuario;
}

/**
* Destruye completamente la sesion y borra la cookie deel navegador
* @return
*/
function cerrarSesion() {
    iniciarSesion();
    $_SESSION = [];

    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            "",
            time() - 42000,
            $params["path"],
            $params["domain"],
            $params["secure"],
            $params["httponly"]
        );
    }

    session_destroy();
}

/* ============================================================
   DOCUMENTACION DE FUNCIONES
   ------------------------------------------------------------
   1) iniciarSesion()
      Arranca la sesion de PHP solo si no estaba ya iniciada
      (evita avisos de sesion duplicada). Configura la cookie
      PHPSESSID con: lifetime 0 (muere al cerrar el navegador),
      path "/" (valida en todo el proyecto, cliente y servidor),
      httponly true (JavaScript no puede leer la cookie) y
      samesite "Lax" (proteccion basica frente a CSRF).

   2) guardarUsuarioEnSesion($usuario)
      Guarda en $_SESSION los datos publicos del usuario (id,
      nombre, email, imagen); nunca la contrasena. Antes
      regenera el ID de sesion con session_regenerate_id(true)
      para que cada login use un ID nuevo y no se reutilicen
      IDs antiguos (evita ataques de fijacion de sesion).

   3) obtenerUsuarioSesion()
      Devuelve el usuario autenticado guardado en $_SESSION, o
      null si no hay sesion o nadie ha iniciado sesion. Solo
      consulta: no corta la ejecucion.

   4) exigirSesion()
      Protege endpoints privados. Llama a obtenerUsuarioSesion()
      y, si no hay usuario, responde con un 401 en JSON y corta
      la ejecucion. Si la sesion es valida, devuelve los datos
      del usuario para que el endpoint los use.

   5) cerrarSesion()
      Cierra la sesion por completo: vacia $_SESSION, borra la
      cookie PHPSESSID del navegador (setcookie con tiempo en
      el pasado) y destruye la sesion en el servidor con
      session_destroy(). Es la funcion que usa "logout.php".
   ============================================================ */
