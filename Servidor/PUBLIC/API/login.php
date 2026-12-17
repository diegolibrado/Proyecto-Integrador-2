<?php
require_once __DIR__ . "/../../APP/respuestas.php";
require_once __DIR__ . "/../../APP/sesiones.php";
require_once __DIR__ . "/../../APP/conexion.php";

exigirMetodo("POST");

$datos = leerJsonEntrada();

// Acepta iniciar sesion unicamente con "email" y contraseña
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
    $sql = "SELECT id_usuario, nombre, email, contrasena, imagen
            FROM usuario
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
if (!$fila || !password_verify($password, $fila["contrasena"])) {
    enviarJson([
        "ok" => false,
        "mensaje" => "Credenciales incorrectas"
    ], 401);
}

$usuarioSesion = [
    "id_usuario" => (int) $fila["id_usuario"],
    "nombre"     => $fila["nombre"],
    "email"      => $fila["email"],
    "imagen"     => $fila["imagen"]
];

guardarUsuarioEnSesion($usuarioSesion);

// Si llegamos hasta aqui es que todo es correcto y mandamos el JSON final valido
enviarJson([
    "ok" => true,
    "mensaje" => "Inicio de sesion correcto.",
    "usuario" => $usuarioSesion
]);