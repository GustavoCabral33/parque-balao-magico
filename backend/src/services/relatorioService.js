const config = require('../config');
const { dataLocal } = require('../utils/tempo');
const { validarPeriodo, FORMAS_PAGAMENTO } = require('../utils/validacao');
const relatorioModel = require('../models/relatorioModel');

async function resumo(consulta) {
  const hoje = dataLocal(new Date(), config.fusoParque);
  const periodo = validarPeriodo(consulta, hoje);
  const dados = await relatorioModel.totais(periodo);

  // Sempre devolve as quatro formas (com zero) para facilitar a conferência do caixa.
  const porForma = FORMAS_PAGAMENTO.map((forma) => {
    const linha = dados.porForma.find((r) => r.forma === forma);
    return {
      forma,
      quantidade_vendas: linha ? linha.quantidade_vendas : 0,
      valor_total: linha ? linha.valor_total : '0.00',
    };
  });

  return {
    periodo,
    quantidade_vendas: dados.geral.quantidade_vendas,
    quantidade_pulseiras: dados.geral.quantidade_pulseiras,
    valor_total: dados.geral.valor_total,
    por_forma_pagamento: porForma,
    por_modalidade: dados.porModalidade,
    canceladas: dados.canceladas,
  };
}

module.exports = { resumo };
