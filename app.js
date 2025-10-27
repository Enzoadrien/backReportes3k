const express = require('express');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');
const cors = require('cors');

// Cargar variables de entorno
dotenv.config();

// Conectar a MongoDB antes de arrancar el servidor
connectDB(process.env.MONGO_URI);

// Crear aplicación Express
const app = express();

// Configurar CORS
app.use(cors({
  origin: "http://localhost:3000", // Agrega aquí tu frontend si está en otro dominio
    credentials: true
}));

// Middlewares globales
app.use(express.json());
app.use(cookieParser());

// Servir archivos estáticos desde /public
//app.use(express.static('public'));

// Rutas API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/password', require('./routes/passwordReset'));

// Ruta raíz opcional (redirige al index.html)
/*app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});
*/

// Manejo de rutas no encontradas (404)
app.use((req, res) => {
    res.status(404).json({ message: 'Ruta no encontrada' });
});

// Middleware de manejo global de errores
app.use(errorHandler);

// Arrancar servidor
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Servidor activo en http://localhost:${PORT}`));
