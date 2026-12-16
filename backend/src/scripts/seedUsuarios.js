import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

const usuariosIniciales = [
    {
        nombre_usuario: 'admin_root',
        matricula: null,
        nombre: 'Carlos',
        ap_paterno: 'Mendoza',
        ap_materno: 'Ruiz',
        correo: 'admin@biblioteca.local',
        telefono: '5511223344',
        rol: 'administrador',
        clavePlana: 'Admin1234',
        cambiar_clave: false,
    },
    {
        nombre_usuario: 'enc_ana',
        matricula: 'EMP-001',
        nombre: 'Ana',
        ap_paterno: 'López',
        ap_materno: 'García',
        correo: 'ana.lopez@biblioteca.local',
        telefono: '5522334455',
        rol: 'encargado',
        clavePlana: 'Encargado123',
        cambiar_clave: false,
    },
    {
        nombre_usuario: 'lec_juan',
        matricula: '2026001',
        nombre: 'Juan',
        ap_paterno: 'Pérez',
        ap_materno: 'Martínez',
        correo: 'juan.perez@correo.local',
        telefono: '5533445566',
        rol: 'lector',
        clavePlana: 'Lector123',
        cambiar_clave: true,
    },
];

const ejecutarSeed = async () => {
    try {
        for (const u of usuariosIniciales) {
            const claveHash = await bcrypt.hash(u.clavePlana, 10);

            await pool.query(
                `INSERT INTO usuarios (
                    nombre_usuario, matricula, nombre, ap_paterno, ap_materno,
                    correo, telefono, rol, estado, clave, cambiar_clave
                 )
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'activo', $9, $10)
                 ON CONFLICT (nombre_usuario)
                 DO UPDATE SET
                    clave = EXCLUDED.clave,
                    estado = 'activo',
                    cambiar_clave = EXCLUDED.cambiar_clave`,
                [
                    u.nombre_usuario,
                    u.matricula,
                    u.nombre,
                    u.ap_paterno,
                    u.ap_materno,
                    u.correo,
                    u.telefono,
                    u.rol,
                    claveHash,
                    u.cambiar_clave,
                ]
            );

            console.log(`Usuario listo: ${u.nombre_usuario} (${u.rol}) | clave: ${u.clavePlana}`);
        }
    } catch (error) {
        console.error('Error al ejecutar el seed de usuarios:', error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

ejecutarSeed();