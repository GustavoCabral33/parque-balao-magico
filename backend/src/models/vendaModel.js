const { query } = require('../db');
const config = require('../config');

// O status "ENCERRADA" é derivado: uma venda ATIVA cujo término previsto já passou.
const STATUS_EFETIVO = `CASE WHEN v.status = 'ATIVA' AND v.termino_previsto_em <= NOW()
                             THEN 'ENCERRADA' ELSE v.status END`;

const SELECT_VENDA = `
  SELECT v.id, v.codigo, v.quantidade, v.valor_unitario, v.valor_total,
         v.inicio_em, v.termino_previsto_em, ${STATUS_EFETIVO} AS status,
         m.id AS modalidade_id, m.nome AS modalidade_nome, m.tipo AS modalidade_tipo,
         u.id AS usuario_id, u.nome AS usuario_nome,
         p.forma AS forma_pagamento
    FROM venda v
    JOIN modalidade m ON m.id = v.modalidade_id
    JOIN usuario u ON u.id = v.usuario_id
    JOIN pagamento p ON p.venda_id = v.id`;

function formatar(l) {
  return {
    id: Number(l.id),
    codigo: l.codigo,
    quantidade: l.quantidade,
    valor_unitario: l.valor_unitario,
    valor_total: l.valor_total,
    forma_pagamento: l.forma_pagamento,
    inicio_em: l.inicio_em,
    termino_previsto_em: l.termino_previsto_em,
    status: l.status,
    modalidade: { id: Number(l.modalidade_id), nome: l.modalidade_nome, tipo: l.modalidade_tipo },
    usuario: { id: Number(l.usuario_id), nome: l.usuario_nome },
  };
}

async function inserirVendaComPagamento(client, dados) {
  const { rows } = await client.query(
    `INSERT INTO venda (codigo, usuario_id, modalidade_id, quantidade, valor_unitario,
                        valor_total, inicio_em, termino_previsto_em)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [dados.codigo, dados.usuarioId, dados.modalidadeId, dados.quantidade,
     dados.valorUnitario, dados.valorTotal, dados.inicio, dados.termino]
  );
  const vendaId = rows[0].id;
  await client.query(
    'INSERT INTO pagamento (venda_id, forma, valor) VALUES ($1, $2, $3)',
    [vendaId, dados.forma, dados.valorTotal]
  );
  return vendaId;
}

async function buscarPorId(id, executor = { query }) {
  const { rows } = await executor.query(`${SELECT_VENDA} WHERE v.id = $1`, [id]);
  return rows[0] ? formatar(rows[0]) : null;
}

async function listar(filtros) {
  const params = [config.fusoParque, filtros.inicio, filtros.fim];
  const condicoes = [
    '(v.inicio_em AT TIME ZONE $1)::date >= $2::date',
    '(v.inicio_em AT TIME ZONE $1)::date <= $3::date',
  ];
  if (filtros.modalidade_id) {
    params.push(filtros.modalidade_id);
    condicoes.push(`v.modalidade_id = $${params.length}`);
  }
  if (filtros.forma) {
    params.push(filtros.forma);
    condicoes.push(`p.forma = $${params.length}`);
  }
  if (filtros.status) {
    params.push(filtros.status);
    condicoes.push(`(${STATUS_EFETIVO}) = $${params.length}`);
  }
  const { rows } = await query(
    `${SELECT_VENDA} WHERE ${condicoes.join(' AND ')} ORDER BY v.inicio_em DESC, v.id DESC`,
    params
  );
  return rows.map(formatar);
}

// Bloqueia a linha para evitar cancelamento duplicado em requisições simultâneas.
async function travarParaCancelar(client, id) {
  const { rows } = await client.query('SELECT id, status FROM venda WHERE id = $1 FOR UPDATE', [id]);
  return rows[0] || null;
}

async function marcarCancelada(client, id) {
  await client.query("UPDATE venda SET status = 'CANCELADA' WHERE id = $1", [id]);
  await client.query("UPDATE pagamento SET status = 'CANCELADO' WHERE venda_id = $1", [id]);
}

module.exports = { inserirVendaComPagamento, buscarPorId, listar, travarParaCancelar, marcarCancelada };
