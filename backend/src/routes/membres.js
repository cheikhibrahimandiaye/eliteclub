const express = require('express');
const router = express.Router();
const { verifierToken, autoriser } = require('../middlewares/auth');
const { getProfil, mettreAJourProfil, soumettreAutoEval, getAutoEval } = require('../controllers/membreController');

router.use(verifierToken);
router.use(autoriser('membre'));

router.get('/profil', getProfil);
router.put('/profil', mettreAJourProfil);
router.post('/auto-evaluation', soumettreAutoEval);
router.get('/auto-evaluation', getAutoEval);

module.exports = router;
