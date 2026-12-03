class ErroHttp extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

const erroValidacao = (detalhes) => new ErroHttp(400, 'Dados inválidos.', detalhes);
const naoEncontrado = (mensagem = 'Registro não encontrado.') => new ErroHttp(404, mensagem);
const conflito = (mensagem) => new ErroHttp(409, mensagem);

module.exports = { ErroHttp, erroValidacao, naoEncontrado, conflito };
