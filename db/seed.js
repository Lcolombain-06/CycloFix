require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

const COUT = 12;

async function seed() {
  const comptes = [
    {
      email: 'camille.dupont@exemple.fr',
      prenom: 'Camille',
      nom: 'Dupont',
      motDePasse: 'VeloFix2026',
    },
    {
      email: 'julien.moreau@exemple.fr',
      prenom: 'Julien',
      nom: 'Moreau',
      motDePasse: 'Atelier900',
    },
  ];

  for (const c of comptes) {
    const hash = await bcrypt.hash(c.motDePasse, COUT);
    await pool.query(
      `INSERT INTO utilisateurs (email, prenom, nom, mot_de_passe_hash)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [c.email.trim().toLowerCase(), c.prenom, c.nom, hash]
    );
  }

  console.log('Seed terminé (comptes d’exemple prêts).');
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

// Pense à documenter les deux comptes de db/seed.js dans README.md (exigence Q23 du questionnaire)
