import pool from "../config/db.js";

// GET /api/configuraciones
export const obtenerConfiguracion = async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT id, dia_prestamo, max_libros_lector FROM configuraciones WHERE id = 1'
        );
        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Las configuraciones no existen'});
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        console.error('Error al obtener las configuraciones', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar las configuraciones'})
    }
};

// PUT /api/configuraciones
export const actualizarConfiguracion = async (req, res) => {
    const { dia_prestamo, max_libros_lector } = req.body;

    if (!Number.isInteger(dia_prestamo) || !Number.isInteger(max_libros_lector)) {
        return res.status(400).json({ mensaje: 'Los campos dia_prestamo y max_libros_lector deben ser números enteros' });
    }

    try {
        const resultado = await pool.query(
            'UPDATE configuraciones SET dia_prestamo = $1, max_libros_lector = $2 WHERE id = 1 RETURNING *',
            [dia_prestamo, max_libros_lector]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Configuraciones no encontradas'})
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '22003') {
            return res.status(400).json({ mensaje: 'Uno de los valores supera el límite permitido' });
        }
        if (error.code === '23514') {
            return res.status(400).json({ mensaje: 'Los valores de días de préstamo y el máximo de libros deben ser mayores a 0' });
        }
        console.error('Error al actualizar las configuraciones:', error.message);
        res.status(500).json({ mensaje: 'Error interno al actualizar las configuraciones' });
    }
}