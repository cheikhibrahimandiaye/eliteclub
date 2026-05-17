-- Élite Club — Schéma MySQL
-- À exécuter dans phpMyAdmin après avoir créé la base "eliteclub"

CREATE TABLE utilisateurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  mot_de_passe VARCHAR(255) NOT NULL,
  role ENUM('membre', 'formateur', 'admin') NOT NULL DEFAULT 'membre',
  cree_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE membres (
  id INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id INT UNIQUE NOT NULL,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  age INT,
  classe VARCHAR(100),
  departement VARCHAR(100),
  telephone VARCHAR(20),
  objectifs TEXT,
  auto_eval_complete BOOLEAN DEFAULT FALSE,
  formateur_id INT DEFAULT NULL,
  cree_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (formateur_id) REFERENCES formateurs(id) ON DELETE SET NULL
);

CREATE TABLE formateurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id INT UNIQUE NOT NULL,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  cree_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

CREATE TABLE auto_evaluations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  membre_id INT UNIQUE NOT NULL,
  q1_stress BOOLEAN DEFAULT FALSE,
  q1_peur BOOLEAN DEFAULT FALSE,
  q1_manque_confiance BOOLEAN DEFAULT FALSE,
  q1_a_laise BOOLEAN DEFAULT FALSE,
  q1_motivation BOOLEAN DEFAULT FALSE,
  q2_oublier BOOLEAN DEFAULT FALSE,
  q2_etre_juge BOOLEAN DEFAULT FALSE,
  q2_begayer BOOLEAN DEFAULT FALSE,
  q2_pas_compris BOOLEAN DEFAULT FALSE,
  q3_aise_public VARCHAR(10),
  q4_voix_tremble VARCHAR(10),
  q5_difficulte_stress VARCHAR(10),
  q6_blocage_principal VARCHAR(30),
  q7_public_bruyant VARCHAR(20),
  q8_perdu_moyens VARCHAR(5),
  q9_apres_erreur VARCHAR(10),
  q10_parler_groupe VARCHAR(10),
  q11_preparation VARCHAR(15),
  q12_face_questions VARCHAR(15),
  q13_peur_jugement VARCHAR(10),
  q14_aise_idees VARCHAR(10),
  q15_aime_debats VARCHAR(10),
  q16_leader VARCHAR(20),
  q17_aise_diriger VARCHAR(10),
  q18_pourquoi_club TEXT,
  q19_attentes TEXT,
  q20_objectifs_personnels TEXT,
  complete_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (membre_id) REFERENCES membres(id) ON DELETE CASCADE
);

CREATE TABLE seances (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(255) NOT NULL,
  date_seance DATE NOT NULL,
  description TEXT,
  cree_par INT,
  cree_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cree_par) REFERENCES utilisateurs(id)
);

CREATE TABLE fiches_membre (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seance_id INT NOT NULL,
  membre_id INT NOT NULL,
  ce_que_jai_appris TEXT,
  difficultes TEXT,
  ressenti TEXT,
  soumis_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_fiche_membre (seance_id, membre_id),
  FOREIGN KEY (seance_id) REFERENCES seances(id) ON DELETE CASCADE,
  FOREIGN KEY (membre_id) REFERENCES membres(id) ON DELETE CASCADE
);

CREATE TABLE fiches_formateur (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seance_id INT NOT NULL,
  membre_id INT NOT NULL,
  formateur_id INT NOT NULL,
  observations TEXT,
  points_forts TEXT,
  axes_amelioration TEXT,
  soumis_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_fiche_formateur (seance_id, membre_id),
  FOREIGN KEY (seance_id) REFERENCES seances(id) ON DELETE CASCADE,
  FOREIGN KEY (membre_id) REFERENCES membres(id) ON DELETE CASCADE,
  FOREIGN KEY (formateur_id) REFERENCES formateurs(id) ON DELETE CASCADE
);

CREATE TABLE suggestions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  membre_id INT NOT NULL,
  formateur_id INT NOT NULL,
  contenu TEXT NOT NULL,
  cree_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (membre_id) REFERENCES membres(id) ON DELETE CASCADE,
  FOREIGN KEY (formateur_id) REFERENCES formateurs(id) ON DELETE CASCADE
);

CREATE TABLE evaluations_finales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  membre_id INT UNIQUE NOT NULL,
  note_club_confiance DECIMAL(4,1),
  note_club_clarte DECIMAL(4,1),
  note_club_presence DECIMAL(4,1),
  note_club_stress DECIMAL(4,1),
  note_club_leadership DECIMAL(4,1),
  commentaire_club TEXT,
  note_membre_confiance DECIMAL(4,1),
  note_membre_clarte DECIMAL(4,1),
  note_membre_presence DECIMAL(4,1),
  note_membre_stress DECIMAL(4,1),
  note_membre_leadership DECIMAL(4,1),
  commentaire_membre TEXT,
  evalue_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (membre_id) REFERENCES membres(id) ON DELETE CASCADE
);
