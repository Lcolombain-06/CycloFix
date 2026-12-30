const { createHash, timingSafeEqual } = require('node:crypto');

const empreinte = (texte) => createHash('sha256').update(texte).digest();

// Vérifie la clé secrète de Karim avant de le laisser continuer
function exigerCleComptoir(req, res, next) {
  const attendue = process.env.COUNTER_API_KEY;
  const recue = req.get('X-Counter-Key');

  if (!attendue || !recue || !timingSafeEqual(empreinte(recue), empreinte(attendue))) {
    return res.status(401).json({ erreur: 'CLE_INVALIDE', message: 'Clé du comptoir absente ou invalide.' });
  }
  next();
}

module.exports = { exigerCleComptoir };