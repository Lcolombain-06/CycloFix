const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function changerMotDePasse(id, motDePasse) {
  const hash = await bcrypt.hash(motDePasse, 12);
  await pool.query('UPDATE utilisateurs SET mot_de_passe_hash = $1 WHERE id = $2', [hash, id]);
}

async function fermerToutesSessions(id) {
  await pool.query('DELETE FROM sessions WHERE utilisateur_id = $1', [id]);
}

module.exports = { changerMotDePasse, fermerToutesSessions };const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const COUT = 12;
const HASH_FACTICE = bcrypt.hashSync('cyclo-fix-hash-factice-0', COUT);

function creerErreur(statut, code, message) {
  const err = new Error(message);
  err.statut = statut;
  err.code = code;
  return err;
}

function normaliserEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function validerMotDePasse(motDePasse) {
  if (typeof motDePasse !== 'string') return false;
  return motDePasse.length >= 10 && /\d/.test(motDePasse);
}

async function parId(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return null;

  const { rows } = await pool.query(
    `SELECT id, email, prenom, nom, cree_le
     FROM utilisateurs
     WHERE id = $1`,
    [numId]
  );
  return rows[0] || null;
}

async function creer({ email, prenom, nom, motDePasse }) {
  const emailNorm = normaliserEmail(email);
  const prenomClean = String(prenom || '').trim();
  const nomClean = String(nom || '').trim();

  if (!emailNorm || !prenomClean || !nomClean) {
    throw creerErreur(400, 'CHAMPS_MANQUANTS', 'Prénom, nom et email sont obligatoires.');
  }
  if (!validerMotDePasse(motDePasse)) {
    throw creerErreur(
      400,
      'MDP_INVALIDE',
      'Le mot de passe doit contenir au moins 10 caractères et au moins 1 chiffre.'
    );
  }

  const existant = await pool.query(
    'SELECT id FROM utilisateurs WHERE email = $1',
    [emailNorm]
  );
  if (existant.rowCount > 0) {
    throw creerErreur(409, 'EMAIL_DEJA_UTILISE', 'Un compte existe déjà avec cet email.');
  }

  const hash = await bcrypt.hash(motDePasse, COUT);
  let rows;
  try {
    ({ rows } = await pool.query(
      `INSERT INTO utilisateurs (email, prenom, nom, mot_de_passe_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [emailNorm, prenomClean, nomClean, hash]
    ));
  } catch (err) {
    if (err.code === '23505') {
      throw creerErreur(409, 'EMAIL_DEJA_UTILISE', 'Un compte existe déjà avec cet email.');
    }
    throw err;
  }

  return parId(rows[0].id);
}

async function verifierIdentifiants(email, motDePasse) {
  const emailNorm = normaliserEmail(email);
  const { rows } = await pool.query(
    'SELECT id, mot_de_passe_hash FROM utilisateurs WHERE email = $1',
    [emailNorm]
  );

  const compte = rows[0];
  if (!compte) {
    await bcrypt.compare(String(motDePasse || ''), HASH_FACTICE);
    return null;
  }

  const ok = await bcrypt.compare(String(motDePasse || ''), compte.mot_de_passe_hash);
  if (!ok) return null;

  return parId(compte.id);
}

async function changerMotDePasse(id, ancienMotDePasse, nouveauMotDePasse) {
  if (!validerMotDePasse(nouveauMotDePasse)) {
    throw creerErreur(
      400,
      'MDP_INVALIDE',
      'Le nouveau mot de passe doit contenir au moins 10 caractères et au moins 1 chiffre.'
    );
  }

  const { rows } = await pool.query(
    'SELECT mot_de_passe_hash FROM utilisateurs WHERE id = $1',
    [id]
  );
  const compte = rows[0];
  if (!compte) {
    throw creerErreur(404, 'COMPTE_INTROUVABLE', 'Compte introuvable.');
  }

  const ok = await bcrypt.compare(String(ancienMotDePasse || ''), compte.mot_de_passe_hash);
  if (!ok) {
    throw creerErreur(400, 'MDP_ACTUEL_INCORRECT', 'Le mot de passe actuel est incorrect.');
  }

  const nouveauHash = await bcrypt.hash(nouveauMotDePasse, COUT);
  await pool.query(
    'UPDATE utilisateurs SET mot_de_passe_hash = $1 WHERE id = $2',
    [nouveauHash, id]
  );
}

async function fermerAutresSessions(utilisateurId, sidCourant) {
  const res = await pool.query(
    'DELETE FROM sessions WHERE utilisateur_id = $1 AND sid <> $2',
    [utilisateurId, sidCourant]
  );
  return res.rowCount;
}

async function mettreAJourMotDePasseParReset(utilisateurId, nouveauMotDePasse) {
  if (!validerMotDePasse(nouveauMotDePasse)) {
    throw creerErreur(
      400,
      'MDP_INVALIDE',
      'Le nouveau mot de passe doit contenir au moins 10 caractères et au moins 1 chiffre.'
    );
  }
  const hash = await bcrypt.hash(nouveauMotDePasse, COUT);
  await pool.query(
    'UPDATE utilisateurs SET mot_de_passe_hash = $1 WHERE id = $2',
    [hash, utilisateurId]
  );
  await pool.query('DELETE FROM sessions WHERE utilisateur_id = $1', [utilisateurId]);
}

module.exports = {
  normaliserEmail,
  validerMotDePasse,
  parId,
  creer,
  verifierIdentifiants,
  changerMotDePasse,
  fermerAutresSessions,
  mettreAJourMotDePasseParReset,
};