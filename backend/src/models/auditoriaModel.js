const { query } = require('../db');

// `executor` pode ser o pool (padrão) ou um client de transação.
async function registrar({ usuarioId, entidade, entidadeId, acao, justificativa }, executor = { query }) {
  await executor.query(
    `INSERT INTO auditoria (usuario_id, entidade, entidade_id, acao, justificativa)
     VALUES ($1, $2, $3, $4, $5)`,
    [usuarioId, entidade, entidadeId, acao, justificativa]
  );
}

module.exports = { registrar };
