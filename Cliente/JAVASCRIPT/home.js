// =========================================================
// home.js
// Redirección de botones y sesión de la landing page.
// =========================================================

// Si ya ha iniciado sesión, cambiamos los textos de los botones
const usuarioGuardado = sessionStorage.getItem("usuarioActivo");

if (usuarioGuardado) {
    document.getElementById("btn-header-login").textContent = "Mi inicio";
    document.getElementById("btn-header-login").href = "inicioUsuario.html";

    document.getElementById("btn-cta-login").textContent = "Ir a mi inicio";
    document.getElementById("btn-cta-login").href = "inicioUsuario.html";

    document.getElementById("btn-cta-final").href = "inicioUsuario.html";
}