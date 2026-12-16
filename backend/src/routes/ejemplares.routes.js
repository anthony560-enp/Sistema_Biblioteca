import { Router } from "express";
import {
    obtenerEjemplares,
    obtenerEjemplarPorId,
    crearEjemplar,
    actualizarEjemplar,
    eliminarEjemplar,
} from '../controllers/ejemplares.controller.js';
import { verificarToken, permitirRoles} from '../middlewares/auth.middleware.js';

const router = Router();

// Consultas abiertas al público (no requieren sesión)
router.get('/', obtenerEjemplares);
router.get('/:id', obtenerEjemplarPorId);

// // Rutas protegidas: requieren sesión activa y rol de personal
router.use(verificarToken);

router.post('/', permitirRoles('administrador', 'encargado'), crearEjemplar);
router.put('/:id', permitirRoles('administrador', 'encargado'), actualizarEjemplar);
router.delete('/:id', permitirRoles('administrador'), eliminarEjemplar);

export default router;