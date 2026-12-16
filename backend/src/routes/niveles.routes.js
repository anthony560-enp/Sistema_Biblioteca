import { Router } from "express";
import {
    obtenerNiveles,
    crearNivel,
    actualizarNivel,
    eliminarNivel,
} from '../controllers/niveles.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Consultas abiertas al público (no requieren sesión)
router.get('/', obtenerNiveles);

// Rutas protegidas: requieren sesión activa y rol de personal
router.use(verificarToken);
router.post('/', permitirRoles('administrador', 'encargado'), crearNivel);
router.put('/:id', permitirRoles('administrador', 'encargado'), actualizarNivel);
router.delete('/:id', permitirRoles('administrador'), eliminarNivel);

export default router;