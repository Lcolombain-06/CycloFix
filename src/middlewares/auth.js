const utilisateursService = require('../services/utilisateurs.service');
const { TWO_HOURS_MS } = require('../config/session');

async function chargerUtilisateur(req, res, next) {
  res.locals.utilisateurCourant = null;
  res.locals.utilisateur = null;
  req.utilisateur = null;

  const utilisateurId = req.session?.utilisateurId;
  if (!utilisateurId) {
    return next();
  }

    
  if (!req.session.connecteLe || Date.now() - req.session.connecteLe > TWO_HOURS_MS) {
    return req.session.regenerate(next);
  }

  try {
    const utilisateur = await utilisateursService.parId(utilisateurId);
    req.utilisateur = utilisateur;
    res.locals.utilisateurCourant = utilisateur;
    res.locals.utilisateur = utilisateur;
    next();
  } catch (err) {
    next(err);
  }
}

function exigerConnexion(req, res, next) {
  if (req.utilisateur) {
    return next();
  }
    if (req.method === 'GET') req.session.retour = req.originalUrl;
  return res.redirect('/connexion');
}

module.exports = { chargerUtilisateur, exigerConnexion };
