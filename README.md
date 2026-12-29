# Cyclo'Fix — Espace client (étape 1 : comptes)

Application Express + EJS + PostgreSQL (rendu côté serveur uniquement).

## Prérequis
- Node.js (LTS) et PostgreSQL
- Une base PostgreSQL créée (ex. `createdb cyclofix`)

## Installation
1. Installer les dépendances :
   `npm install`
2. Créer la configuration :
   `cp .env.example .env` puis renseigner `DATABASE_URL`, `SESSION_SECRET` et `COUNTER_API_KEY`.
3. Initialiser les tables :
   `npm run db:schema`
4. (Optionnel) Insérer des comptes d'exemple :
   `npm run db:seed`
5. Lancer le serveur :
   `npm run dev` (ou `npm start`)

Documentation Swagger : `http://localhost:3000/api-docs`
