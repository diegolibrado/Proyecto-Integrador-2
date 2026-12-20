<?php
// Solo acepta el metodo GET y utilizaremos la funcion exigirSesion(), si hay una sesion
// activa devolvera codigo 200 con los datos y el rol, si no la hay devuelve 401 y corta.
require_once __DIR__ . "/../../APP/respuestas.php";
require_once __DIR__ . "/../../APP/sesiones.php";

exigirMetodo("GET");

// Si no hay sesion, exigirSesion(), corta con 401
$usuario = exigirSesion();

enviarJson([
    "ok" => true,
    "autenticado" => true,
    "usuario" => $usuario
]);

/* ============================================================
   DOCUMENTACION DEL ARCHIVO
   ------------------------------------------------------------
   Endpoint de comprobacion de sesion (guard). No define
   funciones: es un script que se ejecuta de arriba a abajo en
   cada peticion.

   Flujo completo:
   1. Incluye los helpers respuestas.php (salida JSON) y
      sesiones.php (gestion de sesiones).
   2. exigirMetodo("GET"): solo acepta GET; cualquier otro
      metodo recibe un 405.
   3. exigirSesion(): comprueba que exista una sesion activa.
      Si no la hay, corta con un 401 en JSON ("Acceso
      denegado...").
   4. Si hay sesion: responde 200 con los datos del usuario
      autenticado. Las paginas privadas del cliente lo
      consultan con fetch() GET y credentials: "include" para
      saber si la sesion sigue activa y quien esta conectado.
   ============================================================ */
