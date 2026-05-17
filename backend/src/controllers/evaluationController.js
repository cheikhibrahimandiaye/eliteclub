const pool = require('../config/db');

// POST /api/suggestions/:membre_id
const ajouterSuggestion = async (req, res) => {
  const { contenu } = req.body;
  if (!contenu) return res.status(400).json({ message: 'Le contenu est requis.' });
  try {
    const [formateurRows] = await pool.query('SELECT id FROM formateurs WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const formateur = formateurRows[0];
    if (!formateur) return res.status(404).json({ message: 'Formateur introuvable.' });

    // Vérifier que le membre est assigné à ce formateur (admin bypass)
    if (req.utilisateur.role === 'formateur') {
      const [membreRows] = await pool.query('SELECT formateur_id FROM membres WHERE id = ?', [req.params.membre_id]);
      if (!membreRows[0] || membreRows[0].formateur_id !== formateur.id) {
        return res.status(403).json({ message: 'Ce membre ne vous est pas assigné.' });
      }
    }

    const [result] = await pool.query(
      'INSERT INTO suggestions (membre_id, formateur_id, contenu) VALUES (?, ?, ?)',
      [req.params.membre_id, formateur.id, contenu]
    );
    const [rows] = await pool.query('SELECT * FROM suggestions WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/suggestions/mes-suggestions
const getMesSuggestions = async (req, res) => {
  try {
    const [membreRows] = await pool.query('SELECT id FROM membres WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const membre = membreRows[0];
    if (!membre) return res.status(404).json({ message: 'Membre introuvable.' });

    const [rows] = await pool.query(
      `SELECT s.*, f.nom AS formateur_nom, f.prenom AS formateur_prenom
       FROM suggestions s
       JOIN formateurs f ON f.id = s.formateur_id
       WHERE s.membre_id = ?
       ORDER BY s.cree_le DESC`,
      [membre.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/suggestions/:membre_id
const getSuggestionsMembre = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, f.nom AS formateur_nom, f.prenom AS formateur_prenom
       FROM suggestions s
       JOIN formateurs f ON f.id = s.formateur_id
       WHERE s.membre_id = ?
       ORDER BY s.cree_le DESC`,
      [req.params.membre_id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/evaluations/:membre_id/club
const soumettreEvalClub = async (req, res) => {
  const { note_confiance, note_clarte, note_presence, note_stress, note_leadership, commentaire } = req.body;
  try {
    // Vérifier assignation si formateur
    if (req.utilisateur.role === 'formateur') {
      const [fRows] = await pool.query('SELECT id FROM formateurs WHERE utilisateur_id = ?', [req.utilisateur.id]);
      const formateur = fRows[0];
      if (!formateur) return res.status(404).json({ message: 'Formateur introuvable.' });
      const [membreRows] = await pool.query('SELECT formateur_id FROM membres WHERE id = ?', [req.params.membre_id]);
      if (!membreRows[0] || membreRows[0].formateur_id !== formateur.id) {
        return res.status(403).json({ message: 'Ce membre ne vous est pas assigné.' });
      }
    }

    await pool.query(
      `INSERT INTO evaluations_finales
        (membre_id, note_club_confiance, note_club_clarte, note_club_presence, note_club_stress, note_club_leadership, commentaire_club)
       VALUES (?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
        note_club_confiance=VALUES(note_club_confiance), note_club_clarte=VALUES(note_club_clarte),
        note_club_presence=VALUES(note_club_presence), note_club_stress=VALUES(note_club_stress),
        note_club_leadership=VALUES(note_club_leadership), commentaire_club=VALUES(commentaire_club),
        evalue_le=CURRENT_TIMESTAMP`,
      [req.params.membre_id, note_confiance, note_clarte, note_presence, note_stress, note_leadership, commentaire]
    );
    const [rows] = await pool.query('SELECT * FROM evaluations_finales WHERE membre_id = ?', [req.params.membre_id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/evaluations/ma-note
const soumettreAutoEvalFinale = async (req, res) => {
  const { note_confiance, note_clarte, note_presence, note_stress, note_leadership, commentaire } = req.body;
  try {
    const [membreRows] = await pool.query('SELECT id FROM membres WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const membre = membreRows[0];
    if (!membre) return res.status(404).json({ message: 'Membre introuvable.' });

    await pool.query(
      `INSERT INTO evaluations_finales
        (membre_id, note_membre_confiance, note_membre_clarte, note_membre_presence, note_membre_stress, note_membre_leadership, commentaire_membre)
       VALUES (?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
        note_membre_confiance=VALUES(note_membre_confiance), note_membre_clarte=VALUES(note_membre_clarte),
        note_membre_presence=VALUES(note_membre_presence), note_membre_stress=VALUES(note_membre_stress),
        note_membre_leadership=VALUES(note_membre_leadership), commentaire_membre=VALUES(commentaire_membre),
        evalue_le=CURRENT_TIMESTAMP`,
      [membre.id, note_confiance, note_clarte, note_presence, note_stress, note_leadership, commentaire]
    );
    const [rows] = await pool.query('SELECT * FROM evaluations_finales WHERE membre_id = ?', [membre.id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/evaluations/ma-note  (membre lit sa propre éval)
const getMonEvaluation = async (req, res) => {
  try {
    const [membreRows] = await pool.query('SELECT id FROM membres WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const membre = membreRows[0];
    if (!membre) return res.status(404).json({ message: 'Membre introuvable.' });

    const [rows] = await pool.query('SELECT * FROM evaluations_finales WHERE membre_id = ?', [membre.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Évaluation introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/evaluations/:membre_id
const getEvaluation = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM evaluations_finales WHERE membre_id = ?', [req.params.membre_id]);
    if (!rows[0]) return res.status(404).json({ message: 'Évaluation introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/membres/:id/evolution
const getEvolution = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        s.titre AS seance, s.date_seance,
        fm.ce_que_jai_appris, fm.difficultes, fm.ressenti,
        ff.points_forts, ff.axes_amelioration
       FROM seances s
       LEFT JOIN fiches_membre fm ON fm.seance_id = s.id AND fm.membre_id = ?
       LEFT JOIN fiches_formateur ff ON ff.seance_id = s.id AND ff.membre_id = ?
       ORDER BY s.date_seance ASC`,
      [req.params.id, req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

module.exports = {
  ajouterSuggestion, getMesSuggestions, getSuggestionsMembre,
  soumettreEvalClub, soumettreAutoEvalFinale, getEvaluation, getMonEvaluation, getEvolution,
};
