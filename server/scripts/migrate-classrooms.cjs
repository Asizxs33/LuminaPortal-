const fs = require('node:fs');
const path = require('node:path');
const {Pool} = require('pg');
require('dotenv').config({path: path.resolve(__dirname, '../../.env.local'), quiet: true});

async function main() {
  const pool = new Pool({connectionString: process.env.DATABASE_URL, ssl: {rejectUnauthorized: true}});
  try {
    await pool.query(fs.readFileSync(path.resolve(__dirname, '../migrations/20261201-classrooms.sql'), 'utf8'));
    console.log('Classroom tables created. Existing tests and results retained. Assign tests to groups before enabling the new app.');
  } finally {await pool.end();}
}
main().catch(() => {console.error('Classroom migration failed.'); process.exitCode = 1;});
