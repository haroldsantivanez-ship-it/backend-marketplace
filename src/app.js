const express = require('express');
const cors = require('cors');
const productsRouter = require('./routes/products');
const categoriesRouter = require('./routes/categories');
const authRouter = require('./routes/auth');

const app = express();

// Tarea: CORS solo para los dominios del frontend (localhost y Vercel)
const allowedOrigins = [
  'http://localhost:3000',
  ...(process.env.FRONTEND_URL || '').split(',').map((url) => url.trim()).filter(Boolean)
];

app.use(cors({
  origin: (origin, callback) => {
    // Peticiones sin origin (curl, Postman, servidor de Next) se permiten
    // Si el origen no está en la lista, no se envían cabeceras CORS y el navegador bloquea la respuesta
    callback(null, !origin || allowedOrigins.includes(origin));
  }
}));
app.use(express.json());

// Rutas
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/products', productsRouter);

// Ruta raíz
app.get('/', (req, res) => {
  res.json({ message: 'API E-commerce funcionando' });
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

module.exports = app;
