import pool from '../config/db.js';

const CONSULTA_BASE_PRESTAMOS = `
    SELECT
        p.id_prestamo,
        lector.id_usuario AS id_lector,
        NULLIF(CONCAT_WS(' ', lector.nombre, lector.ap_paterno, lector.ap_materno), '') AS nombre_lector,
        p.atendido_por_id AS id_encargado,
        NULLIF(CONCAT_WS(' ', encargado.nombre, encargado.ap_paterno, encargado.ap_materno), '') AS nombre_encargado,
        CAST(COUNT(dp.id_detalle) AS INT) AS total_ejemplares,
        CAST(COUNT(dp.fecha_devolucion) AS INT) AS ejemplares_devueltos,
        p.fecha_prestamo,
        p.fecha_limite,
        p.renovaciones,
        CASE 
        WHEN COUNT(dp.id_detalle) > 0 AND COUNT(dp.id_detalle) = COUNT(dp.fecha_devolucion) THEN 'devuelto'
        WHEN CURRENT_DATE > p.fecha_limite THEN 'vencido'
        WHEN COUNT(dp.fecha_devolucion) > 0 THEN 'parcial'
        ELSE 'activo'
        END AS estado
    FROM prestamos AS p
    INNER JOIN usuarios AS lector ON p.lector_id = lector.id_usuario
    INNER JOIN usuarios AS encargado ON p.atendido_por_id = encargado.id_usuario
    LEFT JOIN detalle_prestamos AS dp ON p.id_prestamo = dp.prestamo_id
    GROUP BY p.id_prestamo, lector.id_usuario, encargado.id_usuario, p.renovaciones`;

const CONSULTA_DETALLE_PRESTAMOS = `
    SELECT
        dp.id_detalle,
        e.id_ejemplar,
        e.codigo_inventario,
        l.id_libro,
        l.titulo AS libro,
        dp.fecha_devolucion,
        dp.recibido_por_id,
        NULLIF(CONCAT_WS(' ', receptor.nombre, receptor.ap_paterno, receptor.ap_materno), '') AS recibido_por,
        dp.observaciones
    FROM detalle_prestamos AS dp
    INNER JOIN ejemplares AS e ON dp.ejemplar_id = e.id_ejemplar
    INNER JOIN libros AS l ON e.libro_id = l.id_libro
    LEFT JOIN usuarios AS receptor ON dp.recibido_por_id = receptor.id_usuario
    WHERE dp.prestamo_id = $1
    ORDER BY dp.id_detalle ASC`;

// GET /api/prestamos/ |?id_lector=1 |?estado=activo |?buscar=termino
export const obtenerPrestamos = async (req, res) => {
    const { id_lector, estado, buscar } = req.query;

    try {
        let query = `SELECT * FROM (${CONSULTA_BASE_PRESTAMOS}) AS resumen`;
        
        const condiciones = [];
        const valores = [];

        if (buscar && buscar.trim()) {
            const termino = `%${buscar.trim()}%`;
            valores.push(termino);
            condiciones.push(` nombre_lector ILIKE $${valores.length}`);
        }
        
        if (id_lector) {
            valores.push(id_lector);
            condiciones.push(` id_lector = $${valores.length}`);
        }
        if (estado && estado.trim()) {
            valores.push(estado.trim().toLowerCase());
            condiciones.push(` estado = $${valores.length}`);
        }
        if (condiciones.length > 0) {
            query += ` WHERE ${condiciones.join(' AND ')}`;
        }

        query += ' ORDER BY id_prestamo DESC';

        const resultado = await pool.query(query, valores);
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error('Error al obtener los préstamos:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar los préstamos' });   
    }
};

// GET /api/prestamos/1
export const obtenerPrestamoPorId = async (req, res) => {
    const { id } = req.params;

    try {
        const resultado = await pool.query(
            `SELECT * FROM (${CONSULTA_BASE_PRESTAMOS}) AS resumen WHERE id_prestamo = $1`, [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Préstamo no encontrado' });
        }

        const prestamo = resultado.rows[0];
        if (req.usuario.rol === 'lector' && prestamo.id_lector !== req.usuario.id_usuario) {
            return res.status(403).json({ mensaje: 'No tienes permiso para ver este préstamo'});
        }

        const resultadoDetalle = await pool.query(CONSULTA_DETALLE_PRESTAMOS, [id]);
        res.status(200).json({ 
            ...prestamo, 
            detalle: resultadoDetalle.rows 
        });
    } catch (error) {
        console.error('Error al obtener el préstamo:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar el préstamo' });
    }
};

