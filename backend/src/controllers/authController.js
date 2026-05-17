const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const genererToken = (utilisateur) => {
  return jwt.sign(
    { id: utilisateur.id, role: utilisateur.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// POST /api/auth/inscription
const inscription = async (req, res) => {
  const { email, mot_de_passe, nom, prenom, age, classe, departement, telephone, objectifs } = req.body;

  if (!email || !mot_de_passe || !nom || !prenom) {
    return res.status(400).json({ message: 'Email, mot de passe, nom et prénom sont requis.' });
  }

  try {
    const [existant] = await pool.query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
    if (existant.length > 0) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
    }

    const hash = await bcrypt.hash(mot_de_passe, 12);
    const [result] = await pool.query(
      'INSERT INTO utilisateurs (email, mot_de_passe, role) VALUES (?, ?, ?)',
      [email, hash, 'membre']
    );
    const utilisateurId = result.insertId;

    await pool.query(
      `INSERT INTO membres (utilisateur_id, nom, prenom, age, classe, departement, telephone, objectifs)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [utilisateurId, nom, prenom, age || null, classe || null, departement || null, telephone || null, objectifs || null]
    );

    const utilisateur = { id: utilisateurId, role: 'membre' };
    const token = genererToken(utilisateur);
    res.status(201).json({ token, utilisateur: { id: utilisateurId, email, role: 'membre', nom, prenom } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/auth/connexion
const connexion = async (req, res) => {
  const { email, mot_de_passe } = req.body;

  if (!email || !mot_de_passe) {
    return res.status(400).json({ message: 'Email et mot de passe requis.' });
  }

  try {
    const [rows] = await pool.query('SELECT * FROM utilisateurs WHERE email = ?', [email]);
    const utilisateur = rows[0];

    if (!utilisateur) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const valide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
    if (!valide) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    let profil = null;
    if (utilisateur.role === 'membre') {
      const [m] = await pool.query('SELECT nom, prenom FROM membres WHERE utilisateur_id = ?', [utilisateur.id]);
      profil = m[0];
    } else if (utilisateur.role === 'formateur') {
      const [f] = await pool.query('SELECT nom, prenom FROM formateurs WHERE utilisateur_id = ?', [utilisateur.id]);
      profil = f[0];
    }

    const token = genererToken(utilisateur);
    res.json({ token, utilisateur: { id: utilisateur.id, email: utilisateur.email, role: utilisateur.role, ...profil } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/auth/moi
const moi = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, email, role FROM utilisateurs WHERE id = ?', [req.utilisateur.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

module.exports = { inscription, connexion, moi };
