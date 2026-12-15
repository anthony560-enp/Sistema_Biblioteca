import pool from '../config/db.js';

// GET /api/anaqueles
export const obtenerAnaqueles = async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT id_anaquel, codigo, descripcion FROM anaqueles ORDER BY id_anaquel ASC'
        );
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error('Error al obtener anaqueles:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar los anaqueles' });
    }
};

// POST /api/anaqueles
export const crearAnaquel = async (req, res) => {
    const { codigo, descripcion } = req.body;

    if (!codigo || !codigo.trim() || !descripcion?.trim()) {
        return res.status(400).json({ mensaje: 'El campo codigo es obligatorio' })
    }

    try {
        const resultado = await pool.query(
            'INSERT INTO anaqueles (codigo, descripcion) VALUES ($1, $2) RETURNING *',
            [codigo.trim(), descripcion.trim()]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'Ya existe un anaquel con ese código' });
        }
        console.error('Error al crear el anaquel:', error.message);
        res.status(500).json({ mensaje: 'Error interno al crear el anaquel' });
    }
};

// PUT /api/anaqueles/:id
export const actualizarAnaquel = async (req, res) => {
    const { id } = req.params;
    const { codigo, descripcion } = req.body;

    if (!codigo || !codigo.trim() || !descripcion?.trim()) {
        return res.status(400).json({ mensaje: 'El campo código es obligatorio' });
    }

    try {
        const resultado = await pool.query(
            'UPDATE anaqueles SET codigo = $1, descripcion = $2 WHERE id_anaquel = $3 RETURNING *',
            [codigo.trim(), descripcion.trim(), id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Anaquel no encontrado' });
        }
        
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'Ya existe otro anaquel con ese código' });
        }
        console.error('Error al actualizar el anaquel:', error.message);
        res.status(500).json({ mensaje: 'Error interno al actualizar el anaquel' });
    }
};