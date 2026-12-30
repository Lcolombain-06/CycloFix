const path = require('node:path');
const express = require('express');
const methodOverride = require('method-override');

const { createSessionMiddleware } = require('./config/session');
const flashMiddleware = require('./middlewares/flash');
const { chargerUtilisateur } = require('./middlewares/auth');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

function createApp({ routes = {}, swaggerMiddleware = null } = {}) {
  const app = express();

  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use(express.static(path.join(__dirname, '..', 'public')))
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(methodOverride('_method'));

  app.use(createSessionMiddleware());
  app.use(flashMiddleware);
  app.use(chargerUtilisateur);

  if (swaggerMiddleware) {
    app.use('/api-docs', ...swaggerMiddleware);
  }

  if (routes.pages) app.use('/', routes.pages);
  if (routes.comptes) app.use('/', routes.comptes);
  if (routes.support) app.use('/', routes.support);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
