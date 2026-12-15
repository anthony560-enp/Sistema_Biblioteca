import { Router } from 'express';
import {
    obtenerAnaqueles,
    crearAnaquel,
    actualizarAnaquel,
} from '../controllers/anaqueles.controller.js';

const router = Router();

router.get('/', obtenerAnaqueles);
router.post('/', crearAnaquel);
router.put('/:id', actualizarAnaquel);

export default router;