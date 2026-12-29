function notFoundHandler(req, res) {
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ erreur: 'Ressource introuvable.' });
  }
  return res.status(404).render('erreur', {
    titre: 'Page introuvable',
    statut: 404,
    message: 'Cette page n’existe pas.',
  });
}

function errorHandler(err, req, res, _next) {
  const statut = err.statut || err.status || 500;
  if (statut >= 500) {
    console.error(err);
  }

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(statut).json({
      erreur: err.code || 'ERREUR_SERVEUR',
      message: statut >= 500 ? 'Erreur interne du serveur.' : err.message,
    });
  }

  return res.status(statut).render('erreur', {
    titre: `Erreur ${statut}`,
    statut,
    message: statut >= 500 ? 'Une erreur est survenue.' : err.message,
  });
}

module.exports = { notFoundHandler, errorHandler };
