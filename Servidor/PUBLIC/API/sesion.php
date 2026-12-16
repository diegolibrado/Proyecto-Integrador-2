<?php
// Solo acepta el metodo GET y utilizaremos la funcion exigirSesion(), si hay una sesion
// activa devolvera codigo 200 con los datos y el rol, si no la hay devuelve 401 y corta.
require_once __DIR__ . "/../../APP/respuestas.php";
require_once __DIR__ . "/../../sesiones.php";

exigirMetodo("GET");

// Si no hay sesion, exigirSesion(), corta con 401
$usuario = exigirSesion();

enviarJson([
    "ok" => true,
    "autenticado" => true,
    "usuario" => $usuario
]);

