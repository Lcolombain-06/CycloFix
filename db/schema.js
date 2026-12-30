require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const pool = require('../src/config/db');

pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'))
  .then(() => console.log('Tables prêtes.'))
  .catch((err) => { console.error(err.message); process.exitCode = 1; })
  .finally(() => pool.end());