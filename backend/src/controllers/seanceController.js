const pool = require('../config/db');

// GET /api/seances
const getSeances = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM seances ORDER BY date_seance DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/seances/:id
const getSeance = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM seances WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Séance introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/seances
const creerSeance = async (req, res) => {
  const { titre, date_seance, description } = req.body;
  if (!titre || !date_seance) {
    return res.status(400).json({ message: 'Titre et date sont requis.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO seances (titre, date_seance, description, cree_par) VALUES (?, ?, ?, ?)',
      [titre, date_seance, description || null, req.utilisateur.id]
    );
    const [rows] = await pool.query('SELECT * FROM seances WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/seances/:id
const modifierSeance = async (req, res) => {
  const { titre, date_seance, description } = req.body;
  try {
    await pool.query(
      'UPDATE seances SET titre=?, date_seance=?, description=? WHERE id=?',
      [titre, date_seance, description, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM seances WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Séance introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/seances/:id/fiche-membre
const soumettreeFicheMembre = async (req, res) => {
  const { ce_que_jai_appris, difficultes, ressenti } = req.body;
  try {
    const [membreRows] = await pool.query('SELECT id FROM membres WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const membre = membreRows[0];
    if (!membre) return res.status(404).json({ message: 'Membre introuvable.' });

    await pool.query(
      `INSERT INTO fiches_membre (seance_id, membre_id, ce_que_jai_appris, difficultes, ressenti)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE ce_que_jai_appris=VALUES(ce_que_jai_appris), difficultes=VALUES(difficultes),
       ressenti=VALUES(ressenti), soumis_le=CURRENT_TIMESTAMP`,
      [req.params.id, membre.id, ce_que_jai_appris, difficultes, ressenti]
    );
    const [rows] = await pool.query(
      'SELECT * FROM fiches_membre WHERE seance_id=? AND membre_id=?',
      [req.params.id, membre.id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/seances/:id/fiche-membre
const getFicheMembre = async (req, res) => {
  try {
    const [membreRows] = await pool.query('SELECT id FROM membres WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const membre = membreRows[0];
    if (!membre) return res.status(404).json({ message: 'Membre introuvable.' });

    const [rows] = await pool.query(
      'SELECT * FROM fiches_membre WHERE seance_id=? AND membre_id=?',
      [req.params.id, membre.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Fiche introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/seances/:id/fiche-formateur/:membre_id
const soumettreeFicheFormateur = async (req, res) => {
  const { observations, points_forts, axes_amelioration } = req.body;
  const { id: seance_id, membre_id } = req.params;
  try {
    const [formateurRows] = await pool.query('SELECT id FROM formateurs WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const formateur = formateurRows[0];
    if (!formateur) return res.status(404).json({ message: 'Formateur introuvable.' });

    // Vérifier que ce membre est assigné à ce formateur (admin peut bypasser)
    if (req.utilisateur.role === 'formateur') {
      const [membreRows] = await pool.query('SELECT formateur_id FROM membres WHERE id = ?', [membre_id]);
      if (!membreRows[0] || membreRows[0].formateur_id !== formateur.id) {
        return res.status(403).json({ message: 'Ce membre ne vous est pas assigné.' });
      }
    }

    await pool.query(
      `INSERT INTO fiches_formateur (seance_id, membre_id, formateur_id, observations, points_forts, axes_amelioration)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE observations=VALUES(observations), points_forts=VALUES(points_forts),
       axes_amelioration=VALUES(axes_amelioration), soumis_le=CURRENT_TIMESTAMP`,
      [seance_id, membre_id, formateur.id, observations, points_forts, axes_amelioration]
    );
    const [rows] = await pool.query(
      'SELECT * FROM fiches_formateur WHERE seance_id=? AND membre_id=?',
      [seance_id, membre_id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/seances/:id/fiches  — formateur voit seulement ses membres, admin voit tous
const getFichesSeance = async (req, res) => {
  try {
    let whereSql = '';
    let whereParams = [req.params.id, req.params.id];

    if (req.utilisateur.role === 'formateur') {
      const [fRows] = await pool.query('SELECT id FROM formateurs WHERE utilisateur_id = ?', [req.utilisateur.id]);
      const formateur = fRows[0];
      if (!formateur) return res.status(404).json({ message: 'Formateur introuvable.' });
      whereSql = 'WHERE m.formateur_id = ?';
      whereParams.push(formateur.id);
    }

    const [rows] = await pool.query(
      `SELECT m.id, m.nom, m.prenom,
        fm.ce_que_jai_appris, fm.difficultes, fm.ressenti,
        ff.observations, ff.points_forts, ff.axes_amelioration
       FROM membres m
       LEFT JOIN fiches_membre fm ON fm.membre_id = m.id AND fm.seance_id = ?
       LEFT JOIN fiches_formateur ff ON ff.membre_id = m.id AND ff.seance_id = ?
       ${whereSql}
       ORDER BY m.nom`,
      whereParams
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

module.exports = {
  getSeances, getSeance, creerSeance, modifierSeance,
  soumettreeFicheMembre, getFicheMembre,
  soumettreeFicheFormateur, getFichesSeance,
};
