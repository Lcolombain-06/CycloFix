const { randomInt } = require('node:crypto');
const pool = require('../config/db');

const VALIDITE_MINUTES = 15;
const ESSAIS_MAX = 5;

const normaliser = (email) => String(email ?? '').trim().toLowerCase();

// Crée un code et annule les anciens. Renvoie null si l'email n'a pas de compte.
async function creerCode(email) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // FOR UPDATE : deux demandes en même temps ne créent pas deux codes actifs
    const { rows } = await client.query(
      'SELECT id FROM utilisateurs WHERE email = $1 FOR UPDATE',
      [normaliser(email)]
    );
    if (rows.length === 0) {
      await client.query('COMMIT');
      return null;
    }
    const utilisateurId = rows[0].id;
    await client.query(
      `UPDATE codes_reinitialisation SET utilise_le = now()
       WHERE utilisateur_id = $1 AND utilise_le IS NULL`,
      [utilisateurId]
    );
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const insertion = await client.query(
      `INSERT INTO codes_reinitialisation (utilisateur_id, code, expire_le)
       VALUES ($1, $2, now() + make_interval(mins => $3))
       RETURNING expire_le`,
      [utilisateurId, code, VALIDITE_MINUTES]
    );
    await client.query('COMMIT');
    return { code, expireLe: insertion.rows[0].expire_le };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Pour l'outil de Karim
async function lireCodeActif(email) {
  const { rows } = await pool.query(
    `SELECT c.code, c.expire_le AS "expireLe"
     FROM codes_reinitialisation c
     JOIN utilisateurs u ON u.id = c.utilisateur_id
     WHERE u.email = $1 AND c.utilise_le IS NULL
       AND c.expire_le > now() AND c.tentatives < $2`,
    [normaliser(email), ESSAIS_MAX]
  );
  return rows[0] ?? null;
}

// Si le code est bon : le marque utilisé et renvoie l'id du compte. Sinon : null.
async function consommerCode(email, code) {
  const { rows } = await pool.query(
    `UPDATE codes_reinitialisation c
     SET utilise_le = CASE WHEN c.code = $2 THEN now() END,
         tentatives = c.tentatives + CASE WHEN c.code = $2 THEN 0 ELSE 1 END
     FROM utilisateurs u
     WHERE u.id = c.utilisateur_id AND u.email = $1 AND c.utilise_le IS NULL
       AND c.expire_le > now() AND c.tentatives < $3
     RETURNING c.utilisateur_id AS "utilisateurId", c.code = $2 AS ok`,
    [normaliser(email), String(code ?? '').trim(), ESSAIS_MAX]
  );
  return rows[0]?.ok ? rows[0].utilisateurId : null;
}

module.exports = { creerCode, lireCodeActif, consommerCode };