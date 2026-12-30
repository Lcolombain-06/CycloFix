const express = require('express');
const router = express.Router();
const pagesController = require('../controllers/pages.controller');
const { exigerConnexion } = require('../middlewares/auth');

router.get('/', pagesController.afficherAccueil);
router.get('/inscription', pagesController.afficherInscription);
router.get('/connexion', pagesController.afficherConnexion);
router.get('/compte', exigerConnexion, pagesController.afficherCompte);
router.get('/mot-de-passe', exigerConnexion, pagesController.afficherMotDePasse);

module.exports = router;