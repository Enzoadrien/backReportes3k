// routes/users.js
const express = require('express');
const router = express.Router();
const {
    getUsers,
    createUser,
    updateUser,
    deleteUser
} = require('../controllers/userController');

const authMiddleware = require('../middlewares/authMiddleware');
const permitRoles = require('../middlewares/roleMiddleware');

// ✅ Aplica autenticación a todas las rutas
router.use(authMiddleware);

// ✅ Solo admin puede ver y modificar usuarios
router.get('/', permitRoles('admin'), getUsers);
router.post('/', permitRoles('admin'), createUser);
router.put('/:id', permitRoles('admin'), updateUser);
router.delete('/:id', permitRoles('admin'), deleteUser);

module.exports = router;
