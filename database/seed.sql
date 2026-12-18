-- Reinicio opcional si necesitas volver a ejecutar el seed desde cero:
-- TRUNCATE TABLE detalle_prestamos, prestamos, ejemplares, niveles, libros, anaqueles, usuarios, configuraciones RESTART IDENTITY CASCADE;

-- 1. Configuración global (usa los valores DEFAULT: id=1, dia_prestamo=7, max_libros_lector=6)
INSERT INTO configuraciones DEFAULT VALUES;

-- 2. Anaqueles
INSERT INTO anaqueles (codigo, descripcion) VALUES
    ('AN-001', 'Novelas y Literatura General'),
    ('AN-002', 'Ciencia y Tecnología');

-- 3. Niveles
INSERT INTO niveles (anaquel_id, no_nivel) VALUES
    (1, 'NIV-01'),
    (1, 'NIV-02'),
    (2, 'NIV-01');

-- 4. Libros
INSERT INTO libros (titulo, isbn_10, isbn_13, subtitulo, autores, categoria, descripcion, anio_publicacion, editorial, no_paginas, edicion) VALUES
    ('Cien años de soledad', '0307474720', '9780307474728', NULL, 'Gabriel García Márquez', 'Novela', 'Historia de la familia Buendía en Macondo.', 1967, 'Vintage Español', 496, '1ra'),
    ('Clean Code', '0132350882', '9780132350884', 'A Handbook of Agile Software Craftsmanship', 'Robert C. Martin', 'Programación', 'Principios y buenas prácticas para escribir código limpio.', 2008, 'Prentice Hall', 464, '1ra');

-- 5. Ejemplares (EJ-001 nace como 'prestado' para ser coherente con el préstamo de abajo)
INSERT INTO ejemplares (codigo_inventario, libro_id, estado_fisico, estado_sistema, nivel_id) VALUES
    ('EJ-001', 1, 'bueno', 'prestado', 1),
    ('EJ-002', 1, 'nuevo', 'disponible', 2),
    ('EJ-003', 2, 'nuevo', 'disponible', 3);

-- 6. Usuarios (claves temporales de prueba; en Express aplicaremos hash real con bcrypt)
INSERT INTO usuarios (nombre_usuario, matricula, nombre, ap_paterno, ap_materno, correo, telefono, rol, estado, clave, cambiar_clave) VALUES
    ('admin_root', NULL, 'Carlos', 'Mendoza', 'Ruiz', 'admin@biblioteca.local', '5511223344', 'administrador', 'activo', 'clave_prueba_admin', FALSE),
    ('enc_ana', 'EMP-001', 'Ana', 'López', 'García', 'ana.lopez@biblioteca.local', '5522334455', 'encargado', 'activo', 'clave_prueba_enc', FALSE),
    ('lec_juan', '2026001', 'Juan', 'Pérez', 'Martínez', 'juan.perez@correo.local', '5533445566', 'lector', 'activo', 'clave_prueba_lec', TRUE);

-- 7. Préstamo activo (Juan recibe un libro atendido por Ana, con límite a 7 días desde hoy)
INSERT INTO prestamos (lector_id, atendido_por_id, fecha_limite) VALUES
    (3, 2, CURRENT_DATE + 7);

-- 8. Detalle del préstamo (fecha_devolucion y recibido_por_id quedan en NULL porque aún no se devuelve)
INSERT INTO detalle_prestamos (prestamo_id, ejemplar_id, observaciones) VALUES
    (1, 1, 'Entregado en buen estado.');

INSERT INTO detalle_prestamos (prestamo_id, ejemplar_id, observaciones) VALUES
    (1, 2, 'Entregado en buen estado.');

-- Muestra el detalle_prestamo separado por cada ejemplar
SELECT
  p.id_prestamo,
  CONCAT_WS(' ', lector.nombre, lector.ap_paterno, lector.ap_materno) AS nombre_lector,
  e.id_ejemplar,
  l.titulo AS libro
FROM detalle_prestamos AS dp
INNER JOIN prestamos AS p
  ON dp.prestamo_id = p.id_prestamo
INNER JOIN usuarios AS lector
  ON p.lector_id = lector.id_usuario
INNER JOIN ejemplares AS e
  ON dp.ejemplar_id = e.id_ejemplar
INNER JOIN libros AS l
  ON e.libro_id = l.id_libro
WHERE dp.fecha_devolucion IS NULL;