// GET /api/prestamos/mis-prestamos/
export const obtenerMisPrestamos = async (req, res) => {
    const { id_usuario } = req.usuario;

    try {
        const resultado = await pool.query(
            `SELECT * FROM (${CONSULTA_BASE_PRESTAMOS}) AS resumen 
             WHERE id_lector = $1
             ORDER BY id_prestamo DESC`, 
             [id_usuario]
        );
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error('Error al obtener los préstamos:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar los préstamos' });
    }
};

// POST /api/prestamos
export const crearPrestamo = async (req, res) => {
    const { lector_id, ejemplares} = req.body;
    const atendido_por_id = req.usuario.id_usuario;
    
    // Valifaciones de entrada (antes de solicitar la conexión a la BD)
    if (!lector_id || !Array.isArray(ejemplares) || ejemplares.length === 0) {
        return res.status(400).json({
            mensaje: 'Debes indicar un lector_id y al menos un ejemplar'
        });
    }

    const idsEjemplares = ejemplares.map((item) => Number(item.ejemplar_id));
    if (idsEjemplares.some((id) => !Number.isInteger(id) || id <= 0)) {
        return res.status(400).json({
            mensaje: 'Todos los ejemplar_id deben ser números enteros válidos'
        });
    }

    if (new Set(idsEjemplares).size !== idsEjemplares.length) {
        return res.status(400).json({
            mensaje: 'No puedes repetir el mismo ejemplar dentro de un préstamo'
        });
    }

    // Pedimos una conexión exclusiva del pool para la transacción
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Obtener la reglas vigentes desde configuraciones
        const resConfig = await client.query(
            'SELECT dia_prestamo, max_libros_lector FROM configuraciones WHERE id = 1'
        );
        if (resConfig.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(500).json({
                mensaje: 'No existe la configuración inicial del sistema'
            });
        }
        const { dia_prestamo, max_libros_lector } = resConfig.rows[0];

        // 2. Validar y bloquear al lector
        const resLector = await client.query(
            'SELECT id_usuario, rol, estado FROM usuarios WHERE id_usuario = $1 FOR UPDATE',
            [lector_id]
        );
        if (resLector.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ mensaje: 'Lector no encontrado' });
        }
        const lector = resLector.rows[0];
        if (lector.rol !== 'lector' || lector.estado !== 'activo') {
            await client.query('ROLLBACK');
            return res.status(400).json({ mensaje: 'El usuario no es un lector activo' });
        }

        // 3. Verificar si un lector tiene libros vencidos y revisar su límite máximo
        const resActivos = await client.query(
            `SELECT
            CAST(COUNT(dp.id_detalle) AS INT) AS libros_activos,
            CAST(COUNT(dp.id_detalle) FILTER (WHERE p.fecha_limite < CURRENT_DATE) AS INT) AS libros_vencidos
            FROM detalle_prestamos AS dp
            INNER JOIN prestamos AS p ON dp.prestamo_id = p.id_prestamo
            WHERE p.lector_id = $1 AND dp.fecha_devolucion IS NULL`,
            [lector_id]
        );
        const { libros_activos, libros_vencidos } = resActivos.rows[0];

        if (libros_vencidos > 0) {
            await client.client('ROLLBACK');
            return res.status(409).json({
                mensaje: `El lector tiene ${libros_vencidos} libro(s) vencido(s) sin devolver. Debe devolverlos antes de solicitar un nuevo préstamo.`
            });
        }

        if (libros_activos + ejemplares.length > max_libros_lector) {
            await client.query('ROLLBACK');
            return res.status(409).json({
                mensaje: `El lector ya tiene ${libros_activos} libros activos. Con esta solicitud superaría el límite de ${max_libros_lector}.`
            });
        }

        // 4. Bloquear y validar disponibilidad de todos los ejemplares
        const resEjemplares = await client.query(
            `SELECT id_ejemplar, codigo_inventario, estado_sistema
            FROM ejemplares
            WHERE id_ejemplar = ANY($1::INT[])
            FOR UPDATE`,
            [idsEjemplares]  
        );
        if (resEjemplares.rowCount !== idsEjemplares.length) {
            await client.query('ROLLBACK');
            return res.status(404).json({ mensaje: 'Uno o más ejemplares no existen' });
        }

        const noDisponibles = resEjemplares.rows.filter(
            (e) => e.estado_sistema !== 'disponible'
        );
        if (noDisponibles.length > 0) {
            await client.query('ROLLBACK');
            const codigos = noDisponibles.map((e) => e.codigo_inventario).join(', ');
            return res.status(409).json({
                mensaje: `Ejemplares no disponibles: ${codigos}`
            });
        }

        // 5. Crear la cabecera del préstamo calculando fecha_limite en PostgreSQL
        const resPrestamo = await client.query(
            `INSERT INTO prestamos (lector_id, atendido_por_id, fecha_limite)
             VALUES ($1, $2, CURRENT_DATE + $3::int)
             RETURNING id_prestamo, lector_id, atendido_por_id, fecha_prestamo, fecha_limite`,
            [lector_id, atendido_por_id, dia_prestamo]
        );
        const nuevoPrestamo = resPrestamo.rows[0];

        // 6. Insertar cada detalle y cambiar el ejemplar a 'prestado'
        for (const ejemplar of ejemplares) {
            const observacion = ejemplar.observaciones?.trim() || null;

            await client.query(
                `INSERT INTO detalle_prestamos (prestamo_id, ejemplar_id, observaciones)
                 VALUES ($1, $2, $3)`,
                [nuevoPrestamo.id_prestamo, Number(ejemplar.ejemplar_id), observacion]
            );

            await client.query(
                `UPDATE ejemplares
                SET estado_sistema = 'prestado'
                WHERE id_ejemplar = $1`,
                [Number(ejemplar.ejemplar_id)]
            );
        }

        // 7. Si todo salió bien: confirmamos la transacción
        await client.query('COMMIT');

        res.status(201).json({
            mensaje: 'Préstamo registrado correctamente',
            prestamo: nuevoPrestamo
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al crear el préstamo:', error.message);
        res.status(500).json({ mensaje: 'Error interno al registrar el préstamo' });
    } finally {
        client.release();
    }
};

