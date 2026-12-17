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
        ], 400);
    }

    return $datos;
}

/* ============================================================
   DOCUMENTACION DE FUNCIONES
   ------------------------------------------------------------
   1) enviarJson($datos, $codigoHttp = 200)
      Envia al cliente una respuesta en formato JSON con su
      codigo HTTP (200 si no se indica otro) y detiene la
      ejecucion con exit(). Es la unica puerta de salida de la
      API: todas las respuestas, de exito o de error, salen
      por aqui.

   2) exigirMetodo($metodoEsperado)
      Comprueba que la peticion use el metodo HTTP indicado
      (GET, POST...). Si no coincide, responde con un 405 en
      JSON y corta la ejecucion. Evita que se invoque un
      endpoint con un metodo no permitido.

   3) leerJsonEntrada()
      Lee el cuerpo crudo de la peticion (php://input), lo
      decodifica de JSON a array asociativo de PHP y lo
      devuelve. Si el JSON es invalido, responde con un 400 en
      JSON y corta la ejecucion.
   ============================================================ */
