// =========================================================
// inicioUsuario.js
// Pone el nombre del usuario que ha iniciado sesión.
// login.js lo guarda en sessionStorage con la clave "usuarioActivo".
// =========================================================

const usuarioGuardado = sessionStorage.getItem("usuarioActivo");

if (usuarioGuardado) {
    const usuario = JSON.parse(usuarioGuardado);

    document.getElementById("nombreSaludo").textContent = usuario.nombre;
    document.getElementById("nombreCabecera").textContent = usuario.nombre;
}