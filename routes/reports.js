const express = require('express');
const router = express.Router();
const { getReports, createReport, updateReport } = require('../controllers/reportController');
const authMiddleware = require('../middlewares/authMiddleware');
const permitRoles = require('../middlewares/roleMiddleware');

// Todos los roles pueden ver
router.get('/', authMiddleware, getReports);

// Solo técnico o admin pueden crear y actualizar
router.post('/', authMiddleware, permitRoles('admin', 'tecnico'), createReport);
router.put('/:id', authMiddleware, permitRoles('admin', 'tecnico'), updateReport);

module.exports = router;
