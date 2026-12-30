const utilisateursService = require('../services/utilisateurs.service');

async function afficherAccueil(req, res, next) {
  try {
    res.render('accueil', { titre: "Cyclo'Fix — Espace client" });
  } catch (err) {
    next(err);
  }
}

async function afficherInscription(req, res) {
  if (req.session.utilisateurId) return res.redirect('/compte');
  res.render('inscription', {
    titre: 'Créer un compte',
    erreur: null,
    valeurs: { prenom: '', nom: '', email: '' },
  });
}

async function afficherConnexion(req, res) {
  if (req.session.utilisateurId) return res.redirect('/compte');
  res.render('connexion', {
    titre: 'Connexion',
    erreur: null,
    valeurs: { email: '' },
  });
}

async function afficherCompte(req, res, next) {
  try {
    const utilisateur = await utilisateursService.parId(req.session.utilisateurId);
    if (!utilisateur) {
      return res.redirect('/connexion');
    }
    res.render('compte', {
      titre: 'Mon compte',
      utilisateur,
    });
  } catch (err) {
    next(err);
  }
}

async function afficherMotDePasse(req, res) {
  res.render('mot-de-passe', {
    titre: 'Changer mon mot de passe',
    erreur: null,
  });
}

module.exports = {
  afficherAccueil,
  afficherInscription,
  afficherConnexion,
  afficherCompte,
  afficherMotDePasse,
};