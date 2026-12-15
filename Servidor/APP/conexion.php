<?php
require_once __DIR__ . "/config.php";

$dsn =  "mysql: host=" . DB_HOST . 
        ";port=" . DB_PORT . 
        ";dbname=" . DB_NAME .
        ";charset=" . DB_CHARSET;
        
try {
    $conexion = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false
    ]);
} catch (PDOException $e) {
    // Registra el error real en los logs internos de PHP
    error_log(("Error de conexion PDO: " . $e->getMessage()));

    // Devuelve una respuesta limpia en JSON sin exponer datos internos
    http_response_code(500);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode([
        "ok" => false,
        "mensaje" => "Error interno al conectar con la base de datos"
    ]);
    exit;
}