require('dotenv').config();

const createApp = require('./app');

// Branchés dès que les modules des binômes sont prêts :
let pagesRoutes;
let comptesRoutes;
let supportRoutes;
let swaggerMiddleware = null;

try { pagesRoutes = require('./routes/pages.routes'); } catch (_) {}
try { comptesRoutes = require('./routes/comptes.routes'); } catch (_) {}
try { supportRoutes = require('./routes/support.routes'); } catch (_) {}
try {
  const { mountSwagger } = require('./config/swagger');
  swaggerMiddleware = mountSwagger();
} catch (_) {}

const app = createApp({
  routes: { pages: pagesRoutes, comptes: comptesRoutes, support: supportRoutes },
  swaggerMiddleware,
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Cyclo'Fix démarré sur http://localhost:${port}`);
});

// une fois les deux branches fusionnées, remplace les try/catch par des require directs pour éviter de masquer une vraie erreur d'import
