const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const pool = require('./db');

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

function createSessionMiddleware() {
  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET est requis dans .env');
  }

  return session({
    name: 'cyclofix.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new pgSession({
      pool,
      tableName: 'sessions',
      createTableIfMissing: false, // déjà géré par db/schema.sql
    }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: TWO_HOURS_MS,
    },
  });
}

module.exports = { createSessionMiddleware, TWO_HOURS_MS };
