import { Router } from "express";
import {
    obtenerEjemplares,
    obtenerEjemplarPorId,
    crearEjemplar,
    actualizarEjemplar,
    eliminarEjemplar,
} from "../controllers/ejemplares.controller.js";

const router = Router();

router.get('/', obtenerEjemplares);
router.get('/:id', obtenerEjemplarPorId);
router.post('/', crearEjemplar);
router.put('/:id', actualizarEjemplar);
router.delete('/:id', eliminarEjemplar);

export default router;