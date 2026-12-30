const utilisateursService = require('../services/utilisateurs.service');
const { ouvrirSession, fermerSession } = require('../utils/session');

async function inscrire(req, res, next) {
  const { prenom, nom, email, motDePasse, confirmationMotDePasse } = req.body;
  const valeurs = {
    prenom: String(prenom || '').trim(),
    nom: String(nom || '').trim(),
    email: String(email || '').trim(),
  };

  if (motDePasse !== confirmationMotDePasse) {
    return res.status(400).render('inscription', {
      titre: 'Créer un compte',
      erreur: 'Les deux mots de passe ne correspondent pas.',
      valeurs,
    });
  }

  try {
    const utilisateur = await utilisateursService.creer({
      email: valeurs.email,
      prenom: valeurs.prenom,
      nom: valeurs.nom,
      motDePasse,
    });

    await ouvrirSession(req, utilisateur.id);
    req.session.flash = { type: 'succes', message: 'Compte créé, bienvenue !' };
    res.redirect('/compte');
  } catch (err) {
    if (err.statut && err.statut < 500) {
      return res.status(err.statut).render('inscription', {
        titre: 'Créer un compte',
        erreur: err.message,
        valeurs,
      });
    }
    next(err);
  }
}

async function connecter(req, res, next) {
  const { email, motDePasse } = req.body;
  const valeurs = { email: String(email || '').trim() };

  try {
    const utilisateur = await utilisateursService.verifierIdentifiants(valeurs.email, motDePasse);
    if (!utilisateur) {
      return res.status(401).render('connexion', {
        titre: 'Connexion',
        erreur: 'Email ou mot de passe incorrect.',
        valeurs,
      });
    }

    const retourSession = req.session.retour;
    const retour =
      typeof retourSession === 'string' &&
      retourSession.startsWith('/') &&
      !retourSession.startsWith('//')
        ? retourSession
        : '/compte';
    delete req.session.retour;
    await ouvrirSession(req, utilisateur.id);
    res.redirect(retour);
  } catch (err) {
    next(err);
  }
}

async function deconnecter(req, res, next) {
  try {
    await fermerSession(req, res);
    res.cookie('cyclofix.flash', 'Vous êtes déconnecté.', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 1000,
      path: '/',
    });
    res.redirect('/connexion');
  } catch (err) {
    next(err);
  }
}

async function changerMotDePasse(req, res, next) {
  const { ancienMotDePasse, nouveauMotDePasse, confirmationMotDePasse } = req.body;

  if (nouveauMotDePasse !== confirmationMotDePasse) {
    return res.status(400).render('mot-de-passe', {
      titre: 'Changer mon mot de passe',
      erreur: 'Les deux nouveaux mots de passe ne correspondent pas.',
    });
  }

  try {
    await utilisateursService.changerMotDePasse(
      req.session.utilisateurId,
      ancienMotDePasse,
      nouveauMotDePasse
    );
    await utilisateursService.fermerAutresSessions(req.session.utilisateurId, req.sessionID);

    req.session.flash = {
      type: 'succes',
      message: 'Mot de passe modifié. Vos autres sessions ont été fermées.',
    };
    res.redirect('/compte');
  } catch (err) {
    if (err.statut && err.statut < 500) {
      return res.status(err.statut).render('mot-de-passe', {
        titre: 'Changer mon mot de passe',
        erreur: err.message,
      });
    }
    next(err);
  }
}

module.exports = {
  inscrire,
  connecter,
  deconnecter,
  changerMotDePasse,
};