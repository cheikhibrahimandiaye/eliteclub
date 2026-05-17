const pool = require('../config/db');

// GET /api/membres/profil
const getProfil = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.*, u.email FROM membres m
       JOIN utilisateurs u ON u.id = m.utilisateur_id
       WHERE m.utilisateur_id = ?`,
      [req.utilisateur.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Profil introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/membres/profil
const mettreAJourProfil = async (req, res) => {
  const { nom, prenom, age, classe, departement, telephone, objectifs } = req.body;
  try {
    await pool.query(
      `UPDATE membres SET nom=?, prenom=?, age=?, classe=?, departement=?, telephone=?, objectifs=?
       WHERE utilisateur_id=?`,
      [nom, prenom, age, classe, departement, telephone, objectifs, req.utilisateur.id]
    );
    const [rows] = await pool.query('SELECT * FROM membres WHERE utilisateur_id = ?', [req.utilisateur.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/membres/auto-evaluation
const soumettreAutoEval = async (req, res) => {
  try {
    const [membreRows] = await pool.query(
      'SELECT id, auto_eval_complete FROM membres WHERE utilisateur_id = ?',
      [req.utilisateur.id]
    );
    const membre = membreRows[0];
    if (!membre) return res.status(404).json({ message: 'Membre introuvable.' });
    if (membre.auto_eval_complete) {
      return res.status(409).json({ message: 'Auto-évaluation déjà soumise.' });
    }

    const {
      q1_stress, q1_peur, q1_manque_confiance, q1_a_laise, q1_motivation,
      q2_oublier, q2_etre_juge, q2_begayer, q2_pas_compris,
      q3_aise_public, q4_voix_tremble, q5_difficulte_stress, q6_blocage_principal,
      q7_public_bruyant, q8_perdu_moyens, q9_apres_erreur, q10_parler_groupe,
      q11_preparation, q12_face_questions, q13_peur_jugement, q14_aise_idees,
      q15_aime_debats, q16_leader, q17_aise_diriger,
      q18_pourquoi_club, q19_attentes, q20_objectifs_personnels,
    } = req.body;

    await pool.query(
      `INSERT INTO auto_evaluations (
        membre_id,
        q1_stress, q1_peur, q1_manque_confiance, q1_a_laise, q1_motivation,
        q2_oublier, q2_etre_juge, q2_begayer, q2_pas_compris,
        q3_aise_public, q4_voix_tremble, q5_difficulte_stress, q6_blocage_principal,
        q7_public_bruyant, q8_perdu_moyens, q9_apres_erreur, q10_parler_groupe,
        q11_preparation, q12_face_questions, q13_peur_jugement, q14_aise_idees,
        q15_aime_debats, q16_leader, q17_aise_diriger,
        q18_pourquoi_club, q19_attentes, q20_objectifs_personnels
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        membre.id,
        q1_stress||false, q1_peur||false, q1_manque_confiance||false, q1_a_laise||false, q1_motivation||false,
        q2_oublier||false, q2_etre_juge||false, q2_begayer||false, q2_pas_compris||false,
        q3_aise_public, q4_voix_tremble, q5_difficulte_stress, q6_blocage_principal,
        q7_public_bruyant, q8_perdu_moyens, q9_apres_erreur, q10_parler_groupe,
        q11_preparation, q12_face_questions, q13_peur_jugement, q14_aise_idees,
        q15_aime_debats, q16_leader, q17_aise_diriger,
        q18_pourquoi_club, q19_attentes, q20_objectifs_personnels,
      ]
    );

    await pool.query('UPDATE membres SET auto_eval_complete = TRUE WHERE id = ?', [membre.id]);
    res.status(201).json({ message: 'Auto-évaluation soumise avec succès.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/membres/auto-evaluation
const getAutoEval = async (req, res) => {
  try {
    const [membreRows] = await pool.query('SELECT id FROM membres WHERE utilisateur_id = ?', [req.utilisateur.id]);
    const membre = membreRows[0];
    if (!membre) return res.status(404).json({ message: 'Membre introuvable.' });

    const [rows] = await pool.query('SELECT * FROM auto_evaluations WHERE membre_id = ?', [membre.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Aucune auto-évaluation trouvée.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

module.exports = { getProfil, mettreAJourProfil, soumettreAutoEval, getAutoEval };
