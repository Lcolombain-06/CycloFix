function ouvrirSession(req, utilisateurId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.utilisateurId = utilisateurId;
      req.session.connecteLe = Date.now();
      req.session.save((saveErr) => {
        if (saveErr) return reject(saveErr);
        resolve();
      });
    });
  });
}

function fermerSession(req, res, cookieName = 'cyclofix.sid') {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => {
      if (err) return reject(err);
      res.clearCookie(cookieName, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
      });
      resolve();
    });
  });
}

module.exports = { ouvrirSession, fermerSession };
