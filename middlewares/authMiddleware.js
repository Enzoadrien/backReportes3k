const jwt = require("jsonwebtoken");

// 🔓 Lista de rutas públicas que no requieren autenticación
const PUBLIC_ROUTES = [
  "/api/auth/login",
  "/api/auth/logout",
  "/api/password/forgot",
  "/api/password/reset",
  "/api/password/verify"
];

module.exports = function authMiddleware(req, res, next) {
  // ⚙️ Usa req.originalUrl para comparar rutas completas
  console.log("Middleware ejecutado, originalUrl:", req.originalUrl);
  if (PUBLIC_ROUTES.some(route => req.originalUrl.startsWith(route))) {
    console.log("Ruta pública, dejando pasar:", req.originalUrl);
    return next();
  }

  const token = req.cookies.token;

  if (!token) {
    const error = new Error("No autenticado. Token no encontrado.");
    error.statusCode = 401;
    return next(error);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("❌ Token inválido o expirado:", err.message);
    const error = new Error("Token inválido o expirado.");
    error.statusCode = 401;
    return next(error);
  }
};
