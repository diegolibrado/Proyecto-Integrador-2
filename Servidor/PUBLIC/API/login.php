<?php
// DE MOMENTO LAS CONSULTAS SON ESTANDAR, CUANDO TENGAMOS LA BBDD TERMINADA CAMBIAMOS LOS SELECTS
require_once __DIR__ . "../../APP/respuestas.php";
require_once __DIR__ . "../../APP/sesiones.php";
require_once __DIR__ . "../../APP/conexion.php";

exigirMetodo("POST");

$datos = leerJsonEntrada();

// Acepta iniciar sesion unicamente con "usuario" y contraseña
$email = trim($datos["email"] ?? "");
$password = $datos["password"] ?? "";

if ($email === "" || $password === "") {
    enviarJson([
        "ok" => false,
        "mensaje" => "Debes introducir email y contraseña."
    ], 400);
}

try {
    // Solo cogemos 1
    $sql = "SELECT id, email, password_hash, rol
            FROM usuarios
            WHERE email = :email
            LIMIT 1";
    
    $stmt = $conexion->prepare($sql);
    $stmt->execute([
        ":email" => $email
    ]);

    $fila = $stmt->fetch();
} catch (PDOException $e) {
    error_log("Error en login.php: " . $e->getMessage());
    enviarJson([
        "ok" => false,
        "mensaje" => "Error interno al verificar las credenciales."
    ], 500);
}

// Mensaje de fallo
if (!$fila || !password_verify($password, $fila["password_hash"])) {
    enviarJson([
        "ok" => false,
        "mensaje" => "Credenciales incorrectas"
    ], 401);
}

$usuarioSesion = [
    "id"    => $fila["id"],
    "email" => $fila["email"],
    "rol"   => $fila["rol"]
];

guardarUsuarioEnSesion($usuarioSesion);

// Si llegamos hasta aqui es que todo es correcto y mandamos el JSON final valido
enviarJson([
    "ok" => true,
    "mensaje" => "Inicio de sesion correcto.",
    "usuario" => $usuarioSesion
]);