const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function changerMotDePasse(id, motDePasse) {
  const hash = await bcrypt.hash(motDePasse, 12);
  await pool.query('UPDATE utilisateurs SET mot_de_passe_hash = $1 WHERE id = $2', [hash, id]);
}

async function fermerToutesSessions(id) {
  await pool.query('DELETE FROM sessions WHERE utilisateur_id = $1', [id]);
}

module.exports = { changerMotDePasse, fermerToutesSessions };