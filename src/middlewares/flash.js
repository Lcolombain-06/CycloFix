function flashMiddleware(req, res, next) {
  const cookieFlash = lireCookie(req, 'cyclofix.flash');
  res.locals.flash = req.session?.flash || (cookieFlash ? { type: 'succes', message: cookieFlash } : null);
  if (req.session && req.session.flash) {
    delete req.session.flash;
  }
  if (cookieFlash) {
    res.clearCookie('cyclofix.flash', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });
  }

  res.setFlash = (type, message) => {
    req.session.flash = { type, message };
  };

  next();
}

function lireCookie(req, nom) {
  const cookie = (req.headers.cookie || '')
    .split(';')
    .map((partie) => partie.trim())
    .find((partie) => partie.startsWith(`${nom}=`));

  if (!cookie) return null;

  try {
    return decodeURIComponent(cookie.slice(nom.length + 1));
  } catch (_) {
    return null;
  }
}

module.exports = flashMiddleware;
