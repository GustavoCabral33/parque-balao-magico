const { query } = require('../db');

async function criar(usuarioId, expiraEm) {
  const { rows } = await query(
    'INSERT INTO sessao (usuario_id, expira_em) VALUES ($1, $2) RETURNING id',
    [usuarioId, expiraEm]
  );
  return rows[0].id;
}

async function estaAtiva(sessaoId) {
  if (typeof sessaoId !== 'string') return false;
  const { rows } = await query(
    'SELECT 1 FROM sessao WHERE id = $1 AND revogada = FALSE AND expira_em > NOW()',
    [sessaoId]
  );
  return rows.length === 1;
}

async function revogar(sessaoId) {
  await query('UPDATE sessao SET revogada = TRUE WHERE id = $1', [sessaoId]);
}

module.exports = { criar, estaAtiva, revogar };
