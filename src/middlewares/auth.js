const utilisateursService = require('../services/utilisateurs.service');

async function chargerUtilisateur(req, res, next) {
  res.locals.utilisateurCourant = null;
  res.locals.utilisateur = null;
  req.utilisateur = null;

  const utilisateurId = req.session?.utilisateurId;
  if (!utilisateurId) {
    return next();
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
  req.session.retour = req.originalUrl;
  return res.redirect('/connexion');
}

module.exports = { chargerUtilisateur, exigerConnexion };
