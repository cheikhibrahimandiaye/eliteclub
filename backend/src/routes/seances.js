const express = require('express');
const router = express.Router();
const { verifierToken, autoriser } = require('../middlewares/auth');
const {
  getSeances, getSeance, creerSeance, modifierSeance,
  soumettreeFicheMembre, getFicheMembre,
  soumettreeFicheFormateur, getFichesSeance,
} = require('../controllers/seanceController');

router.use(verifierToken);

// Accessible à tous les rôles connectés
router.get('/', getSeances);
router.get('/:id', getSeance);

// Admin uniquement
router.post('/', autoriser('admin'), creerSeance);
router.put('/:id', autoriser('admin'), modifierSeance);

// Membre
router.post('/:id/fiche-membre', autoriser('membre'), soumettreeFicheMembre);
router.get('/:id/fiche-membre', autoriser('membre'), getFicheMembre);

// Formateur et Admin
router.post('/:id/fiche-formateur/:membre_id', autoriser('formateur', 'admin'), soumettreeFicheFormateur);
router.get('/:id/fiches', autoriser('formateur', 'admin'), getFichesSeance);

module.exports = router;
