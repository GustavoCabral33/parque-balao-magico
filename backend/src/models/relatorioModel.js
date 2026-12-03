const { query } = require('../db');
const config = require('../config');

const FILTRO_PERIODO = `(v.inicio_em AT TIME ZONE $1)::date >= $2::date
                    AND (v.inicio_em AT TIME ZONE $1)::date <= $3::date`;

// Vendas canceladas ficam fora dos totais recebidos (HU05).
async function totais({ inicio, fim }) {
  const params = [config.fusoParque, inicio, fim];
  const geral = await query(
    `SELECT COUNT(*)::int AS quantidade_vendas,
            COALESCE(SUM(v.quantidade), 0)::int AS quantidade_pulseiras,
            COALESCE(SUM(v.valor_total), 0)::numeric(12,2) AS valor_total
       FROM venda v
      WHERE v.status <> 'CANCELADA' AND ${FILTRO_PERIODO}`,
    params
  );
  const porForma = await query(
    `SELECT p.forma, COUNT(*)::int AS quantidade_vendas,
            COALESCE(SUM(v.valor_total), 0)::numeric(12,2) AS valor_total
       FROM venda v JOIN pagamento p ON p.venda_id = v.id
      WHERE v.status <> 'CANCELADA' AND ${FILTRO_PERIODO}
      GROUP BY p.forma`,
    params
  );
  const porModalidade = await query(
    `SELECT m.id, m.nome, COUNT(*)::int AS quantidade_vendas,
            COALESCE(SUM(v.quantidade), 0)::int AS quantidade_pulseiras,
            COALESCE(SUM(v.valor_total), 0)::numeric(12,2) AS valor_total
       FROM venda v JOIN modalidade m ON m.id = v.modalidade_id
      WHERE v.status <> 'CANCELADA' AND ${FILTRO_PERIODO}
      GROUP BY m.id, m.nome
      ORDER BY m.nome`,
    params
  );
  const canceladas = await query(
    `SELECT COUNT(*)::int AS quantidade_vendas,
            COALESCE(SUM(v.valor_total), 0)::numeric(12,2) AS valor_total
       FROM venda v
      WHERE v.status = 'CANCELADA' AND ${FILTRO_PERIODO}`,
    params
  );
  return {
    geral: geral.rows[0],
    porForma: porForma.rows,
    porModalidade: porModalidade.rows.map((r) => ({ ...r, id: Number(r.id) })),
    canceladas: canceladas.rows[0],
  };
}

module.exports = { totais };
