<?php
// Solo acepta método POST, borra la sesion del servidor y la cookie del navegador 
// mediante cerrarSesion(), devuelve confirmacion en JSON
require_once __DIR__ . "/../../APP/respuestas.php";
require_once __DIR__ . "/../../APP/sesiones.php";

exigirMetodo("POST");

cerrarSesion();

enviarJson([
    "ok" => true,
    "mensaje" => "Sesion cerrada correctamente."
]);

/* ============================================================
   DOCUMENTACION DEL ARCHIVO
   ------------------------------------------------------------
   Endpoint de cierre de sesion. No define funciones: es un
   script que se ejecuta de arriba a abajo en cada peticion.

   Flujo completo:
   1. Incluye los helpers respuestas.php (salida JSON) y
      sesiones.php (gestion de sesiones).
   2. exigirMetodo("POST"): solo acepta POST; cualquier otro
      metodo recibe un 405.
   3. cerrarSesion(): vacia $_SESSION, borra la cookie
      PHPSESSID del navegador y destruye la sesion en el
      servidor.
   4. enviarJson(): confirma con un 200 {ok: true} para que
      el frontend sepa que la sesion quedo cerrada.
   ============================================================ */
