const jwt = require('jsonwebtoken');

module.exports = function authMiddleware(req, res, next) {
const token = req.cookies.token; // El token se guarda en una cookie HTTP-only

if (!token) {
    const error = new Error('No autenticado. Token no encontrado.' );
    error.statusCode = 401;
    return next(error);
}

try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Guarda los datos del usuario en la request
    next(); // Permite continuar
} catch (err) {
    const error = new Error('Token inválido o expirado.');
    error.statusCode = 401;
    return next(error);
}
};
