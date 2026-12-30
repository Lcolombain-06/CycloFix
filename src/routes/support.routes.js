const express = require('express');
const support = require('../controllers/support.controller');
const { exigerCleComptoir } = require('../middlewares/counterKey');

const router = express.Router();

router.get('/mot-de-passe-oublie', support.afficherDemande);
router.post('/mot-de-passe-oublie', support.demanderCode);
router.get('/reinitialiser-mot-de-passe', (req, res) => support.afficherSaisie(res));
router.post('/reinitialiser-mot-de-passe', support.reinitialiser);
router.post('/api/support/code', exigerCleComptoir, support.lireCode);

module.exports = router;