# Cyclo'Fix — Espace client (étape 1 : comptes)

## À installer
- Node.js (version LTS)
- PostgreSQL (avec pgAdmin)

## Installation
1. Créer une base nommée `cyclofix` (avec pgAdmin ou `createdb cyclofix`).
2. Dans le dossier du projet : `npm install`
3. Copier `.env.example`, nommer la copie `.env`, puis remplir :
   - `DATABASE_URL` : adresse de la base, avec votre mot de passe PostgreSQL
   - `SESSION_SECRET` : une longue suite de caractères au hasard
   - `COUNTER_API_KEY` : la clé secrète de Karim
4. Créer les tables : `npm run db:schema`
5. Créer les comptes d'exemple : `npm run db:seed`
6. Lancer : `npm start`, puis ouvrir http://localhost:3000

## Comptes d'exemple
| Email | Mot de passe |
|---|---|
| camille.dupont@exemple.fr | VeloFix2026 |
| julien.moreau@exemple.fr | Atelier900 |

## Outil de Karim
Ouvrir http://localhost:3000/api-docs, cliquer sur « Authorize », saisir la clé
du comptoir, puis utiliser `POST /api/support/code` avec « Try it out ».

## Organisation
- `src/routes` : les adresses
- `src/controllers` : le traitement des demandes
- `src/services` : les accès à la base
- `src/views` : les pages
- `db` : tables et comptes d'exemple

## Nos choix
- Un code est annulé après 5 saisies fausses.
- Le code est gardé en clair dans la base (15 minutes, usage unique) pour que Karim puisse le lire.