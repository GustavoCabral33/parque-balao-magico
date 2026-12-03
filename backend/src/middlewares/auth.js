const jwt = require('jsonwebtoken');
const config = require('../config');
const { ErroHttp } = require('../utils/erros');
const usuarioModel = require('../models/usuarioModel');
const sessaoModel = require('../models/sessaoModel');

// Exige token válido, sessão não revogada e usuário ativo.
async function autenticar(req, _res, next) {
  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');
  if (tipo !== 'Bearer' || !token) throw new ErroHttp(401, 'Autenticação necessária.');

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new ErroHttp(401, 'Sessão inválida ou expirada. Faça login novamente.');
  }

  const sessaoAtiva = await sessaoModel.estaAtiva(payload.sid);
  if (!sessaoAtiva) throw new ErroHttp(401, 'Sessão encerrada. Faça login novamente.');

  const usuario = await usuarioModel.buscarPorId(payload.sub);
  if (!usuario || !usuario.ativo) throw new ErroHttp(401, 'Usuário inativo ou inexistente.');

  req.usuario = { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil, sid: payload.sid };
  next();
}

// Autorização por perfil, verificada no backend em cada rota (RNF04).
function exigirPerfil(...perfis) {
  return (req, _res, next) => {
    if (!perfis.includes(req.usuario?.perfil)) {
      throw new ErroHttp(403, 'Acesso negado: perfil sem permissão para esta operação.');
    }
    next();
  };
}

module.exports = { autenticar, exigirPerfil };