const ESTADOS_SISTEMA_DEVOLUCION = ['disponible', 'en mantenimiento', 'perdido', 'dado de baja'];
const ESTADOS_FISICOS_VALIDOS = ['nuevo', 'bueno', 'regular', 'deteriorado'];

// PATCH /api/prestamos/:id/devolver
export const registrarDevolucion = async (req, res) => {
    const idPrestamo = Number(req.params.id);
    const { devoluciones } = req.body;
    const recibido_por_id = req.usuario.id_usuario;

    // 0. Validaciones de entrada (antes de abrir conexión)
    if (!Number.isInteger(idPrestamo) || idPrestamo <= 0) {
        return res.status(400).json({ mensaje: 'El ID del préstamo no es válido' });
    }

    if (!Array.isArray(devoluciones) || devoluciones.length === 0) {
        return res.status(400).json({
            mensaje: 'Debes indicar al menos un ejemplar en el arreglo devoluciones'
        });
    }

    const idsEjemplares = [];
    for (const item of devoluciones) {
        const idEjemplar = Number(item.ejemplar_id);
        if (!Number.isInteger(idEjemplar) || idEjemplar <= 0) {
            return res.status(400).json({
                mensaje: 'Todos los ejemplar_id deben ser números enteros válidos'
            });
        }

        const estadoSistema = item.estado_sistema ?? 'disponible';
        if (!ESTADOS_SISTEMA_DEVOLUCION.includes(estadoSistema)) {
            return res.status(400).json({
                mensaje: `Estado de sistema no válido para devolución: '${estadoSistema}'`
            });
        }

        if (item.estado_fisico !== undefined && item.estado_fisico !== null) {
            if (!ESTADOS_FISICOS_VALIDOS.includes(item.estado_fisico)) {
                return res.status(400).json({
                    mensaje: `Estado físico no válido: '${item.estado_fisico}'`
                });
            }
        }

        idsEjemplares.push(idEjemplar);
    }

    if (new Set(idsEjemplares).size !== idsEjemplares.length) {
        return res.status(400).json({
            mensaje: 'No puedes repetir el mismo ejemplar en una misma devolución'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Verificar y bloquear el préstamo
        const resPrestamo = await client.query(
            'SELECT id_prestamo FROM prestamos WHERE id_prestamo = $1 FOR UPDATE',
            [idPrestamo]
        );
        if (resPrestamo.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ mensaje: 'Préstamo no encontrado' });
        }

        // 2. Bloquear y validar que los ejemplares pertenezcan al préstamo y sigan pendientes
        const resDetalles = await client.query(
            `SELECT dp.id_detalle, dp.ejemplar_id, dp.fecha_devolucion, e.codigo_inventario
             FROM detalle_prestamos AS dp
             INNER JOIN ejemplares AS e ON dp.ejemplar_id = e.id_ejemplar
             WHERE dp.prestamo_id = $1 AND dp.ejemplar_id = ANY($2::int[])
             FOR UPDATE OF dp, e`,
            [idPrestamo, idsEjemplares]
        );

        if (resDetalles.rowCount !== idsEjemplares.length) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                mensaje: 'Uno o más ejemplares no pertenecen a este préstamo'
            });
        }

        const yaDevueltos = resDetalles.rows.filter((d) => d.fecha_devolucion !== null);
        if (yaDevueltos.length > 0) {
            await client.query('ROLLBACK');
            const codigos = yaDevueltos.map((d) => d.codigo_inventario).join(', ');
            return res.status(409).json({
                mensaje: `Ejemplares ya devueltos anteriormente: ${codigos}`
            });
        }

        // 3. Registrar devolución en detalle_prestamos y actualizar estado en ejemplares
        for (const item of devoluciones) {
            const idEjemplar = Number(item.ejemplar_id);
            const estadoSistema = item.estado_sistema ?? 'disponible';
            const estadoFisico = item.estado_fisico ?? null;
            const observacion = item.observaciones?.trim() || null;

            await client.query(
                `UPDATE detalle_prestamos
                 SET fecha_devolucion = NOW(),
                     recibido_por_id = $1,
                     observaciones = COALESCE($2, observaciones)
                 WHERE prestamo_id = $3 AND ejemplar_id = $4`,
                [recibido_por_id, observacion, idPrestamo, idEjemplar]
            );

            await client.query(
                `UPDATE ejemplares
                 SET estado_sistema = $1,
                     estado_fisico = COALESCE($2, estado_fisico)
                 WHERE id_ejemplar = $3`,
                [estadoSistema, estadoFisico, idEjemplar]
            );
        }

        // 4. Obtener el resumen actualizado del préstamo (estado: 'parcial' o 'devuelto')
        const resActualizado = await client.query(
            `SELECT * FROM (${CONSULTA_BASE_PRESTAMOS}) AS resumen WHERE id_prestamo = $1`,
            [idPrestamo]
        );

        await client.query('COMMIT');

        res.status(200).json({
            mensaje: 'Devolución registrada correctamente',
            prestamo: resActualizado.rows[0]
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al registrar la devolución:', error.message);
        res.status(500).json({ mensaje: 'Error interno al registrar la devolución' });
    } finally {
        client.release();
    }
};

