const { query } = require('../db');

async function buscarPorLogin(login) {
  const { rows } = await query('SELECT * FROM usuario WHERE login = $1', [login]);
  return rows[0] || null;
}

async function buscarPorId(id) {
  const { rows } = await query('SELECT * FROM usuario WHERE id = $1', [id]);
  return rows[0] || null;
}

module.exports = { buscarPorLogin, buscarPorId };
