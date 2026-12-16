<?php
// Sol acepta método POST, borra la sesion del servidor y la cookie del navegador 
// mediante cerrarSesion(), devuelve confirmacion en JSON
require_once __DIR__ . "/../../APP/respuestas.php";
require_once __DIR__ . "/../../APP/sesiones.php";

exigirMetodo("POST");

cerrarSesion();

enviarJson([
    "ok" => true,
    "mensaje" => "Sesion cerrada correctamente."
]);