// PATCH /api/prestamos/:id/renovar
export const renovarPrestamo = async (req, res) => {
    const idPrestamo = Number(req.params.id);
    const { dias } = req.body || {};
    const esLector = req.usuario.rol === 'lector';

    // 0. Validaciones de entrada (antes de abrir conexión)
    if (!Number.isInteger(idPrestamo) || idPrestamo <= 0) {
        return res.status(400).json({ mensaje: 'El ID del préstamo no es válido' });
    }

    // Solo el personal puede mandar días personalizados; si es lector se ignora
    const diasPersonalizados = !esLector && dias !== undefined ? Number(dias) : null;
    if (
        diasPersonalizados !== null &&
        (!Number.isInteger(diasPersonalizados) || diasPersonalizados <= 0)
    ) {
        return res.status(400).json({
            mensaje: 'El campo dias debe ser un número entero positivo'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Bloquear el préstamo para evitar doble renovación simultánea
        const resPrestamo = await client.query(
            `SELECT id_prestamo, lector_id, fecha_limite, renovaciones
             FROM prestamos
             WHERE id_prestamo = $1
             FOR UPDATE`,
            [idPrestamo]
        );
        if (resPrestamo.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ mensaje: 'Préstamo no encontrado' });
        }
        const prestamo = resPrestamo.rows[0];

        // 2. Candado de privacidad si quien renueva es el lector
        if (esLector && prestamo.lector_id !== req.usuario.id_usuario) {
            await client.query('ROLLBACK');
            return res.status(403).json({
                mensaje: 'No tienes permiso para renovar este préstamo'
            });
        }

        // 3. Verificar que el lector siga activo
        const resLector = await client.query(
            'SELECT estado FROM usuarios WHERE id_usuario = $1',
            [prestamo.lector_id]
        );
        if (resLector.rowCount === 0 || resLector.rows[0].estado !== 'activo') {
            await client.query('ROLLBACK');
            return res.status(400).json({ mensaje: 'El lector no se encuentra activo' });
        }

        // 4. Confirmar que el préstamo siga abierto (al menos un ejemplar sin devolver)
        const resPendientes = await client.query(
            `SELECT CAST(COUNT(id_detalle) AS INT) AS pendientes
             FROM detalle_prestamos
             WHERE prestamo_id = $1 AND fecha_devolucion IS NULL`,
            [idPrestamo]
        );
        if (resPendientes.rows[0].pendientes === 0) {
            await client.query('ROLLBACK');
            return res.status(409).json({
                mensaje: 'No se puede renovar un préstamo que ya fue devuelto por completo'
            });
        }

        // 5. Leer reglas vigentes de configuraciones
        const resConfig = await client.query(
            'SELECT dia_prestamo, max_renovaciones FROM configuraciones WHERE id = 1'
        );
        if (resConfig.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(500).json({
                mensaje: 'No existe la configuración inicial del sistema'
            });
        }
        const { dia_prestamo, max_renovaciones } = resConfig.rows[0];

        // 6. Reglas estrictas exclusivas para autoservicio de lectores (Opciones 1 y 3)
        if (esLector) {
            // 6a. Tope de renovaciones
            if (prestamo.renovaciones >= max_renovaciones) {
                await client.query('ROLLBACK');
                return res.status(409).json({
                    mensaje: `Has alcanzado el límite de ${max_renovaciones} renovación(es) para este préstamo. Acude a mostrador si necesitas una extensión.`
                });
            }

            // 6b. Bloqueo por préstamos vencidos (este o cualquier otro del lector)
            const resVencidos = await client.query(
                `SELECT CAST(COUNT(dp.id_detalle) AS INT) AS libros_vencidos
                 FROM detalle_prestamos AS dp
                 INNER JOIN prestamos AS p ON dp.prestamo_id = p.id_prestamo
                 WHERE p.lector_id = $1
                   AND dp.fecha_devolucion IS NULL
                   AND p.fecha_limite < CURRENT_DATE`,
                [prestamo.lector_id]
            );
            if (resVencidos.rows[0].libros_vencidos > 0) {
                await client.query('ROLLBACK');
                return res.status(409).json({
                    mensaje: 'No puedes renovar mientras tengas libros vencidos sin devolver'
                });
            }

            // 6c. Disponibilidad real en inventario (Opción 3)
            const resSinCopias = await client.query(
                `SELECT DISTINCT l.id_libro, l.titulo
                 FROM detalle_prestamos AS dp
                 INNER JOIN ejemplares AS e ON dp.ejemplar_id = e.id_ejemplar
                 INNER JOIN libros AS l ON e.libro_id = l.id_libro
                 WHERE dp.prestamo_id = $1
                   AND dp.fecha_devolucion IS NULL
                   AND NOT EXISTS (
                       SELECT 1
                       FROM ejemplares AS e_disp
                       WHERE e_disp.libro_id = l.id_libro
                         AND e_disp.estado_sistema = 'disponible'
                   )`,
                [idPrestamo]
            );
            if (resSinCopias.rowCount > 0) {
                await client.query('ROLLBACK');
                const titulos = resSinCopias.rows.map((l) => l.titulo).join(', ');
                return res.status(409).json({
                    mensaje: `No se puede renovar porque no hay otros ejemplares disponibles de: ${titulos}`
                });
            }
        }

        // 7. Extender fecha_limite y sumar al contador de renovaciones
        const diasExtension = diasPersonalizados ?? dia_prestamo;

        await client.query(
            `UPDATE prestamos
             SET fecha_limite = GREATEST(fecha_limite::date, CURRENT_DATE) + $1::int,
                 renovaciones = renovaciones + 1
             WHERE id_prestamo = $2`,
            [diasExtension, idPrestamo]
        );

        // 8. Devolver el resumen actualizado del préstamo
        const resActualizado = await client.query(
            `SELECT * FROM (${CONSULTA_BASE_PRESTAMOS}) AS resumen WHERE id_prestamo = $1`,
            [idPrestamo]
        );

        await client.query('COMMIT');

        res.status(200).json({
            mensaje: 'Préstamo renovado correctamente',
            prestamo: resActualizado.rows[0]
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al renovar el préstamo:', error.message);
        res.status(500).json({ mensaje: 'Error interno al renovar el préstamo' });
    } finally {
        client.release();
    }
};