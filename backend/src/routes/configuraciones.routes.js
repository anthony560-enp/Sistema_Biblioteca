import { Router } from "express";
import {
    obtenerConfiguracion,
    actualizarConfiguracion,
} from '../controllers/configuraciones.controller.js';

const router = Router();

router.get('/', obtenerConfiguracion);
router.put('/', actualizarConfiguracion);

export default router;