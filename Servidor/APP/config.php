<?php
// Configuracion de la base de datos (con define para que no cambien de valor nunca)
define("DB_HOST", "localhost");
define("DB_PORT", "3306");
define("DB_NAME", "red_dead_rol");
define("DB_USER", "root");
define("DB_PASS", "");
define("DB_CHARSET", "utf8mb4");

/* ============================================================
   DOCUMENTACION DEL ARCHIVO
   ------------------------------------------------------------
   Este archivo no define funciones: solo fija la configuracion
   global de la base de datos mediante constantes (define), que
   no pueden cambiar de valor durante la ejecucion.

   Constantes definidas:
   - DB_HOST    : direccion del servidor MySQL (localhost, XAMPP).
   - DB_PORT    : puerto de MySQL (3306, el estandar de XAMPP).
   - DB_NAME    : nombre de la base de datos ("red_dead_rol").
   - DB_USER    : usuario de la base de datos (root, por defecto).
   - DB_PASS    : contrasena del usuario (vacia en XAMPP).
   - DB_CHARSET : codificacion de caracteres (utf8mb4, admite
                  acentos y emojis).

   Estas constantes las lee "conexion.php" para montar el DSN
   de la conexion PDO.
   ============================================================ */
