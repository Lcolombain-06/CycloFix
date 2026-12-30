const express = require('express');
const router = express.Router();
const comptesController = require('../controllers/comptes.controller');
const { exigerConnexion } = require('../middlewares/auth');

router.post('/inscription', comptesController.inscrire);
router.post('/connexion', comptesController.connecter);
router.delete('/deconnexion', exigerConnexion, comptesController.deconnecter);
router.delete('/session', exigerConnexion, comptesController.deconnecter);
router.put('/mot-de-passe', exigerConnexion, comptesController.changerMotDePasse);

module.exports = router;