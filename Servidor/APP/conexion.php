<?php
require_once __DIR__ . "/config.php";

$dsn =  "mysql:host=" . DB_HOST .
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

/* ============================================================
   DOCUMENTACION DEL ARCHIVO
   ------------------------------------------------------------
   Este archivo no define funciones: crea la conexion PDO a
   MySQL y deja disponible la variable $conexion para
   cualquier endpoint que lo incluya con require_once.

   Flujo del script:
   1. Incluye "config.php" para leer las constantes de BD.
   2. Monta el DSN (cadena de conexion): host + puerto + nombre
      de la base de datos + juego de caracteres.
   3. Crea el objeto PDO con tres atributos de seguridad:
      - ERRMODE_EXCEPTION      : los errores SQL lanzan
                                 excepciones en vez de fallar
                                 en silencio.
      - DEFAULT_FETCH_MODE     : fetch() devuelve arrays
                                 asociativos por defecto.
      - EMULATE_PREPARES false : usa consultas preparadas
                                 reales de MySQL (proteccion
                                 contra inyeccion SQL).
   4. Si la conexion falla (PDOException):
      - Registra el error real en el log interno de PHP con
        error_log().
      - Devuelve un 500 con un JSON generico que no expone
        datos internos y corta la ejecucion con exit().
   ============================================================ */
