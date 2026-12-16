import { Router } from 'express';
import { 
    login, 
    obtenerPerfil,
    actualizarPerfil, 
    cambiarClave, 
    olvideClave,
    restablecerClave,
} from '../controllers/auth.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

const router = Router();

// Rutas públicas: cualquiera puede intentar iniciar sesión y restablecer su clave
router.post('/login', login);
router.post('/olvide-clave', olvideClave);
router.post('/restablecer-clave', restablecerClave);

// Rutas protegidas: requieren sesión activa
router.get('/perfil', verificarToken, obtenerPerfil);
router.patch('/perfil', verificarToken, actualizarPerfil);
router.patch('/cambiar-clave', verificarToken, cambiarClave);

export default router;