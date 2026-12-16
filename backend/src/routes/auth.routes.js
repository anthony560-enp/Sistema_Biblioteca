import { Router } from 'express';
import { login, obtenerPerfil, cambiarClave } from '../controllers/auth.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

const router = Router();

// Pública: cualquiera puede intentar iniciar sesión
router.post('/login', login);

// Protegidas: primero pasa por verificarToken; si falla, el controlador ni se ejecuta
router.get('/perfil', verificarToken, obtenerPerfil);
router.patch('/cambiar-clave', verificarToken, cambiarClave);

export default router;