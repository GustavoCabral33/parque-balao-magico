const authService = require('../services/authService');
const { validarLogin } = require('../utils/validacao');

async function login(req, res) {
  const { login: usuario, senha } = validarLogin(req.body);
  res.json(await authService.login(usuario, senha));
}

async function logout(req, res) {
  await authService.logout(req.usuario.sid);
  res.status(204).end();
}

function eu(req, res) {
  res.json({ usuario: { id: Number(req.usuario.id), nome: req.usuario.nome, perfil: req.usuario.perfil } });
}

module.exports = { login, logout, eu };
