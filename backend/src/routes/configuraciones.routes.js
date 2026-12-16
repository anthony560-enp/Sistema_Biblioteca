import { Router } from "express";
import {
    obtenerConfiguracion,
    actualizarConfiguracion,
} from '../controllers/configuraciones.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Rutas protegidas: requieren sesión activa y rol de personal
router.use(verificarToken);
router.get('/', permitirRoles('administrador', 'encargado'),obtenerConfiguracion);
router.put('/', permitirRoles('administrador'), actualizarConfiguracion);

export default router;