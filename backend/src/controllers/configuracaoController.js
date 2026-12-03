const { comTransacao } = require('../db');
const configuracaoModel = require('../models/configuracaoModel');
const auditoriaModel = require('../models/auditoriaModel');
const { validarConfiguracao } = require('../utils/validacao');

async function obter(_req, res) {
  res.json({ horario_encerramento: await configuracaoModel.obter('horario_encerramento') });
}

async function atualizar(req, res) {
  const horario = validarConfiguracao(req.body);
  await comTransacao(async (client) => {
    const anterior = await configuracaoModel.obter('horario_encerramento');
    await configuracaoModel.definir('horario_encerramento', horario, client);
    await auditoriaModel.registrar(
      {
        usuarioId: req.usuario.id,
        entidade: 'configuracao',
        entidadeId: 1,
        acao: 'ALTERAR_HORARIO_ENCERRAMENTO',
        justificativa: `Horário de encerramento alterado de ${anterior} para ${horario}.`,
      },
      client
    );
  });
  res.json({ horario_encerramento: horario });
}

module.exports = { obter, atualizar };
