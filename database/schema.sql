-- Tabla Anaqueles
CREATE TABLE IF NOT EXISTS anaqueles(
    id_anaquel INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    descripcion TEXT NOT NULL
);

-- Tabla de Libros
CREATE TABLE IF NOT EXISTS libros(
    id_libro INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo TEXT NOT NULL,
    isbn_10 VARCHAR(30) UNIQUE,
    isbn_13 VARCHAR(30) UNIQUE,
    subtitulo TEXT,
    autores TEXT NOT NULL,
    categoria VARCHAR(30) NOT NULL,
    descripcion TEXT,
    anio_publicacion SMALLINT,
    editorial TEXT,
    no_paginas INT,
    edicion VARCHAR(20)
);

-- Tabla de Usuarios
CREATE TABLE IF NOT EXISTS usuarios(
    id_usuario INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_usuario VARCHAR(64) NOT NULL UNIQUE,
    matricula VARCHAR(64) UNIQUE,
    nombre VARCHAR(60) NOT NULL,
    ap_paterno VARCHAR(60) NOT NULL,
    ap_materno VARCHAR(60),
    correo VARCHAR(255) NOT NULL UNIQUE,
    telefono VARCHAR(15),
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('administrador', 'encargado', 'lector')),
    estado VARCHAR(20) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo')),
    clave VARCHAR(255) NOT NULL,
    cambiar_clave BOOLEAN NOT NULL DEFAULT TRUE,
    token_recuperacion VARCHAR(255),
    token_expiracion TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS niveles(
    id_nivel INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    anaquel_id INT NOT NULL REFERENCES anaqueles(id_anaquel),
    no_nivel VARCHAR(30) NOT NULL,
    UNIQUE (anaquel_id, no_nivel)
);

CREATE SEQUENCE IF NOT EXISTS seq_codigo_inventario
START WITH 1
INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS ejemplares(
    id_ejemplar INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo_inventario VARCHAR(30) UNIQUE NOT NULL
        DEFAULT ('BIB-' || LPAD(nextval('seq_codigo_inventario')::TEXT, 6, '0')),
    libro_id INT NOT NULL REFERENCES libros(id_libro),
    estado_fisico VARCHAR(30) NOT NULL CHECK (estado_fisico IN ('nuevo', 'bueno', 'regular', 'deteriorado')),
    estado_sistema VARCHAR(30) NOT NULL DEFAULT 'disponible' CHECK (estado_sistema IN ('disponible', 'prestado', 'dado de baja', 'perdido', 'en mantenimiento')),
    nivel_id INT NOT NULL REFERENCES niveles(id_nivel) 
);

-- Vincular la secuencia a la columna automáticamente en caso de eliminar la tabla de ejemplares
ALTER SEQUENCE seq_codigo_inventario OWNED BY ejemplares.codigo_inventario;

CREATE TABLE IF NOT EXISTS prestamos(
    id_prestamo INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lector_id INT NOT NULL REFERENCES usuarios(id_usuario),
    atendido_por_id INT NOT NULL REFERENCES usuarios(id_usuario),
    fecha_prestamo TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_limite DATE NOT NULL,
    renovaciones SMALLINT NOT NULL DEFAULT 0 CHECK (renovaciones >= 0);
);

CREATE TABLE IF NOT EXISTS detalle_prestamos(
    id_detalle INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    prestamo_id INT NOT NULL REFERENCES prestamos(id_prestamo),
    ejemplar_id INT NOT NULL REFERENCES ejemplares(id_ejemplar),
    fecha_devolucion TIMESTAMPTZ,
    recibido_por_id INT REFERENCES usuarios(id_usuario),
    observaciones TEXT,
    UNIQUE (prestamo_id, ejemplar_id)
);

CREATE TABLE IF NOT EXISTS configuraciones(
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    dia_prestamo SMALLINT NOT NULL DEFAULT 7 CHECK (dia_prestamo > 0),
    max_libros_lector SMALLINT NOT NULL DEFAULT 6 CHECK (max_libros_lector > 0),
    max_renovaciones SMALLINT NOT NULL DEFAULT 1 CHECK (max_renovaciones >= 0)
);