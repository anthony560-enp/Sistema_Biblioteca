import express from 'express';
import cors from 'cors';
import pool from './config/db.js';
import anaquelesRoutes from './routes/anaqueles.routes.js';
import nivelesRoutes from './routes/niveles.routes.js';
import librosRoutes from './routes/libros.routes.js';
import ejemplaresRoutes from './routes/ejemplares.routes.js';
import configuracionesRoutes from './routes/configuraciones.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import authRoutes from './routes/auth.routes.js';
import prestamosRoutes from './routes/prestamos.routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Permite que Express entienda cuerpos en formato JSON
app.use(express.json());
app.use('/api/anaqueles', anaquelesRoutes);
app.use('/api/niveles', nivelesRoutes);
app.use('/api/libros', librosRoutes);
app.use('/api/ejemplares', ejemplaresRoutes);
app.use('/api/configuraciones', configuracionesRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/prestamos', prestamosRoutes);

app.get('/api/health', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT NOW()');

        res.status(200).json({
            ok: true,
            mensaje: 'Servidor y base de datos conectados correctamente',
            hora_bd: resultado.rows[0].now,
        });
    } catch (error) {
        console.error('Error al conectar con PostgreSQL:', error.message);

        res.status(500).json({
            ok: false,
            mensaje: 'Error al conectar con la base de datos',
        });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}/api/health`);
});