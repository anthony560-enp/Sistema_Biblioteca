import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const COLUMNAS_PERFIL = `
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

// POST /api/auth/login
export const login = async (req, res) => {
    const { identificador, clave } = req.body;

    if (!identificador?.trim() || !clave) {
        return res.status(400).json({ mensaje: 'Debes ingresar tu usuario o correo y tu contraseña' });
    }

    try {
        // 1. Buscar por nombre_usuario o correo, trayendo temporalmente 'clave' para compararla
        const resultado = await pool.query(
            `SELECT ${COLUMNAS_PERFIL}, clave
             FROM usuarios
             WHERE nombre_usuario = $1 OR correo = LOWER($1)`,
            [identificador.trim()]
        );

        if (resultado.rowCount === 0) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas' });
        }

        const usuario = resultado.rows[0];

        // 2. Comparar la contraseña en texto plano contra el hash guardado en PostgreSQL
        const claveValida = await bcrypt.compare(clave, usuario.clave);

        if (!claveValida) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas' });
        }

        // 3. Verificar que la cuenta esté activa (después de validar la clave para no filtrar información)
        if (usuario.estado !== 'activo') {
            return res.status(403).json({ mensaje: 'Tu cuenta está inactiva. Contacta al administrador' });
        }

        // 4. Firmar el token JWT con los datos mínimos de sesión
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                nombre_usuario: usuario.nombre_usuario,
                rol: usuario.rol,
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
        );

        // 5. Separar y descartar 'clave' antes de enviar el objeto usuario al cliente
        const { clave: _, ...usuarioSinClave } = usuario;

        res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: usuarioSinClave,
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error.message);
        res.status(500).json({ mensaje: 'Error interno al iniciar sesión' });
    }
};

// GET /api/auth/perfil (requiere verificarToken)
export const obtenerPerfil = async (req, res) => {
    // req.usuario viene inyectado por el middleware verificarToken
    const { id_usuario } = req.usuario;

    try {
        const resultado = await pool.query(
            `SELECT ${COLUMNAS_PERFIL} FROM usuarios WHERE id_usuario = $1`,
            [id_usuario]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        console.error('Error al obtener el perfil:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar el perfil' });
    }
};

// PATCH /api/auth/perfil (requiere verificarToken)
export const actualizarPerfil = async (req, res) => {
    const { id_usuario } = req.usuario;
    const { nombre_usuario, correo, telefono } = req.body;

    if (!nombre_usuario?.trim() || !correo?.trim()) {
        return res.status(400).json({ mensaje: 'Los campos nombre_usuario y correo son obligatorios' });
    }

    try {
        const resultado = await pool.query(
            `UPDATE usuarios
             SET nombre_usuario = $1, correo = $2, telefono = $3
             WHERE id_usuario = $4
             RETURNING ${COLUMNAS_PERFIL}`,
            [nombre_usuario.trim(), correo.trim().toLowerCase(), telefono?.trim() || null, id_usuario]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'El nombre de usuario o correo ya está en uso' });
        }
        console.error('Error al actualizar el perfil:', error.message);
        res.status(500).json({ mensaje: 'Error interno al actualizar el perfil' });
    }
};

// PATCH /api/auth/cambiar-clave (requiere verificarToken)
export const cambiarClave = async (req, res) => {
    const { id_usuario } = req.usuario;
    const { clave_actual, clave_nueva } = req.body;

    if (!clave_actual || !clave_nueva) {
        return res.status(400).json({ mensaje: 'Debes proporcionar la contraseña actual y la nueva' });
    }

    if (typeof clave_nueva !== 'string' || clave_nueva.length < 8) {
        return res.status(400).json({ mensaje: 'La nueva contraseña debe tener mínimo 8 caracteres' });
    }

    if (clave_actual === clave_nueva) {
        return res.status(400).json({ mensaje: 'La nueva contraseña debe ser diferente a la actual' });
    }

    try {
        // 1. Obtener solo el hash actual del usuario logueado
        const resultado = await pool.query(
            'SELECT clave FROM usuarios WHERE id_usuario = $1',
            [id_usuario]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        // 2. Confirmar que sabe su contraseña actual
        const claveValida = await bcrypt.compare(clave_actual, resultado.rows[0].clave);

        if (!claveValida) {
            return res.status(401).json({ mensaje: 'La contraseña actual es incorrecta' });
        }

        // 3. Encriptar la nueva contraseña y apagar la bandera cambiar_clave
        const nuevaClaveHash = await bcrypt.hash(clave_nueva, 10);

        await pool.query(
            'UPDATE usuarios SET clave = $1, cambiar_clave = FALSE WHERE id_usuario = $2',
            [nuevaClaveHash, id_usuario]
        );

        res.status(200).json({ mensaje: 'Contraseña actualizada correctamente' });
    } catch (error) {
        console.error('Error al cambiar la contraseña:', error.message);
        res.status(500).json({ mensaje: 'Error interno al cambiar la contraseña' });
    }
};

// POST /api/auth/olvide-clave (pública)
export const olvideClave = async (req, res) => {
    const { correo } = req.body;

    if (!correo?.trim()) {
        return res.status(400).json({ mensaje: 'Debes ingresar tu correo electrónico' });
    }

    const respuestaGenerica = {
        mensaje: 'Si el correo está registrado y activo, recibirás instrucciones para restablecer tu contraseña',
    };

    try {
        const resultado = await pool.query(
            `SELECT id_usuario, correo, estado
             FROM usuarios
             WHERE correo = LOWER($1)`,
            [correo.trim()]
        );

        // No revelar si el correo existe o está inactivo
        if (resultado.rowCount === 0 || resultado.rows[0].estado !== 'activo') {
            return res.status(200).json(respuestaGenerica);
        }

        const { id_usuario, correo: correoUsuario } = resultado.rows[0];

        // 1. Generar token aleatorio de un solo uso y su hash SHA-256 para guardarlo seguro
        const tokenPlano = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(tokenPlano).digest('hex');

        // 2. Guardar hash con expiración de 15 minutos usando la hora del servidor PostgreSQL
        await pool.query(
            `UPDATE usuarios
             SET token_recuperacion = $1,
                 token_expiracion = NOW() + INTERVAL '15 minutes'
             WHERE id_usuario = $2`,
            [tokenHash, id_usuario]
        );

        // Simulación de correo (luego aquí irá Nodemailer / Resend con el enlace del Frontend)
        console.log(`\n[CORREO SIMULADO - RECUPERACIÓN]`);
        console.log(`Para: ${correoUsuario}`);
        console.log(`Token (vence en 15 min): ${tokenPlano}\n`);

        res.status(200).json(respuestaGenerica);
    } catch (error) {
        console.error('Error al solicitar recuperación de contraseña:', error.message);
        res.status(500).json({ mensaje: 'Error interno al procesar la solicitud' });
    }
};

// POST /api/auth/restablecer-clave (pública)
export const restablecerClave = async (req, res) => {
    const { token, clave_nueva } = req.body;

    if (!token?.trim() || !clave_nueva) {
        return res.status(400).json({ mensaje: 'El token y la nueva contraseña son obligatorios' });
    }

    if (typeof clave_nueva !== 'string' || clave_nueva.length < 8) {
        return res.status(400).json({ mensaje: 'La nueva contraseña debe tener mínimo 8 caracteres' });
    }

    try {
        // Hashear el token recibido para buscarlo contra el guardado en BD
        const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');

        const resultado = await pool.query(
            `SELECT id_usuario
             FROM usuarios
             WHERE token_recuperacion = $1
               AND token_expiracion > NOW()
               AND estado = 'activo'`,
            [tokenHash]
        );

        if (resultado.rowCount === 0) {
            return res.status(400).json({ mensaje: 'El enlace o token es inválido o ha expirado' });
        }

        const nuevaClaveHash = await bcrypt.hash(clave_nueva, 10);

        // Guardar nueva contraseña, desactivar cambiar_clave e invalidar el token usado
        await pool.query(
            `UPDATE usuarios
             SET clave = $1,
                 cambiar_clave = FALSE,
                 token_recuperacion = NULL,
                 token_expiracion = NULL
             WHERE id_usuario = $2`,
            [nuevaClaveHash, resultado.rows[0].id_usuario]
        );

        res.status(200).json({ mensaje: 'Contraseña restablecida correctamente. Ya puedes iniciar sesión' });
    } catch (error) {
        console.error('Error al restablecer la contraseña:', error.message);
        res.status(500).json({ mensaje: 'Error interno al restablecer la contraseña' });
    }
};