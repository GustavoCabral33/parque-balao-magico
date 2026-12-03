const modalidadeService = require('../services/modalidadeService');

async function listar(req, res) {
  res.json({ modalidades: await modalidadeService.listar(req.usuario.perfil, req.query.todas) });
}

async function criar(req, res) {
  res.status(201).json(await modalidadeService.criar(req.usuario, req.body));
}

async function atualizar(req, res) {
  res.json(await modalidadeService.atualizar(req.usuario, req.params.id, req.body));
}

module.exports = { listar, criar, atualizar };
