const { query } = require('../db');

async function obter(chave) {
  const { rows } = await query('SELECT valor FROM configuracao WHERE chave = $1', [chave]);
  return rows[0] ? rows[0].valor : null;
}

async function definir(chave, valor, executor = { query }) {
  await executor.query(
    `INSERT INTO configuracao (chave, valor) VALUES ($1, $2)
     ON CONFLICT (chave) DO UPDATE SET valor = EXCLUDED.valor`,
    [chave, valor]
  );
}

module.exports = { obter, definir };
