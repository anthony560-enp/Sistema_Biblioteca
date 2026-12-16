import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

const COLUMNAS_USUARIO = `
    id_usuario,
    nombre_usuario,
    matricula,
    nombre,
    ap_paterno,
    ap_materno,
    correo,
    telefono,
    rol,
    estado,
    cambiar_clave
`;

const CONSULTA_BASE_USUARIOS = `SELECT ${COLUMNAS_USUARIO} FROM usuarios`;

// GET /api/usuarios | ?rol=lector | ?estado=activo
export const obtenerUsuarios = async (req, res) => {
    const { rol, estado } = req.query;

    try {
        let query = CONSULTA_BASE_USUARIOS;

        const condiciones = [];
        const valores = [];

        if (rol && rol.trim()) {
            valores.push(rol.trim().toLowerCase());
            condiciones.push(`rol = $${valores.length}`);
        }

        if (estado && estado.trim()) {
            valores.push(estado.trim().toLowerCase());
            condiciones.push(`estado = $${valores.length}`);
        }

        if (condiciones.length > 0) {

            query += ` WHERE ${condiciones.join(' AND ')}`;
        }

        query += ' ORDER BY id_usuario ASC';

        const resultado = await pool.query(query, valores);
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error('Error al obtener los usuarios:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar los usuarios'});
    }
};

// GET /api/usuarios/:id
export const obtenerUsuarioPorId = async (req, res) => {
    const { id } = req.params;

    try {
        const resultado = await pool.query(
            `${CONSULTA_BASE_USUARIOS} WHERE id_usuario = $1`,
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        console.error('Error al obtener el usuario:', error.message);
        res.status(500).json({ mensaje: 'Error interno al obtener el usuario'});
    }
};

// POST /api/usuarios
export const crearUsuario = async (req, res) => {
    const { nombre_usuario, matricula, nombre, ap_paterno, ap_materno, correo, telefono, rol, clave} = req.body;
    
    if (!nombre_usuario?.trim() || !nombre?.trim() || !ap_paterno?.trim() || !correo?.trim() || !rol?.trim() || !clave) {
        return res.status(400).json({ mensaje: 'Los campos nombre_usuario, nombre, ap_paterno, correo, rol y clave son obligatorios' });
    }

    if (typeof clave !== 'string' || clave.length < 8) {
        return res.status(400).json({ mensaje: 'La contraseña debe ser mínimo de 8 caracteres'})
    }

    try {
        const claveHash = await bcrypt.hash(clave, 10);
        const resultado = await pool.query(
            `INSERT INTO usuarios (nombre_usuario, matricula, nombre, ap_paterno, ap_materno, correo, telefono, rol, clave) VALUES
            ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING ${COLUMNAS_USUARIO}`,
            [nombre_usuario.trim(), matricula?.trim() || null, nombre.trim(), ap_paterno.trim(), ap_materno?.trim() || null, correo.trim().toLowerCase(), telefono?.trim() || null, rol.trim().toLowerCase(), claveHash]
        );
        res.status(201).json(resultado.rows[0]);   
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'Usuario, matricula o correo repetido'});
        } else if (error.code === '23514') {
            return res.status(400).json({ mensaje: 'Rol inválido'});
        }
        console.error('Error al crear el usuario:', error.message);
        res.status(500).json({ mensaje: 'Error interno al crear el usuario' });
    }
};

// PUT /api/usuarios/:id
export const actualizarUsuario = async (req, res) => {
    const { id } = req.params;
    const { nombre_usuario, matricula, nombre, ap_paterno, ap_materno, correo, telefono, rol} = req.body;

    if (!nombre_usuario?.trim() || !nombre?.trim() || !ap_paterno?.trim() || !correo?.trim() || !rol?.trim()) {
        return res.status(400).json({ mensaje: 'Los campos nombre_usuario, nombre, ap_paterno, correo y rol son obligatorios' });
    }

    try {
        const resultado = await pool.query(
            `UPDATE usuarios SET nombre_usuario = $1, matricula = $2, nombre = $3, 
            ap_paterno = $4, ap_materno = $5, correo = $6, telefono = $7, rol = $8   
            WHERE id_usuario = $9 RETURNING ${COLUMNAS_USUARIO}`,
            [nombre_usuario.trim(), matricula?.trim() || null, nombre.trim(), ap_paterno.trim(), ap_materno?.trim() || null, correo.trim().toLowerCase(), telefono?.trim() || null, rol.trim().toLowerCase(), id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado'});
        }
        
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'Ya existe otro usuario con los mismos datos' });
        }
        if (error.code === '23514') {
            return res.status(400).json({ mensaje: 'Rol inválido. Debe ser administrador, encargado o lector' });
        }
        console.error('Error al actualizar el usuario:', error.message);
        res.status(500).json({ mensaje: 'Error interno al actualizar el usuario' });
    }
};

// PATCH /api/usuarios/:id/estado
export const actualizarEstadoUsuario = async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    if (!estado?.trim()) {
         return res.status(400).json({ mensaje: 'El campo estado es obligatorio' });
    }

    try {
        const resultado = await pool.query(
            `UPDATE usuarios SET estado = $1 WHERE id_usuario=$2
            RETURNING ${COLUMNAS_USUARIO}`,
            [estado.trim().toLowerCase(), id]
        );
        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado'});
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23514') {
            return res.status(400).json({ mensaje: 'Estado inválido. Debe ser activo o inactivo' })
        }
        console.error('Error al actualizar el estado del usuario:', error.message);
        res.status(500).json({ mensaje: 'Error interno al actualizar el estado del usuario' });
    }
};