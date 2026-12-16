import { Router } from "express";
import {
    obtenerLibros,
    obtenerLibroPorId,
    crearLibro,
    actualizarLibro,
    eliminarLibro,
} from '../controllers/libros.controller.js';
import { verificarToken, permitirRoles} from '../middlewares/auth.middleware.js';

const router = Router();

// Consultas abiertas al público (no requieren sesión)
router.get('/', obtenerLibros);
router.get('/:id', obtenerLibroPorId);

// Rutas protegidas: requieren sesión activa y rol de personal
router.use(verificarToken);

router.post('/', permitirRoles('administrador', 'encargado'), crearLibro);
router.put('/:id', permitirRoles('administrador', 'encargado'), actualizarLibro);
router.delete('/:id', permitirRoles('administrador'), eliminarLibro);

export default router;