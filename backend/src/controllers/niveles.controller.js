import pool from '../config/db.js'

// GET /api/niveles
export const obtenerNiveles = async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT n.id_nivel, n.no_nivel, n.anaquel_id, a.codigo AS codigo_anaquel 
            FROM niveles n 
            INNER JOIN anaqueles a ON n.anaquel_id = a.id_anaquel 
            ORDER BY a.codigo ASC, n.no_nivel ASC`
        );
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error('Error al obtener los niveles de los anaqueles:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar los niveles de los anaqueles' });
    }  
};

// POST api/niveles
export const crearNivel = async (req, res) => {
    const { anaquel_id, no_nivel } = req.body;

    if (!anaquel_id || !no_nivel || !no_nivel.trim()) {
        return res.status(400).json({ mensaje: "Los campos anaquel_id y no_nivel son obligatorios"})
    }
    try {
        const resultado = await pool.query(
            'INSERT INTO niveles (anaquel_id, no_nivel) VALUES ($1, $2) RETURNING *',
            [anaquel_id, no_nivel.trim()]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23503') {
            return res.status(404).json({ mensaje: 'El anaquel especificado no existe'});
        }
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'Ya existe ese nivel del anaquel con ese código' });
        }
        console.error('Error al crear el nivel del anaquel:', error.message);
        res.status(500).json({ mensaje: 'Error interno al crear el nivel del anaquel' })
    }
};

// PUT /api/niveles/:id
export const actualizarNivel = async (req, res) => {
    const { id } = req.params;
    const { no_nivel } = req.body;

    if (!no_nivel || !no_nivel.trim()) {
        return res.status(400).json({ mensaje: 'El campo no_nivel es obligatorio' });
    }

    try {
        const resultado = await pool.query(
            'UPDATE niveles SET no_nivel = $1 WHERE id_nivel = $2 RETURNING *',
            [no_nivel.trim(), id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Nivel de anaquel no encontrado'});
        }
        
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'Ya existe ese nivel en este anaquel' });
        }
        console.error('Error al actualizar el nivel del anaquel:', error.message);
        res.status(500).json({ mensaje: 'Error interno al actualizar el nivel del anaquel' });
    }
};

// DELETE /:id
export const eliminarNivel = async (req, res) => {
    const { id } = req.params;

    try {
        const resultado = await pool.query(
            'DELETE FROM niveles WHERE id_nivel = $1 RETURNING *',
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Nivel de anaquel no encontrado'});
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if(error.code === '23503'){
            return res.status(409).json({ mensaje: 'Existen ejemplares guardados en ese nivel del anaquel' });
        }
        console.error('Error al borrar el nivel del anaquel:', error.message);
        res.status(500).json({ mensaje: 'Error interno al borrar el nivel del anaquel' });
    }
};
