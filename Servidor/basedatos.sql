-- =====================================================================
--  RED DEAD ROL · Proyecto Integrador 2º DAW
--  Script de creación de la base de datos (MySQL / MariaDB)
--  Traducción directa del modelo E/R definitivo.
--
--  Decisiones de traducción (no cambian el E/R):
--   · Nombres de tablas y columnas sin "ñ" (campana, contrasena).
--   · CARACTERISTICA: cada una de sus 9 características es una fila;
--     la relación TIENE (9:N) guarda valor_base y modificador.
--   · El atributo "campaña" de NPC es la clave foránea id_campana
--     (relación Contiene).
--   · Relaciones 1:N  -> clave foránea en el lado N.
--     Relaciones N:M  -> tabla intermedia con clave primaria compuesta.
-- =====================================================================

DROP DATABASE IF EXISTS red_dead_rol;
CREATE DATABASE red_dead_rol
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_spanish_ci;
USE red_dead_rol;


-- ---------------------------------------------------------------------
--  USUARIO
-- ---------------------------------------------------------------------
CREATE TABLE usuario (
    id_usuario   INT UNSIGNED  AUTO_INCREMENT,
    nombre       VARCHAR(50)   NOT NULL,
    email        VARCHAR(100)  NOT NULL,
    contrasena   VARCHAR(255)  NOT NULL,           -- hash de password_hash()
    imagen       VARCHAR(255)  NULL,               -- ruta de la imagen
    CONSTRAINT pk_usuario        PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuario_nombre UNIQUE (nombre),  -- el login acepta usuario o email
    CONSTRAINT uq_usuario_email  UNIQUE (email)
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  CAMPAÑA  (+ Dirige (Sheriff) 1:N)
-- ---------------------------------------------------------------------
CREATE TABLE campana (
    id_campana     INT UNSIGNED  AUTO_INCREMENT,
    titulo         VARCHAR(100)  NOT NULL,
    tematica       VARCHAR(60)   NOT NULL,
    sistema_juego  VARCHAR(60)   NOT NULL,
    ambientacion   VARCHAR(100)  NOT NULL,
    descripcion    TEXT          NULL,
    estado         ENUM('activa', 'terminada') NOT NULL DEFAULT 'activa',
    codigo_acceso  VARCHAR(12)   NOT NULL,
    id_sheriff     INT UNSIGNED  NOT NULL,         -- Dirige (Sheriff)
    CONSTRAINT pk_campana         PRIMARY KEY (id_campana),
    CONSTRAINT uq_campana_codigo  UNIQUE (codigo_acceso),
    CONSTRAINT fk_campana_sheriff FOREIGN KEY (id_sheriff)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  PARTICIPA (Vaquero)  USUARIO N:M CAMPAÑA  [(0,n) - (0,n)]
-- ---------------------------------------------------------------------
CREATE TABLE participa (
    id_usuario  INT UNSIGNED  NOT NULL,
    id_campana  INT UNSIGNED  NOT NULL,
    estado      ENUM('activo', 'abandonado', 'expulsado') NOT NULL DEFAULT 'activo',
    expulsion   VARCHAR(255)  NULL,                -- motivo de la expulsión
    CONSTRAINT pk_participa          PRIMARY KEY (id_usuario, id_campana),
    CONSTRAINT fk_participa_usuario  FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_participa_campana  FOREIGN KEY (id_campana)
        REFERENCES campana (id_campana)
        ON DELETE CASCADE ON UPDATE CASCADE,
    -- Si está expulsado tiene que haber motivo
    CONSTRAINT ck_participa_expulsion CHECK (estado <> 'expulsado' OR expulsion IS NOT NULL)
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  PERSONAJE  (+ Crea (Vaquero) 1:N, + Contiene CAMPAÑA 1:N)
-- ---------------------------------------------------------------------
CREATE TABLE personaje (
    id_personaje  INT UNSIGNED      AUTO_INCREMENT,
    nombre        VARCHAR(60)       NOT NULL,
    edad          TINYINT UNSIGNED  NULL,
    origen        VARCHAR(60)       NULL,
    arquetipo     VARCHAR(40)       NOT NULL,
    historia      TEXT              NULL,
    imagen        VARCHAR(255)      NULL,
    honor         TINYINT UNSIGNED  NOT NULL DEFAULT 50,
    experiencia   INT UNSIGNED      NOT NULL DEFAULT 0,
    nivel         TINYINT UNSIGNED  NOT NULL DEFAULT 1,
    inventario    TEXT              NULL,
    id_usuario    INT UNSIGNED      NOT NULL,      -- Crea (Vaquero)
    id_campana    INT UNSIGNED      NOT NULL,      -- Contiene
    CONSTRAINT pk_personaje         PRIMARY KEY (id_personaje),
    CONSTRAINT fk_personaje_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_personaje_campana FOREIGN KEY (id_campana)
        REFERENCES campana (id_campana)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT ck_personaje_honor   CHECK (honor BETWEEN 0 AND 100),
    CONSTRAINT ck_personaje_nivel   CHECK (nivel >= 1)
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  CARACTERISTICA  (catálogo con las 9 características)
-- ---------------------------------------------------------------------
CREATE TABLE caracteristica (
    id_caracteristica  TINYINT UNSIGNED  AUTO_INCREMENT,
    nombre             VARCHAR(30)       NOT NULL,
    CONSTRAINT pk_caracteristica        PRIMARY KEY (id_caracteristica),
    CONSTRAINT uq_caracteristica_nombre UNIQUE (nombre)
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  TIENE  PERSONAJE (9,9) - CARACTERISTICA (0,n)
-- ---------------------------------------------------------------------
CREATE TABLE tiene (
    id_personaje       INT UNSIGNED      NOT NULL,
    id_caracteristica  TINYINT UNSIGNED  NOT NULL,
    valor_base         INT               NOT NULL DEFAULT 0,
    modificador        INT               NOT NULL DEFAULT 0,
    CONSTRAINT pk_tiene                PRIMARY KEY (id_personaje, id_caracteristica),
    CONSTRAINT fk_tiene_personaje      FOREIGN KEY (id_personaje)
        REFERENCES personaje (id_personaje)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_tiene_caracteristica FOREIGN KEY (id_caracteristica)
        REFERENCES caracteristica (id_caracteristica)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT ck_tiene_valor_base     CHECK (valor_base >= 0)
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  NPC  (+ Crea (Sheriff) 1:N, + Contiene CAMPAÑA 1:N)
-- ---------------------------------------------------------------------
CREATE TABLE npc (
    id_npc      INT UNSIGNED      AUTO_INCREMENT,
    nombre      VARCHAR(60)       NOT NULL,
    edad        TINYINT UNSIGNED  NULL,
    origen      VARCHAR(60)       NULL,
    arquetipo   VARCHAR(40)       NULL,
    historia    TEXT              NULL,
    id_sheriff  INT UNSIGNED      NOT NULL,        -- Crea (Sheriff)
    id_campana  INT UNSIGNED      NOT NULL,        -- Contiene (atributo "campaña")
    CONSTRAINT pk_npc          PRIMARY KEY (id_npc),
    CONSTRAINT fk_npc_sheriff  FOREIGN KEY (id_sheriff)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_npc_campana  FOREIGN KEY (id_campana)
        REFERENCES campana (id_campana)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  PARTIDA  (+ Tiene CAMPAÑA 1:N, + Gestiona (Sheriff) 1:N)
-- ---------------------------------------------------------------------
CREATE TABLE partida (
    id_partida     INT UNSIGNED       AUTO_INCREMENT,
    numero_sesion  SMALLINT UNSIGNED  NOT NULL,
    titulo         VARCHAR(100)       NOT NULL,
    fecha          DATE               NOT NULL,
    hora           TIME               NOT NULL,
    ubicacion      VARCHAR(150)       NOT NULL,
    descripcion    TEXT               NULL,
    id_campana     INT UNSIGNED       NOT NULL,    -- Tiene
    id_sheriff     INT UNSIGNED       NOT NULL,    -- Gestiona (Sheriff)
    CONSTRAINT pk_partida          PRIMARY KEY (id_partida),
    -- El número de sesión no se repite dentro de una misma campaña
    CONSTRAINT uq_partida_sesion   UNIQUE (id_campana, numero_sesion),
    CONSTRAINT fk_partida_campana  FOREIGN KEY (id_campana)
        REFERENCES campana (id_campana)
        ON DELETE CASCADE ON UPDATE CASCADE,   -- al borrar la campaña se borran sus partidas
    CONSTRAINT fk_partida_sheriff  FOREIGN KEY (id_sheriff)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT ck_partida_sesion   CHECK (numero_sesion >= 1)
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  JUEGA (Usuario)  USUARIO N:M PARTIDA
-- ---------------------------------------------------------------------
CREATE TABLE juega (
    id_usuario  INT UNSIGNED  NOT NULL,
    id_partida  INT UNSIGNED  NOT NULL,
    CONSTRAINT pk_juega          PRIMARY KEY (id_usuario, id_partida),
    CONSTRAINT fk_juega_usuario  FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_juega_partida  FOREIGN KEY (id_partida)
        REFERENCES partida (id_partida)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  NOTA  (+ Contiene CAMPAÑA 1:N)
-- ---------------------------------------------------------------------
CREATE TABLE nota (
    id_nota     INT UNSIGNED  AUTO_INCREMENT,
    titulo      VARCHAR(100)  NOT NULL,
    contenido   TEXT          NOT NULL,
    fecha       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_campana  INT UNSIGNED  NOT NULL,
    CONSTRAINT pk_nota          PRIMARY KEY (id_nota),
    CONSTRAINT fk_nota_campana  FOREIGN KEY (id_campana)
        REFERENCES campana (id_campana)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  INVITACION  (+ Emite (Sheriff), + Recibe (Vaquero), + Tiene CAMPAÑA)
-- ---------------------------------------------------------------------
CREATE TABLE invitacion (
    id_invitacion  INT UNSIGNED  AUTO_INCREMENT,
    id_emisor      INT UNSIGNED  NOT NULL,         -- Emite (Sheriff)
    id_receptor    INT UNSIGNED  NOT NULL,         -- Recibe (Vaquero)
    id_campana     INT UNSIGNED  NOT NULL,         -- Tiene
    CONSTRAINT pk_invitacion          PRIMARY KEY (id_invitacion),
    -- Un jugador no puede tener dos invitaciones a la misma campaña
    CONSTRAINT uq_invitacion          UNIQUE (id_receptor, id_campana),
    CONSTRAINT fk_invitacion_emisor   FOREIGN KEY (id_emisor)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_invitacion_receptor FOREIGN KEY (id_receptor)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_invitacion_campana  FOREIGN KEY (id_campana)
        REFERENCES campana (id_campana)
        ON DELETE CASCADE ON UPDATE CASCADE
    -- Que emisor y receptor sean distintos lo comprueba el PHP:
    -- MySQL no permite CHECK sobre columnas con FK en cascada.
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  NOTIFICACION
-- ---------------------------------------------------------------------
CREATE TABLE notificacion (
    id_notificacion  INT UNSIGNED  AUTO_INCREMENT,
    mensaje          TEXT          NOT NULL,
    fecha            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tipo             ENUM('invitacion', 'aceptacion', 'rechazo', 'expulsion', 'comunicado', 'aviso') NOT NULL,
    leida            BOOLEAN       NOT NULL DEFAULT FALSE,
    CONSTRAINT pk_notificacion PRIMARY KEY (id_notificacion)
) ENGINE = InnoDB;

-- EMITE (Sheriff)  USUARIO N:M NOTIFICACION
CREATE TABLE emite_notificacion (
    id_usuario       INT UNSIGNED  NOT NULL,
    id_notificacion  INT UNSIGNED  NOT NULL,
    CONSTRAINT pk_emite_notificacion PRIMARY KEY (id_usuario, id_notificacion),
    CONSTRAINT fk_emite_usuario      FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_emite_notificacion FOREIGN KEY (id_notificacion)
        REFERENCES notificacion (id_notificacion)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;

-- RECIBE (Vaquero)  USUARIO N:M NOTIFICACION
CREATE TABLE recibe_notificacion (
    id_usuario       INT UNSIGNED  NOT NULL,
    id_notificacion  INT UNSIGNED  NOT NULL,
    CONSTRAINT pk_recibe_notificacion PRIMARY KEY (id_usuario, id_notificacion),
    CONSTRAINT fk_recibe_usuario      FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_recibe_notificacion FOREIGN KEY (id_notificacion)
        REFERENCES notificacion (id_notificacion)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;

-- GENERA  CAMPAÑA N:M NOTIFICACION
CREATE TABLE genera_notificacion (
    id_campana       INT UNSIGNED  NOT NULL,
    id_notificacion  INT UNSIGNED  NOT NULL,
    CONSTRAINT pk_genera_notificacion PRIMARY KEY (id_campana, id_notificacion),
    CONSTRAINT fk_genera_campana      FOREIGN KEY (id_campana)
        REFERENCES campana (id_campana)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_genera_notificacion FOREIGN KEY (id_notificacion)
        REFERENCES notificacion (id_notificacion)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  MARCADOR  (+ Crea USUARIO 1:N, + Contiene CAMPAÑA 1:N)
-- ---------------------------------------------------------------------
CREATE TABLE marcador (
    id_marcador  INT UNSIGNED       AUTO_INCREMENT,
    nombre       VARCHAR(60)        NOT NULL,
    descripcion  TEXT               NULL,
    visibilidad  ENUM('todos', 'sheriff') NOT NULL DEFAULT 'todos',
    fila         SMALLINT UNSIGNED  NOT NULL,      -- posición en la cuadrícula del mapa
    columna      SMALLINT UNSIGNED  NOT NULL,
    fecha        DATETIME           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_usuario   INT UNSIGNED       NOT NULL,      -- Crea
    id_campana   INT UNSIGNED       NOT NULL,      -- Contiene
    CONSTRAINT pk_marcador          PRIMARY KEY (id_marcador),
    CONSTRAINT fk_marcador_usuario  FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_marcador_campana  FOREIGN KEY (id_campana)
        REFERENCES campana (id_campana)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;


-- ---------------------------------------------------------------------
--  SANCION_RECOMPENSA  (+ Recibe PERSONAJE 1:N, + Aplica (Sheriff) 1:N)
-- ---------------------------------------------------------------------
CREATE TABLE sancion_recompensa (
    id_movimiento      INT UNSIGNED  AUTO_INCREMENT,
    tipo               ENUM('sancion', 'recompensa') NOT NULL,
    atributo_afectado  VARCHAR(30)   NULL,         -- p. ej. honor, dinero, experiencia
    objeto_afectado    VARCHAR(100)  NULL,         -- p. ej. un objeto del inventario
    cantidad           INT           NOT NULL,
    motivo             VARCHAR(255)  NOT NULL,
    fecha              DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_personaje       INT UNSIGNED  NOT NULL,     -- Recibe
    id_sheriff         INT UNSIGNED  NOT NULL,     -- Aplica (Sheriff)
    CONSTRAINT pk_sancion_recompensa PRIMARY KEY (id_movimiento),
    CONSTRAINT fk_sancion_personaje  FOREIGN KEY (id_personaje)
        REFERENCES personaje (id_personaje)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_sancion_sheriff    FOREIGN KEY (id_sheriff)
        REFERENCES usuario (id_usuario)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;


-- =====================================================================
--  DATOS FIJOS: catálogo de características
-- =====================================================================
INSERT INTO caracteristica (nombre) VALUES
    ('Salud'), ('Resistencia'), ('Dinero'), ('Puntería'), ('Fuerza'),
    ('Agilidad'), ('Carisma'), ('Sigilo'), ('Supervivencia');


-- =====================================================================
--  DATOS DE PRUEBA
--  Fecha de referencia: diciembre de 2026 (hay partidas pasadas y futuras)
--  Contraseña de TODOS los usuarios de prueba:  Vaquero2026
--  (guardada con password_hash(), se comprueba con password_verify())
-- =====================================================================

-- ---------------- USUARIOS ----------------
INSERT INTO usuario (id_usuario, nombre, email, contrasena, imagen) VALUES
    (1, 'Lucas Lobera',     'lucas.lobera@reddeadrol.com',     '$2y$10$FchimxJAKazfGNUCk2RmaOKjAxATsHuiVdudns2xIeYPFl.KK5LlS', NULL),
    (2, 'Diego Librado',    'diego.librado@reddeadrol.com',    '$2y$10$AzjcY9mSJ6wsdycXtB4WQen3Ff3gyERn3HCVMmCZ371uc0jOuwqqm', NULL),
    (3, 'Guillermo Medina', 'guillermo.medina@reddeadrol.com', '$2y$10$pSJ7ZhvP6Wy64DfUY.ue7OciFAld1u3SO/h1TrRTyYh/wxT1rmlSW', NULL),
    (4, 'Enzo Ruiz',        'enzo.ruiz@reddeadrol.com',        '$2y$10$IP9a3JCitcL76VLG/W7AM.Pc43oV6hFbS2kI5vXeJckGzyTp02QZ.', NULL);

-- ---------------- CAMPAÑAS ----------------
-- Cada usuario es Sheriff de una campaña y Vaquero en otras (el rol va por campaña)
INSERT INTO campana (id_campana, titulo, tematica, sistema_juego, ambientacion, descripcion, estado, codigo_acceso, id_sheriff) VALUES
    (1, 'Forajidos de Valentine', 'Viejo Oeste', 'Red Dead Rol', 'Valentine, Nuevo Hanover, 1899',
        'La banda llega a Valentine perseguida por los Pinkerton y necesita dinero rápido para huir hacia el norte.',
        'activa', 'VAL1899', 3),
    (2, 'Fiebre del oro', 'Viejo Oeste', 'Red Dead Rol', 'Montañas de Ambarino, 1898',
        'Un viejo prospector asegura haber encontrado una veta de oro en una mina abandonada. Todos quieren su parte.',
        'activa', 'ORO1898', 1),
    (3, 'Sangre en Saint Denis', 'Viejo Oeste', 'Red Dead Rol', 'Saint Denis, Lemoyne, 1897',
        'Un golpe en el banco de Saint Denis que salió mal. La campaña terminó con la banda dividida.',
        'terminada', 'SDN1897', 2),
    (4, 'El último tren a Blackwater', 'Viejo Oeste', 'Red Dead Rol', 'Blackwater, West Elizabeth, 1900',
        'El último tren del siglo transporta la paga del ejército. Campaña recién creada: el Sheriff está reuniendo a su banda.',
        'activa', 'BLK1900', 4);

-- ---------------- PARTICIPA (Vaqueros en cada campaña) ----------------
INSERT INTO participa (id_usuario, id_campana, estado, expulsion) VALUES
    (1, 1, 'activo', NULL),
    (2, 1, 'activo', NULL),
    (4, 1, 'activo', NULL),
    (2, 2, 'activo', NULL),
    (3, 2, 'activo', NULL),
    (4, 2, 'activo', NULL),
    (1, 3, 'activo', NULL),
    (3, 3, 'activo', NULL),
    (4, 3, 'expulsado', 'Traicionó a la banda y se quedó con el botín del banco.');
    -- La campaña 4 aún no tiene jugadores: solo invitaciones pendientes

-- ---------------- PERSONAJES ----------------
INSERT INTO personaje (id_personaje, nombre, edad, origen, arquetipo, historia, imagen, honor, experiencia, nivel, inventario, id_usuario, id_campana) VALUES
    (1, 'Lobo Lobera', 31, 'Nuevo Hanover', 'Pistolero',
        'Creció en los ranchos de Nuevo Hanover y aprendió a disparar antes que a leer. Busca al hombre que quemó su granja.',
        NULL, 72, 340, 3, 'Revólver Cattleman, 24 balas, cantimplora, lazo, foto de su madre', 1, 1),
    (2, 'McNrow Charles', 38, 'Lemoyne', 'Tahúr',
        'Jugador de póker con más deudas que amigos. Se unió a la banda para escapar de un prestamista de Saint Denis.',
        NULL, 45, 280, 3, 'Baraja marcada, pistola Derringer, reloj de bolsillo, 3 fichas de casino', 2, 1),
    (3, 'Enzo Morgan', 35, 'West Elizabeth', 'Forajido',
        'Antiguo miembro de una banda de Blackwater. Callado, leal y siempre el primero en entrar en un tiroteo.',
        NULL, 60, 310, 3, 'Rifle Springfield, dinamita (2), cuchillo de caza, mapa de Nuevo Hanover', 4, 1),
    (4, 'Will Smith', 29, 'Nuevo Paraíso', 'Cazador',
        'Rastreador que conoce las montañas como nadie. Vende pieles en Valentine y sigue rumores de oro.',
        NULL, 80, 150, 2, 'Arco, 12 flechas, trampas, pieles de lobo, tónico de salud', 3, 2),
    (5, 'Doc Librado', 52, 'Saint Denis', 'Médico',
        'Médico expulsado de la ciudad por recetar "tónicos milagrosos". Cura heridas a cambio de oro.',
        NULL, 55, 120, 2, 'Maletín médico, vendas, láudano, revólver Schofield oxidado', 2, 2),
    (6, 'Kid Ruiz', 19, 'Armadillo', 'Explorador',
        'El más joven del grupo. Rápido, temerario y con muchas ganas de demostrar lo que vale.',
        NULL, 65, 90, 1, 'Catalejo, cuerda, cerillas, 2 cartuchos de dinamita', 4, 2),
    (7, 'Coyote Lobera', 40, 'Ambarino', 'Cazador',
        'Veterano de las montañas que bajó a Saint Denis buscando a su hermano desaparecido.',
        NULL, 68, 520, 4, 'Rifle Rolling Block, cuchillo, piel de oso, brújula', 1, 3),
    (8, 'Billy Medina', 33, 'Blackwater', 'Pistolero',
        'Pistolero elegante y fanfarrón. Cree que con su revólver y su sonrisa puede salir de cualquier lío.',
        NULL, 50, 480, 4, 'Dos revólveres Volcanic, sombrero de copa, 40 dólares escondidos', 3, 3),
    (9, 'Rata Ruiz', 27, 'Saint Denis', 'Forajido',
        'Ladrón de los muelles de Saint Denis. Acabó traicionando a la banda en el golpe al banco.',
        NULL, 10, 430, 4, 'Ganzúas, navaja, saco con monedas de oro', 4, 3);

-- ---------------- TIENE (9 características por personaje) ----------------
-- 1 Salud · 2 Resistencia · 3 Dinero · 4 Puntería · 5 Fuerza · 6 Agilidad · 7 Carisma · 8 Sigilo · 9 Supervivencia
INSERT INTO tiene (id_personaje, id_caracteristica, valor_base, modificador) VALUES
    (1,1,8,0), (1,2,7,0), (1,3,45,0), (1,4,9,1), (1,5,6,0), (1,6,7,0), (1,7,5,0), (1,8,4,0), (1,9,6,0),
    (2,1,6,0), (2,2,5,0), (2,3,120,0),(2,4,6,0), (2,5,4,0), (2,6,6,0), (2,7,9,1), (2,8,7,0), (2,9,3,0),
    (3,1,9,0), (3,2,8,0), (3,3,30,0), (3,4,7,0), (3,5,8,0), (3,6,5,0), (3,7,4,0), (3,8,6,0), (3,9,7,0),
    (4,1,7,0), (4,2,8,0), (4,3,25,0), (4,4,8,0), (4,5,6,0), (4,6,8,0), (4,7,5,0), (4,8,8,1), (4,9,9,0),
    (5,1,6,0), (5,2,5,0), (5,3,80,0), (5,4,4,0), (5,5,4,0), (5,6,4,0), (5,7,7,0), (5,8,5,0), (5,9,8,1),
    (6,1,6,0), (6,2,6,0), (6,3,10,0), (6,4,6,0), (6,5,5,0), (6,6,9,1), (6,7,6,0), (6,8,8,0), (6,9,5,0),
    (7,1,9,0), (7,2,9,0), (7,3,60,0), (7,4,8,0), (7,5,7,0), (7,6,6,0), (7,7,4,0), (7,8,7,0), (7,9,10,0),
    (8,1,7,0), (8,2,6,0), (8,3,40,0), (8,4,10,0),(8,5,5,0), (8,6,8,0), (8,7,8,0), (8,8,4,0), (8,9,4,0),
    (9,1,6,0), (9,2,5,0), (9,3,200,0),(9,4,6,0), (9,5,5,0), (9,6,9,0), (9,7,3,-1),(9,8,10,0),(9,9,5,0);

-- ---------------- NPCs ----------------
INSERT INTO npc (id_npc, nombre, edad, origen, arquetipo, historia, id_sheriff, id_campana) VALUES
    (1, 'Tobías Crane', 54, 'Valentine', 'Herrero',
        'Herrero de Valentine. Ha oído que los Pinkerton preguntan por la banda. Misión: avisar a los jugadores si alguien pregunta por ellos.', 3, 1),
    (2, 'Madame Rosa', 41, 'Saint Denis', 'Dueña del saloon',
        'Regenta el saloon de Valentine y sabe todos los secretos del pueblo. Misión: vender información al mejor postor.', 3, 1),
    (3, 'Sheriff Malloy', 47, 'Valentine', 'Sheriff',
        'Sheriff corrupto que mira hacia otro lado a cambio de dinero. Misión: atrapar a la banda si no le pagan.', 3, 1),
    (4, 'Abe "el Viejo"', 68, 'Ambarino', 'Prospector',
        'Prospector que asegura haber encontrado oro en la mina abandonada. Misión: guiar a los jugadores a cambio de la mitad.', 1, 2),
    (5, 'Cornelius Gray', 50, 'Saint Denis', 'Banquero',
        'Banquero que quiere comprar los terrenos de la mina. Misión: impedir que los jugadores reclamen el oro.', 1, 2),
    (6, 'Padre Ignacio', 60, 'Nuevo Paraíso', 'Sacerdote',
        'Cura de una iglesia de Saint Denis que esconde a fugitivos. Misión: dar refugio a la banda a cambio de un favor.', 2, 3),
    (7, 'Thomas Hale', 45, 'Blackwater', 'Revisor de tren',
        'Revisor del último tren a Blackwater. Misión: conoce el vagón donde va la paga del ejército.', 4, 4);

-- ---------------- PARTIDAS ----------------
INSERT INTO partida (id_partida, numero_sesion, titulo, fecha, hora, ubicacion, descripcion, id_campana, id_sheriff) VALUES
    (1, 1, 'Llegada a Valentine',              '2026-11-21', '18:00:00', 'Discord · canal El Saloon', 'La banda llega a Valentine y busca un trabajo rápido.', 1, 3),
    (2, 2, 'Emboscada en Horseshoe Overlook',  '2026-12-05', '18:00:00', 'Casa de Guillermo',         'Los Pinkerton encuentran el campamento.',              1, 3),
    (3, 3, 'Duelo al amanecer',                '2026-12-19', '17:00:00', 'Discord · canal El Saloon', 'El Sheriff Malloy reta a la banda.',                   1, 3),
    (4, 4, 'Huida a las montañas',             '2027-01-09', '18:00:00', 'Casa de Guillermo',         'La banda intenta escapar hacia Ambarino.',             1, 3),
    (5, 1, 'Rumores de oro',                   '2026-12-12', '19:00:00', 'Casa de Lucas',             'Abe "el Viejo" cuenta su historia en el saloon.',      2, 1),
    (6, 2, 'La mina abandonada',               '2027-01-16', '19:00:00', 'Casa de Lucas',             'Primera expedición a la mina.',                        2, 1),
    (7, 1, 'Llegada a Saint Denis',            '2026-09-05', '18:30:00', 'Biblioteca de la universidad', 'La banda se instala en la ciudad.',                 3, 2),
    (8, 2, 'El baile del alcalde',             '2026-10-03', '18:30:00', 'Biblioteca de la universidad', 'Robo de los planos del banco durante el baile.',    3, 2),
    (9, 3, 'Sangre en el muelle',              '2026-10-31', '18:30:00', 'Discord · canal El Saloon',  'Final de la campaña: el golpe al banco sale mal.',     3, 2);

-- ---------------- JUEGA (jugadores de cada partida, mínimo 2) ----------------
INSERT INTO juega (id_usuario, id_partida) VALUES
    (1,1), (2,1), (4,1),
    (1,2), (2,2), (4,2),
    (1,3), (2,3), (4,3),
    (1,4), (2,4), (4,4),
    (2,5), (3,5), (4,5),
    (2,6), (3,6), (4,6),
    (1,7), (3,7), (4,7),
    (1,8), (3,8), (4,8),
    (1,9), (3,9);           -- Enzo ya había sido expulsado

-- ---------------- NOTAS ----------------
INSERT INTO nota (id_nota, titulo, contenido, fecha, id_campana) VALUES
    (1, 'Pistas del robo', 'El tren de las 6 lleva la nómina del rancho Emerald. Tobías dice que viajan 3 guardias.', '2026-11-21 21:30:00', 1),
    (2, 'Nombres a recordar', 'Madame Rosa (saloon), Sheriff Malloy (corrupto), Tobías Crane (herrero, de fiar).', '2026-12-05 21:00:00', 1),
    (3, 'Mapa de la mina', 'La entrada está al norte del lago Isabella. Abe dice que hay que ir de noche.', '2026-12-12 22:15:00', 2),
    (4, 'Resumen final', 'El golpe salió mal: Rata Ruiz huyó con el botín. La banda se separa.', '2026-10-31 22:00:00', 3);

-- ---------------- INVITACIONES (pendientes) ----------------
INSERT INTO invitacion (id_invitacion, id_emisor, id_receptor, id_campana) VALUES
    (1, 4, 1, 4),
    (2, 4, 2, 4),
    (3, 4, 3, 4);

-- ---------------- NOTIFICACIONES ----------------
INSERT INTO notificacion (id_notificacion, mensaje, fecha, tipo, leida) VALUES
    (1, 'Enzo Ruiz te ha invitado a la campaña «El último tren a Blackwater».', '2026-12-15 20:10:00', 'invitacion', FALSE),
    (2, 'Enzo Ruiz te ha invitado a la campaña «El último tren a Blackwater».', '2026-12-15 20:10:00', 'invitacion', FALSE),
    (3, 'Enzo Ruiz te ha invitado a la campaña «El último tren a Blackwater».', '2026-12-15 20:10:00', 'invitacion', FALSE),
    (4, 'La sesión 3 «Duelo al amanecer» se adelanta a las 17:00.',            '2026-12-14 10:00:00', 'comunicado', FALSE),
    (5, 'Guillermo Medina ha aceptado tu invitación a «Fiebre del oro».',      '2026-11-30 12:45:00', 'aceptacion', TRUE),
    (6, 'Has sido expulsado de «Sangre en Saint Denis». Motivo: traicionó a la banda y se quedó con el botín del banco.',
                                                                              '2026-10-10 09:00:00', 'expulsion',  TRUE),
    (7, 'Para la próxima sesión traed la ficha con el dinero del campamento actualizado.', '2026-12-13 18:20:00', 'comunicado', FALSE);

INSERT INTO emite_notificacion (id_usuario, id_notificacion) VALUES
    (4,1), (4,2), (4,3), (3,4), (3,5), (2,6), (1,7);

INSERT INTO recibe_notificacion (id_usuario, id_notificacion) VALUES
    (1,1), (2,2), (3,3),
    (1,4), (2,4), (4,4),    -- comunicado a todos los jugadores de la campaña 1
    (1,5),
    (4,6),
    (2,7), (3,7), (4,7);    -- comunicado a todos los jugadores de la campaña 2

INSERT INTO genera_notificacion (id_campana, id_notificacion) VALUES
    (4,1), (4,2), (4,3), (1,4), (2,5), (3,6), (2,7);

-- ---------------- MARCADORES DEL MAPA ----------------
INSERT INTO marcador (id_marcador, nombre, descripcion, visibilidad, fila, columna, fecha, id_usuario, id_campana) VALUES
    (1, 'Saloon de Valentine',   'Punto de encuentro de la banda.',                 'todos',   4,  7, '2026-11-21 18:30:00', 3, 1),
    (2, 'Escondite de la banda', 'Solo lo conoce el Sheriff hasta la sesión 4.',    'sheriff', 9,  3, '2026-12-05 18:10:00', 3, 1),
    (3, 'Mina abandonada',       'Entrada al norte del lago Isabella.',             'todos',  12, 15, '2026-12-12 19:30:00', 1, 2),
    (4, 'Campamento',            'Campamento de la banda en las montañas.',         'todos',   6, 10, '2026-12-12 20:00:00', 2, 2);

-- ---------------- SANCIONES Y RECOMPENSAS ----------------
INSERT INTO sancion_recompensa (id_movimiento, tipo, atributo_afectado, objeto_afectado, cantidad, motivo, fecha, id_personaje, id_sheriff) VALUES
    (1, 'recompensa', 'honor',  NULL,                 10, 'Salvó a Tobías Crane del incendio de la herrería.', '2026-12-05 20:00:00', 1, 3),
    (2, 'sancion',    'dinero', NULL,                 20, 'Perdió una apuesta en el saloon.',                  '2026-12-05 20:30:00', 2, 3),
    (3, 'recompensa', NULL,     'Revólver Schofield',  1, 'Lo encontró escondido en el saloon.',               '2026-12-12 21:00:00', 4, 1),
    (4, 'sancion',    'honor',  NULL,                 15, 'Traicionó a la banda en el golpe al banco.',        '2026-10-03 21:30:00', 9, 2);