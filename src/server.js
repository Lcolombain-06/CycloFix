require('dotenv').config();

const createApp = require('./app');
const pagesRoutes = require('./routes/pages.routes');
const comptesRoutes = require('./routes/comptes.routes');

// connexion 
const supportRoutes = require('./routes/support.routes');
const { mountSwagger } = require('./config/swagger');
const swaggerMiddleware = mountSwagger();

const app = createApp({
  routes: { pages: pagesRoutes, comptes: comptesRoutes, support: supportRoutes },
  swaggerMiddleware,
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Cyclo'Fix démarré sur http://localhost:${port}`);
});
