const HTML_HEADER = `
    <header class="cabecera">
        <a href="inicioUsuario.html"><img src="../img/Logotipo.png" alt="Logo" class="logo"></a>

        <button class="boton-menu" id="botonMenu">☰</button>

        <nav class="menu" id="menu">
            <a href="inicioUsuario.html" class="activo">Inicio</a>
            <a href="en-construccion.html">Mis campañas</a>
            <a href="personajes.html">Personajes</a>
            <a href="en-construccion.html">Mapa</a>
        </nav>

        <div class="usuario">
            <a href="en-construccion.html"><i class="fa-solid fa-bell"></i></a>
            <button class="boton-usuario" id="botonUsuario">
                <span id="nombreCabecera">Usuario</span> ▾
            </button>
            <ul class="desplegable oculto" id="desplegable">
                <li><a href="en-construccion.html">Mi perfil</a></li>
                <li><a href="login.html" id="cerrarSesion">Cerrar sesión</a></li>
            </ul>
        </div>
    </header>
`;

const HTML_FOOTER = `
    <footer class="pie">
        <div class="pie-columnas">
            <div>
                <h3>Funciones</h3>
                <a href="personajes.html">Personajes</a>
                <a href="en-construccion.html">Campañas</a>
                <a href="en-construccion.html">Calendario</a>
            </div>
            <div>
                <h3>Ayuda</h3>
                <a href="en-construccion.html">Preguntas frecuentes</a>
                <a href="en-construccion.html">Contacto</a>
            </div>
            <div>
                <h3>Legal</h3>
                <a href="en-construccion.html">Aviso legal</a>
                <a href="en-construccion.html">Privacidad</a>
            </div>
            <div>
                <h3>Conecta</h3>
                <div class="redes">
                    <a href="https://www.instagram.com/redeadrol/" title="Instagram" target=_blank><i class="fa-brands fa-instagram"></i></a>
                    <a href="#" title="Discord"><i class="fa-brands fa-discord"></i></a>
                    <a href="#" title="TikTok"><i class="fa-brands fa-tiktok"></i></a>
                </div>
            </div>
        </div>
        <p class="copy">© 2026 · Proyecto Integrador · Red Dead Rol</p>
    </footer>
`;

// Busca el div por su class y le mete el HTML tal cual
document.querySelectorAll(".header").forEach(div => {
    div.innerHTML = HTML_HEADER;
});

document.querySelectorAll(".footer").forEach(div => {
    div.innerHTML = HTML_FOOTER;
});