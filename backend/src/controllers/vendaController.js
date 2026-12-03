const vendaService = require('../services/vendaService');

async function registrar(req, res) {
  res.status(201).json(await vendaService.registrar(req.usuario, req.body));
}

async function listar(req, res) {
  res.json(await vendaService.listar(req.query));
}

async function cancelar(req, res) {
  res.json(await vendaService.cancelar(req.usuario, req.params.id, req.body));
}

module.exports = { registrar, listar, cancelar };
