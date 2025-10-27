const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Iniciar sesión
router.post('/login', login);

// Verificar autenticación
router.get('/verify', authMiddleware, (req, res) => {
res.json({ ok: true, user: req.user });
});

// Cerrar sesión
router.post('/logout', (req, res) => {
res.clearCookie('token');
res.json({ ok: true, message: 'Sesión cerrada' });
});

module.exports = router;
