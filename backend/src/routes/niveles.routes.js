import { Router } from "express";
import {
    obtenerNiveles,
    crearNivel,
    actualizarNivel,
    eliminarNivel,
} from '../controllers/niveles.controller.js';

const router = Router();

router.get('/', obtenerNiveles);
router.post('/', crearNivel);
router.put('/:id', actualizarNivel);
router.delete('/:id', eliminarNivel);

export default router;