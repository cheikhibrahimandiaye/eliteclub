const express = require('express');
const router = express.Router();
const { verifierToken, autoriser } = require('../middlewares/auth');
const {
  getTousMembres, getMembreDetail, assignerFormateur,
  creerFormateur, getDashboard,
  getMembresPourFormateur, getTousFormateurs,
} = require('../controllers/adminController');

router.use(verifierToken);

// Admin
router.get('/admin/dashboard', autoriser('admin'), getDashboard);
router.get('/admin/membres', autoriser('admin'), getTousMembres);
router.get('/admin/membres/:id', autoriser('admin', 'formateur'), getMembreDetail);
router.put('/admin/membres/:id/formateur', autoriser('admin'), assignerFormateur);
router.get('/admin/formateurs', autoriser('admin'), getTousFormateurs);
router.post('/admin/formateurs', autoriser('admin'), creerFormateur);

// Formateur
router.get('/formateur/membres', autoriser('formateur', 'admin'), getMembresPourFormateur);

module.exports = router;
