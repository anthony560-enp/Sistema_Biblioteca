import { Router } from "express";
import {
    obtenerPrestamos,
    obtenerPrestamoPorId,
    obtenerMisPrestamos,
    crearPrestamo,
    registrarDevolucion,
    renovarPrestamo
} from '../controllers/prestamos.controller.js';
import { verificarToken, permitirRoles } from "../middlewares/auth.middleware.js";

const router = Router();

// Rutas protegidas: requieren sesión activa y rol de personal
router.use(verificarToken);

router.get('/', permitirRoles('administrador', 'encargado'), obtenerPrestamos);
router.get('/mis-prestamos', permitirRoles('lector'), obtenerMisPrestamos);
router.get('/:id', permitirRoles('administrador', 'encargado', 'lector'), obtenerPrestamoPorId);
router.post('/', permitirRoles('administrador', 'encargado'), crearPrestamo);
router.patch('/:id/devolver', permitirRoles('administrador', 'encargado'), registrarDevolucion);
router.patch('/:id/renovar', permitirRoles('administrador', 'encargado', 'lector'), renovarPrestamo);

export default router;