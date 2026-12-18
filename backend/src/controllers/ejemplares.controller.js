import pool from "../config/db.js";

// GET /api/ejemplares | ?libro_id=1 | ?estado=disponible | ?libro_id=1&estado=disponible
const CONSULTA_BASE_EJEMPLARES = `
    SELECT 
        e.id_ejemplar,
        e.codigo_inventario,
        e.libro_id,
        l.titulo AS titulo_libro,
        e.estado_fisico,
        e.estado_sistema,
        an.id_anaquel,
        an.codigo as codigo_anaquel,
        e.nivel_id,
        n.no_nivel
    FROM ejemplares e 
    INNER JOIN libros l ON e.libro_id = l.id_libro
    INNER JOIN niveles n ON e.nivel_id = n.id_nivel
    INNER JOIN anaqueles an ON n.anaquel_id = an.id_anaquel
    `;

export const obtenerEjemplares = async (req, res) => {
    const { libro_id, estado } = req.query;

    try {
        let query = CONSULTA_BASE_EJEMPLARES;
        
        const condiciones = [];
        const valores = [];

        if (libro_id) {
            valores.push(libro_id);
            condiciones.push(`e.libro_id = $${valores.length}`);
        }

        if (estado && estado.trim()) {
            valores.push(estado.trim().toLowerCase());
            condiciones.push(`e.estado_sistema = $${valores.length}`);
        }

        if (condiciones.length > 0) {
            query += ` WHERE ${condiciones.join(' AND ')}`;
        }

        query += ' ORDER BY e.id_ejemplar ASC';

        const resultado = await pool.query(query, valores);
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error('Error al obtener los ejemplares:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar los ejemplares' });
    }
};

// GET /api/ejemplares/:id
export const obtenerEjemplarPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const resultado = await pool.query(
            `${CONSULTA_BASE_EJEMPLARES} WHERE e.id_ejemplar = $1`,
            [id]
        );
        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Ejemplar no encontrado'});
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        console.error('Error al obtener el ejemplar:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar el ejemplar' });
    }
};

// POST /api/ejemplares
export const crearEjemplar = async (req, res) => {
    const {codigo_inventario, libro_id, estado_fisico, nivel_id} = req.body

    if (!codigo_inventario?.trim() || !libro_id || !estado_fisico?.trim() || !nivel_id) {
        return res.status(400).json({ mensaje: 'Los campos codigo_inventario, libro_id, estado_fisico y nivel_id son obligatorios'});
    }
    try {
        const resultado = await pool.query(
            `INSERT INTO ejemplares (codigo_inventario, libro_id, estado_fisico, nivel_id) VALUES
            ($1, $2, $3, $4) RETURNING *`,
            [codigo_inventario.trim(), libro_id, estado_fisico?.trim(), nivel_id]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23503') {
            return res.status(404).json({ mensaje: 'Libro o nivel inexistente' })
        }
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'El código ya existe'})
        }
        if (error.code === '23514') {
            return res.status(400).json({ mensaje: 'El campo estado_fisico no son válido'})
        }
        console.error('Error al crear el ejemplar:', error.message);
        res.status(500).json({ mensaje: 'Error interno al crear el ejemplar' })
    }
};

// PUT /api/ejemplares/:id
export const actualizarEjemplar = async (req, res) => {
    const { id } = req.params;
    const { codigo_inventario, libro_id, estado_fisico, nivel_id } = req.body;
    
    if (!codigo_inventario?.trim() || !libro_id || !estado_fisico?.trim() || !nivel_id) {
        return res.status(400).json({ mensaje: 'Los campos codigo_inventario, libro_id, estado_fisico y nivel_id son obligatorios'});
    }

    try {
        const resultado = await pool.query(
            `UPDATE ejemplares SET codigo_inventario = $1, libro_id = $2, estado_fisico = $3, 
            nivel_id = $4 WHERE id_ejemplar = $5 RETURNING *`,
            [codigo_inventario.trim(), libro_id, estado_fisico?.trim(), nivel_id, id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Ejemplar no encontrado' });
        }

        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23503') {
            return res.status(404).json({ mensaje: 'Libro o nivel inexistente' })
        }
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'El código ya existe'})
        }
        if (error.code === '23514') {
            return res.status(400).json({ mensaje: 'El campo estado_fisico no es válido'})
        }
        console.error('Error al actualizar el ejemplar:', error.message);
        res.status(500).json({ mensaje: 'Error interno al actualizar el ejemplar'})
    }
};

// DELETE /api/ejemplares/:id
export const eliminarEjemplar = async (req, res) => {
    const { id } = req.params;

    try {
        const resultado = await pool.query(
            'DELETE FROM ejemplares WHERE id_ejemplar = $1 RETURNING *',
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Ejemplar no encontrado'});
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23503') {
            return res.status(409).json({ mensaje: 'No se puede eliminar: este ejemplar tiene historial de préstamos asociados'})
        }
        console.error('Error al borrar el ejemplar:', error.message);
        res.status(500).json({ mensaje: 'Error interno al borrar el ejemplar'});
    }
}