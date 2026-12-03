const relatorioService = require('../services/relatorioService');

async function resumo(req, res) {
  res.json(await relatorioService.resumo(req.query));
}

module.exports = { resumo };
