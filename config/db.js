const mongoose = require('mongoose');

module.exports = async function connectDB(uri) {
    try {
        await mongoose.connect(uri, {
        // opciones recomendadas por Mongoose para rendimiento
        autoIndex: false,         // evita indexación en cada arranque en prod
        maxPoolSize: 10,          // límite de conexiones en pool (ajusta según carga)
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        family: 4
        });
        console.log('MongoDB conectado');
    } catch (err) {
        console.error('Error conectando a MongoDB:', err);
        process.exit(1);
    }
};