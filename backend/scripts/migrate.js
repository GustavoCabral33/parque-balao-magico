// Aplica as migrations de /database/migrations em ordem, uma única vez cada.
const fs = require('fs');
const path = require('path');
const { pool } = require('../src/db');

const DIR = path.join(__dirname, '..', '..', 'database', 'migrations');

async function migrar() {
  await pool.query(`CREATE TABLE IF NOT EXISTS migracao_aplicada (
    arquivo TEXT PRIMARY KEY, aplicada_em TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  const jaAplicadas = new Set((await pool.query('SELECT arquivo FROM migracao_aplicada')).rows.map((r) => r.arquivo));
  const arquivos = fs.readdirSync(DIR).filter((f) => f.endsWith('.sql')).sort();

  for (const arquivo of arquivos) {
    if (jaAplicadas.has(arquivo)) continue;
    const sql = fs.readFileSync(path.join(DIR, arquivo), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO migracao_aplicada (arquivo) VALUES ($1)', [arquivo]);
      await client.query('COMMIT');
      if (process.env.NODE_ENV !== 'test') console.log(`Migration aplicada: ${arquivo}`);
    } catch (erro) {
      await client.query('ROLLBACK');
      throw erro;
    } finally {
      client.release();
    }
  }
  if (process.env.NODE_ENV !== 'test') console.log('Banco atualizado.');
}

if (require.main === module) {
  migrar().then(() => pool.end()).catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { migrar };
