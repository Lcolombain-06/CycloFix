const swaggerUi = require('swagger-ui-express');

const texte = { type: 'string' };
const formulaire = (champs) => ({
  required: true,
  content: {
    'application/x-www-form-urlencoded': {
      schema: { type: 'object', required: Object.keys(champs), properties: champs },
    },
  },
});

const spec = {
  openapi: '3.0.3',
  info: { title: "Cyclo'Fix — Espace client", version: '1.0.0' },
  components: {
    securitySchemes: {
      cleComptoir: { type: 'apiKey', in: 'header', name: 'X-Counter-Key' },
    },
  },
  paths: {
    '/mot-de-passe-oublie': {
      post: {
        summary: 'Demander un code de réinitialisation',
        requestBody: formulaire({ email: texte }),
        responses: { 302: { description: 'Redirection (même réponse avec ou sans compte)' } },
      },
    },
    '/reinitialiser-mot-de-passe': {
      post: {
        summary: 'Changer le mot de passe avec un code',
        requestBody: formulaire({ email: texte, code: texte, motDePasse: texte, confirmation: texte }),
        responses: {
          302: { description: 'Mot de passe changé, redirection vers /connexion' },
          400: { description: 'Mot de passe invalide ou code refusé' },
        },
      },
    },
    '/api/support/code': {
      post: {
        summary: 'Outil de Karim : lire le code d’un client',
        security: [{ cleComptoir: [] }],
        requestBody: formulaire({ email: texte }),
        responses: {
          200: {
            description: 'Code valable',
            content: { 'application/json': { example: { code: '042137', expireLe: '2026-12-31T10:15:00.000Z' } } },
          },
          401: { description: 'Clé du comptoir absente ou invalide' },
          404: { description: 'Aucun code valable pour cet email' },
        },
      },
    },
  },
};

function mountSwagger() {
  return [...swaggerUi.serve, swaggerUi.setup(spec)];
}

module.exports = { mountSwagger };