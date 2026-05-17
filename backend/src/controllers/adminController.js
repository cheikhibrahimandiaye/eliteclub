const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/admin/membres
const getTousMembres = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.id, m.nom, m.prenom, m.age, m.classe, m.departement, m.telephone,
              m.auto_eval_complete, m.formateur_id, u.email, u.cree_le,
              f.nom AS formateur_nom, f.prenom AS formateur_prenom
       FROM membres m
       JOIN utilisateurs u ON u.id = m.utilisateur_id
       LEFT JOIN formateurs f ON f.id = m.formateur_id
       ORDER BY m.nom`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/admin/membres/:id
const getMembreDetail = async (req, res) => {
  try {
    const [membreRows] = await pool.query(
      `SELECT m.*, u.email FROM membres m
       JOIN utilisateurs u ON u.id = m.utilisateur_id
       WHERE m.id = ?`,
      [req.params.id]
    );
    if (!membreRows[0]) return res.status(404).json({ message: 'Membre introuvable.' });

    // Si formateur, vérifier qu'il est bien assigné à ce membre
    if (req.utilisateur.role === 'formateur') {
      const [fRows] = await pool.query('SELECT id FROM formateurs WHERE utilisateur_id = ?', [req.utilisateur.id]);
      const formateur = fRows[0];
      if (!formateur || membreRows[0].formateur_id !== formateur.id) {
        return res.status(403).json({ message: 'Accès non autorisé à ce membre.' });
      }
    }

    const [autoEval] = await pool.query('SELECT * FROM auto_evaluations WHERE membre_id = ?', [req.params.id]);
    const [fiches] = await pool.query(
      `SELECT s.id AS seance_id, s.titre, s.date_seance,
              fm.ce_que_jai_appris, fm.difficultes, fm.ressenti,
              ff.points_forts, ff.axes_amelioration, ff.observations
       FROM seances s
       LEFT JOIN fiches_membre fm ON fm.seance_id = s.id AND fm.membre_id = ?
       LEFT JOIN fiches_formateur ff ON ff.seance_id = s.id AND ff.membre_id = ?
       ORDER BY s.date_seance DESC`,
      [req.params.id, req.params.id]
    );
    const [evaluation] = await pool.query('SELECT * FROM evaluations_finales WHERE membre_id = ?', [req.params.id]);
    const [suggestions] = await pool.query(
      `SELECT s.contenu, s.cree_le, f.nom AS formateur_nom, f.prenom AS formateur_prenom
       FROM suggestions s JOIN formateurs f ON f.id = s.formateur_id
       WHERE s.membre_id = ? ORDER BY s.cree_le DESC`,
      [req.params.id]
    );

    res.json({
      profil: membreRows[0],
      auto_evaluation: autoEval[0] || null,
      fiches_seances: fiches,
      evaluation_finale: evaluation[0] || null,
      suggestions,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/admin/membres/:id/formateur
const assignerFormateur = async (req, res) => {
  const { formateur_id } = req.body;
  try {
    await pool.query('UPDATE membres SET formateur_id = ? WHERE id = ?', [formateur_id || null, req.params.id]);
    const [rows] = await pool.query(
      `SELECT m.*, u.email, f.nom AS formateur_nom, f.prenom AS formateur_prenom
       FROM membres m JOIN utilisateurs u ON u.id = m.utilisateur_id
       LEFT JOIN formateurs f ON f.id = m.formateur_id
       WHERE m.id = ?`,
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/admin/formateurs
const creerFormateur = async (req, res) => {
  const { email, mot_de_passe, nom, prenom } = req.body;
  if (!email || !mot_de_passe || !nom || !prenom) {
    return res.status(400).json({ message: 'Tous les champs sont requis.' });
  }
  try {
    const [existant] = await pool.query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
    if (existant.length > 0) return res.status(409).json({ message: 'Email déjà utilisé.' });

    const hash = await bcrypt.hash(mot_de_passe, 12);
    const [result] = await pool.query(
      'INSERT INTO utilisateurs (email, mot_de_passe, role) VALUES (?, ?, ?)',
      [email, hash, 'formateur']
    );
    await pool.query('INSERT INTO formateurs (utilisateur_id, nom, prenom) VALUES (?, ?, ?)', [result.insertId, nom, prenom]);
    res.status(201).json({ message: 'Formateur créé avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [[{ total_membres }]] = await pool.query('SELECT COUNT(*) AS total_membres FROM membres');
    const [[{ auto_evals_completes }]] = await pool.query('SELECT COUNT(*) AS auto_evals_completes FROM membres WHERE auto_eval_complete = TRUE');
    const [[{ total_seances }]] = await pool.query('SELECT COUNT(*) AS total_seances FROM seances');
    const [[{ membres_avec_eval_finale }]] = await pool.query('SELECT COUNT(*) AS membres_avec_eval_finale FROM evaluations_finales');
    const [prochaineSeance] = await pool.query(
      'SELECT * FROM seances WHERE date_seance >= CURDATE() ORDER BY date_seance ASC LIMIT 1'
    );

    res.json({ total_membres, auto_evals_completes, total_seances, membres_avec_eval_finale, prochaine_seance: prochaineSeance[0] || null });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/formateur/membres  — seulement les membres assignés à ce formateur
const getMembresPourFormateur = async (req, res) => {
  try {
    const [fRows] = await pool.query('SELECT id FROM formateurs WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const formateur = fRows[0];
    if (!formateur) return res.status(404).json({ message: 'Formateur introuvable.' });

    const [rows] = await pool.query(
      `SELECT m.id, m.nom, m.prenom, m.classe, m.departement, m.auto_eval_complete,
              COUNT(DISTINCT fm.seance_id) AS fiches_soumises,
              COUNT(DISTINCT ff.seance_id) AS fiches_formateur_soumises
       FROM membres m
       LEFT JOIN fiches_membre fm ON fm.membre_id = m.id
       LEFT JOIN fiches_formateur ff ON ff.membre_id = m.id
       WHERE m.formateur_id = ?
       GROUP BY m.id
       ORDER BY m.nom`,
      [formateur.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/admin/formateurs — avec compte de membres assignés
const getTousFormateurs = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT f.id, f.nom, f.prenom, u.email, u.cree_le,
              COUNT(m.id) AS nb_membres
       FROM formateurs f
       JOIN utilisateurs u ON u.id = f.utilisateur_id
       LEFT JOIN membres m ON m.formateur_id = f.id
       GROUP BY f.id
       ORDER BY f.nom`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

module.exports = {
  getTousMembres, getMembreDetail, assignerFormateur,
  creerFormateur, getDashboard,
  getMembresPourFormateur, getTousFormateurs,
};
