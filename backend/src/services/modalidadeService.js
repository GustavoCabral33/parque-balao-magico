const { comTransacao } = require('../db');
const { naoEncontrado } = require('../utils/erros');
const { validarModalidadeNova, validarModalidadeAtualizacao } = require('../utils/validacao');
const modalidadeModel = require('../models/modalidadeModel');
const auditoriaModel = require('../models/auditoriaModel');

// Atendentes só enxergam modalidades ativas; administradores podem pedir todas.
async function listar(perfil, todas) {
  const apenasAtivas = !(perfil === 'ADMIN' && todas === 'true');
  return modalidadeModel.listar({ apenasAtivas });
}

async function criar(usuario, corpo) {
  const dados = validarModalidadeNova(corpo);
  return comTransacao(async (client) => {
    const criada = await modalidadeModel.inserir(dados, client);
    await auditoriaModel.registrar(
      {
        usuarioId: usuario.id,
        entidade: 'modalidade',
        entidadeId: criada.id,
        acao: 'CRIAR_MODALIDADE',
        justificativa: `Modalidade "${criada.nome}" criada com preço ${criada.preco}.`,
      },
      client
    );
    return criada;
  });
}

async function atualizar(usuario, id, corpo) {
  return comTransacao(async (client) => {
    const atual = await modalidadeModel.buscarPorId(id, client);
    if (!atual) throw naoEncontrado('Modalidade não encontrada.');
    const campos = validarModalidadeAtualizacao(corpo, atual);
    const atualizada = await modalidadeModel.atualizar(id, campos, client);

    // Trilha de auditoria de alterações de preço (RF11) e demais alterações.
    if (campos.preco !== undefined && campos.preco !== atual.preco) {
      await auditoriaModel.registrar(
        {
          usuarioId: usuario.id,
          entidade: 'modalidade',
          entidadeId: atual.id,
          acao: 'ALTERAR_PRECO',
          justificativa: `Preço de "${atual.nome}" alterado de ${atual.preco} para ${campos.preco}.`,
        },
        client
      );
    }
    const outros = Object.keys(campos).filter((c) => c !== 'preco');
    if (outros.length) {
      await auditoriaModel.registrar(
        {
          usuarioId: usuario.id,
          entidade: 'modalidade',
          entidadeId: atual.id,
          acao: 'ALTERAR_MODALIDADE',
          justificativa: `Campos alterados em "${atual.nome}": ${outros.join(', ')}.`,
        },
        client
      );
    }
    return atualizada;
  });
}

module.exports = { listar, criar, atualizar };
