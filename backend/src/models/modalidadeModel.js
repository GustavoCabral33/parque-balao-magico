const { query } = require('../db');

// BIGSERIAL chega do pg como string; a API sempre devolve o id como número.
const formatar = (linha) => (linha ? { ...linha, id: Number(linha.id) } : null);

async function listar({ apenasAtivas }) {
  const { rows } = await query(
    `SELECT id, nome, tipo, duracao_minutos, preco, ativa
       FROM modalidade
      WHERE ($1::boolean = FALSE OR ativa = TRUE)
      ORDER BY (tipo = 'LIVRE'), duracao_minutos, nome`,
    [apenasAtivas]
  );
  return rows.map(formatar);
}

async function buscarPorId(id, executor = { query }) {
  const { rows } = await executor.query(
    'SELECT id, nome, tipo, duracao_minutos, preco, ativa FROM modalidade WHERE id = $1',
    [id]
  );
  return formatar(rows[0]);
}

async function inserir({ nome, tipo, duracao_minutos, preco }, executor = { query }) {
  const { rows } = await executor.query(
    `INSERT INTO modalidade (nome, tipo, duracao_minutos, preco)
     VALUES ($1, $2, $3, $4)
     RETURNING id, nome, tipo, duracao_minutos, preco, ativa`,
    [nome, tipo, duracao_minutos, preco]
  );
  return formatar(rows[0]);
}

// Atualiza apenas as colunas permitidas (lista fixa, nunca nomes vindos do cliente).
async function atualizar(id, campos, executor = { query }) {
  const permitidas = ['nome', 'preco', 'duracao_minutos', 'ativa'];
  const colunas = Object.keys(campos).filter((c) => permitidas.includes(c));
  const sets = colunas.map((c, i) => `${c} = $${i + 2}`).join(', ');
  const { rows } = await executor.query(
    `UPDATE modalidade SET ${sets} WHERE id = $1
     RETURNING id, nome, tipo, duracao_minutos, preco, ativa`,
    [id, ...colunas.map((c) => campos[c])]
  );
  return formatar(rows[0]);
}

module.exports = { listar, buscarPorId, inserir, atualizar };
