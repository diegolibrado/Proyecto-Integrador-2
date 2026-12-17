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

/* ============================================================
   DOCUMENTACION DEL ARCHIVO
   ------------------------------------------------------------
   Endpoint de inicio de sesion. No define funciones: es un
   script que se ejecuta de arriba a abajo en cada peticion.

   Flujo completo:
   1. Incluye los helpers: respuestas.php (salida JSON y
      validaciones), sesiones.php (gestion de sesiones) y
      conexion.php (conexion PDO a la BD).
   2. exigirMetodo("POST"): rechaza cualquier metodo que no
      sea POST con un 405.
   3. leerJsonEntrada(): lee el JSON del cliente con "email"
      y "password".
   4. Validacion basica: si falta el email o la contrasena,
      responde 400.
   5. Consulta preparada: busca el usuario por email (LIMIT 1)
      y recoge id_usuario, nombre, email, contrasena (hash) e
      imagen. Si la consulta falla, lo registra en el log y
      responde 500.
   6. Verificacion de credenciales: comprueba que el usuario
      exista y que password_verify() valide la contrasena
      contra su hash. Si falla, responde 401 con el mismo
      mensaje para ambos casos (no revela cual fallo).
   7. Si todo es correcto: monta $usuarioSesion con los datos
      publicos, lo guarda en la sesion con
      guardarUsuarioEnSesion() y responde 200 con el JSON
      {ok, mensaje, usuario}, que el frontend guarda en
      sessionStorage antes de redirigir a inicioUsuario.html.
   ============================================================ */
