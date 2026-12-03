const crypto = require('crypto');
const config = require('../config');
const { comTransacao } = require('../db');
const { ErroHttp, erroValidacao, naoEncontrado, conflito } = require('../utils/erros');
const { calcularTerminoPrevisto, dataLocal } = require('../utils/tempo');
const { calcularTotal } = require('../utils/dinheiro');
const { validarVenda, validarJustificativa, validarFiltrosVenda } = require('../utils/validacao');
const vendaModel = require('../models/vendaModel');
const modalidadeModel = require('../models/modalidadeModel');
const configuracaoModel = require('../models/configuracaoModel');
const auditoriaModel = require('../models/auditoriaModel');

function gerarCodigo(agora) {
  const data = dataLocal(agora, config.fusoParque).replace(/-/g, '');
  const sufixo = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `BM-${data}-${sufixo}`; // RN01: identificador único e imutável
}

async function registrar(usuario, corpo) {
  const dados = validarVenda(corpo);

  const modalidade = await modalidadeModel.buscarPorId(dados.modalidade_id);
  if (!modalidade || !modalidade.ativa) {
    throw erroValidacao(['A modalidade selecionada não existe ou está inativa.']);
  }

  const inicio = new Date();
  const horarioEncerramento = await configuracaoModel.obter('horario_encerramento');
  const termino = calcularTerminoPrevisto(inicio, modalidade, horarioEncerramento, config.fusoParque);
  // O valor vem do preço vigente no servidor; o cliente nunca informa preço (RN02, RNF05).
  const valorTotal = calcularTotal(modalidade.preco, dados.quantidade);

  for (let tentativa = 0; tentativa < 5; tentativa += 1) {
    try {
      const id = await comTransacao((client) =>
        vendaModel.inserirVendaComPagamento(client, {
          codigo: gerarCodigo(inicio),
          usuarioId: usuario.id,
          modalidadeId: modalidade.id,
          quantidade: dados.quantidade,
          valorUnitario: modalidade.preco,
          valorTotal,
          inicio,
          termino,
          forma: dados.forma_pagamento,
        })
      );
      return vendaModel.buscarPorId(id);
    } catch (erro) {
      const colisaoDeCodigo = erro.code === '23505' && String(erro.constraint).includes('codigo');
      if (!colisaoDeCodigo) throw erro;
    }
  }
  throw new ErroHttp(500, 'Não foi possível gerar um código único para a venda.');
}

async function listar(consulta) {
  const hoje = dataLocal(new Date(), config.fusoParque);
  const filtros = validarFiltrosVenda(consulta, hoje);
  const vendas = await vendaModel.listar(filtros);
  return { periodo: { inicio: filtros.inicio, fim: filtros.fim }, vendas };
}

async function cancelar(usuario, idTexto, corpo) {
  if (!/^[1-9]\d*$/.test(String(idTexto))) throw naoEncontrado('Venda não encontrada.');
  const id = Number(idTexto);
  const justificativa = validarJustificativa(corpo);

  return comTransacao(async (client) => {
    const venda = await vendaModel.travarParaCancelar(client, id);
    if (!venda) throw naoEncontrado('Venda não encontrada.');
    if (venda.status === 'CANCELADA') throw conflito('Esta venda já está cancelada.');

    // RN06: o registro original permanece; muda apenas o status e grava a auditoria.
    await vendaModel.marcarCancelada(client, id);
    await auditoriaModel.registrar(
      { usuarioId: usuario.id, entidade: 'venda', entidadeId: id, acao: 'CANCELAR_VENDA', justificativa },
      client
    );
    // RN07: não há estorno financeiro automático; apenas a ocorrência fica registrada.
    return vendaModel.buscarPorId(id, client);
  });
}

module.exports = { registrar, listar, cancelar };
