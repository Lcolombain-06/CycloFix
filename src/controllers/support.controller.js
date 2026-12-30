const codes = require('../services/resetCode.service');
const comptes = require('../services/utilisateurs.service');

const MESSAGE_DEMANDE = 'Si un compte existe avec cet email, un code a été créé. Appelez-nous au 03 84 00 00 00.';

function afficherDemande(req, res) {
  res.render('mot-de-passe-oublie', { titre: 'Mot de passe oublié' });
}

async function demanderCode(req, res, next) {
  try {
    await codes.creerCode(req.body.email);
    res.setFlash('info', MESSAGE_DEMANDE); // même message, compte ou pas
    res.redirect('/reinitialiser-mot-de-passe');
  } catch (err) {
    next(err);
  }
}

function afficherSaisie(res, { statut = 200, erreur = null, email = '', code = '' } = {}) {
  res.status(statut).render('reinitialiser-mot-de-passe', {
    titre: 'Nouveau mot de passe', erreur, email, code,
  });
}

async function reinitialiser(req, res, next) {
  const { email = '', code = '', motDePasse = '', confirmation = '' } = req.body;
  const refuser = (erreur) => afficherSaisie(res, { statut: 400, erreur, email, code });

  try {
    // On vérifie le mot de passe AVANT le code, pour ne pas gaspiller le code
    if (motDePasse.length < 10 || !/\d/.test(motDePasse)) {
      return refuser('Le mot de passe doit faire au moins 10 caractères, dont au moins un chiffre.');
    }
    if (motDePasse !== confirmation) {
      return refuser('Les deux mots de passe sont différents.');
    }

    const utilisateurId = await codes.consommerCode(email, code);
    if (!utilisateurId) {
      return refuser('Code refusé. Vérifiez votre saisie ou demandez un nouveau code.');
    }

    await comptes.changerMotDePasse(utilisateurId, motDePasse);
    await comptes.fermerToutesSessions(utilisateurId);

    // Nouvelle session vide (non connectée), juste pour afficher le message
    req.session.regenerate((err) => {
      if (err) return next(err);
      res.setFlash('succes', 'Mot de passe changé, connectez-vous.');
      res.redirect('/connexion');
    });
  } catch (err) {
    next(err);
  }
}

// Outil de Karim
async function lireCode(req, res, next) {
  try {
    const resultat = await codes.lireCodeActif(req.body.email);
    if (!resultat) {
      return res.status(404).json({ erreur: 'AUCUN_CODE', message: 'Aucun code valable pour cet email.' });
    }
    res.json(resultat);
  } catch (err) {
    next(err);
  }
}

module.exports = { afficherDemande, demanderCode, afficherSaisie, reinitialiser, lireCode };