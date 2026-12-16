import { Router } from 'express';
import {
    obtenerAnaqueles,
    crearAnaquel,
    actualizarAnaquel,
} from '../controllers/anaqueles.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Consultas abiertas al público (no requieren sesión)
router.get('/', obtenerAnaqueles);

// Rutas protegidas: requieren sesión activa y rol de personal
router.use(verificarToken);

router.post('/', permitirRoles('administrador', 'encargado'), crearAnaquel);
router.put('/:id', permitirRoles('administrador', 'encargado'), actualizarAnaquel);

export default router;