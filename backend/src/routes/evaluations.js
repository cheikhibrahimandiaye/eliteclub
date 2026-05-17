const express = require('express');
const router = express.Router();
const { verifierToken, autoriser } = require('../middlewares/auth');
const {
  ajouterSuggestion, getMesSuggestions, getSuggestionsMembre,
  soumettreEvalClub, soumettreAutoEvalFinale, getEvaluation, getMonEvaluation, getEvolution,
} = require('../controllers/evaluationController');

router.use(verifierToken);

// Suggestions — routes fixes AVANT routes paramétrées
router.get('/suggestions/mes-suggestions', autoriser('membre'), getMesSuggestions);
router.post('/suggestions/:membre_id', autoriser('formateur', 'admin'), ajouterSuggestion);
router.get('/suggestions/:membre_id', autoriser('formateur', 'admin'), getSuggestionsMembre);

// Évaluations finales — routes fixes AVANT routes paramétrées
router.post('/evaluations/ma-note', autoriser('membre'), soumettreAutoEvalFinale);
router.get('/evaluations/ma-note', autoriser('membre'), getMonEvaluation);
router.post('/evaluations/:membre_id/club', autoriser('formateur', 'admin'), soumettreEvalClub);
router.get('/evaluations/:membre_id', autoriser('formateur', 'admin'), getEvaluation);

// Évolution d'un membre
router.get('/membres/:id/evolution', autoriser('formateur', 'admin'), getEvolution);

module.exports = router;
