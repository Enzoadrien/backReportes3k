const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/companyController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, ctrl.getCompanies);
router.get('/:id', auth, ctrl.getCompanyById);
router.post('/', auth, ctrl.createCompany);
router.put('/:id', auth, ctrl.updateCompany);
router.delete('/:id', auth, ctrl.deleteCompany);

module.exports = router;
