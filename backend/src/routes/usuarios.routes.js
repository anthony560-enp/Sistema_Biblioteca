import { Router } from "express";
import {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    actualizarUsuario,
    actualizarEstadoUsuario,
} from '../controllers/usuarios.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Solo personal autenticado puede entrar a /api/usuarios
router.use(verificarToken, permitirRoles('administrador', 'encargado'));

router.get('/', obtenerUsuarios);
router.get('/:id', obtenerUsuarioPorId);
router.post('/', crearUsuario);
router.put('/:id', actualizarUsuario);
router.patch('/:id/estado', actualizarEstadoUsuario);

export default router; 
