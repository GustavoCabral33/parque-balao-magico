const { ErroHttp } = require('../utils/erros');

function rotaNaoEncontrada(_req, res) {
  res.status(404).json({ erro: 'Rota não encontrada.' });
}

// Nunca devolve stack trace nem mensagens internas do banco ao cliente.
// eslint-disable-next-line no-unused-vars
function tratarErros(erro, _req, res, _next) {
  if (erro instanceof ErroHttp) {
    return res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes });
  }
  if (erro?.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'Corpo da requisição não é um JSON válido.' });
  }
  if (erro?.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Corpo da requisição muito grande.' });
  }
  if (process.env.NODE_ENV !== 'test') console.error(erro);
  return res.status(500).json({ erro: 'Erro interno. Tente novamente em instantes.' });
}

module.exports = { rotaNaoEncontrada, tratarErros };
