<?php
/**
 * Envia una respuesta en formato JSON y detiene la ejecución
 * @param mixed $datos
 * @param mixed $codigoHttp
 */
function enviarJson($datos, $codigoHttp = 200) {
    http_response_code($codigoHttp);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Comprueba que la peticion utiliza el metodo esperado
 * @param mixed $metodoEsperado
 * @return
 */
function exigirMetodo($metodoEsperado) {
    if ($_SERVER["REQUEST_METHOD"] !== strtoupper($metodoEsperado)) {
        enviarJson([
            "ok" => false,
            "mensaje" => "Método HTTP no permitido, Se esperaba " . strtoupper($metodoEsperado) . "."
        ], 405);
    }
}

/**
 * Lee y decodifica el cuerpo JSON enviado por el cliente
 * @return
 */
function leerJsonEntrada() {
    $cuerpo = file_get_contents("php://input");
    $datos = json_decode($cuerpo, true);

    if (!is_array($datos)) {
        enviarJson([
            "ok" => false,
            "mensaje" => "El formato JSON enviado no es valido"
        ], 400 );
    }

    return $datos;
}