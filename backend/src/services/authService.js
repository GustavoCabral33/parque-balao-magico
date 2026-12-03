const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { ErroHttp } = require('../utils/erros');
const usuarioModel = require('../models/usuarioModel');
const sessaoModel = require('../models/sessaoModel');

// Hash fictício para gastar o mesmo tempo quando o usuário não existe (evita enumeração por tempo).
const HASH_FICTICIO = bcrypt.hashSync('senha-ficticia', config.bcryptRounds);

async function login(loginInformado, senha) {
  const usuario = await usuarioModel.buscarPorLogin(loginInformado);
  const senhaConfere = await bcrypt.compare(senha, usuario ? usuario.senha_hash : HASH_FICTICIO);

  // Mensagem genérica: não revela se o erro foi no usuário, na senha ou se o usuário está inativo (CT02).
  if (!usuario || !usuario.ativo || !senhaConfere) {
    throw new ErroHttp(401, 'Usuário ou senha inválidos.');
  }

  const expiraEm = new Date(Date.now() + config.sessaoHoras * 60 * 60 * 1000);
  const sid = await sessaoModel.criar(usuario.id, expiraEm);
  const token = jwt.sign({ sub: String(usuario.id), perfil: usuario.perfil, sid }, config.jwtSecret, {
    expiresIn: `${config.sessaoHoras}h`,
  });

  return {
    token,
    usuario: { id: Number(usuario.id), nome: usuario.nome, perfil: usuario.perfil },
    expira_em: expiraEm,
  };
}

async function logout(sessaoId) {
  await sessaoModel.revogar(sessaoId);
}

module.exports = { login, logout };
