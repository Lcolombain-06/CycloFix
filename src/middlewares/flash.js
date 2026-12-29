function flashMiddleware(req, res, next) {
  res.locals.flash = req.session?.flash || null;
  if (req.session && req.session.flash) {
    delete req.session.flash;
  }

  res.setFlash = (type, message) => {
    req.session.flash = { type, message };
  };

  next();
}

module.exports = flashMiddleware;
