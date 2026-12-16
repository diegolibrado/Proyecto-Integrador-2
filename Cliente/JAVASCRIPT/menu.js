// =========================================================
// menu.js
// Hace funcionar la cabecera (igual en todas las páginas):
//  1. Botón ☰ para abrir el menú en el móvil.
//  2. Desplegable del usuario (Mi perfil / Cerrar sesión).
//  3. Cerrar sesión.
// =========================================================

const botonMenu = document.getElementById("botonMenu");
const menu = document.getElementById("menu");
const botonUsuario = document.getElementById("botonUsuario");
const desplegable = document.getElementById("desplegable");
const cerrarSesion = document.getElementById("cerrarSesion");

// 1. Abrir o cerrar el menú en el móvil
botonMenu.addEventListener("click", function () {
    menu.classList.toggle("abierto");
});

// 2. Abrir o cerrar el desplegable del usuario
botonUsuario.addEventListener("click", function () {
    desplegable.classList.toggle("oculto");
});

// 3. Al cerrar sesión borramos el usuario guardado por el login
cerrarSesion.addEventListener("click", function () {
    sessionStorage.removeItem("usuarioActivo");
});