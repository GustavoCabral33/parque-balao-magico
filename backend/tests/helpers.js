const bcrypt = require('bcryptjs');
const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/db');
const { migrar } = require('../scripts/migrate');
const { semear } = require('../../database/seeds/seed');

async function prepararBanco() {
  await migrar();
  await pool.query(
    'TRUNCATE auditoria, pagamento, venda, sessao, modalidade, usuario RESTART IDENTITY CASCADE'
  );
  await pool.query("UPDATE configuracao SET valor = '18:00' WHERE chave = 'horario_encerramento'");
  await semear(pool, bcrypt, 4);
}

async function entrar(login, senha) {
  const res = await request(app).post('/api/auth/login').send({ login, senha });
  return res.body.token;
}

const entrarAdmin = () => entrar('admin', 'admin123');
const entrarAtendente = () => entrar('atendente', 'atendente123');

const comToken = (token) => ({ Authorization: `Bearer ${token}` });

async function modalidadePorNome(nome) {
  const { rows } = await pool.query('SELECT * FROM modalidade WHERE nome = $1', [nome]);
  return rows[0];
}

module.exports = { app, pool, request, prepararBanco, entrarAdmin, entrarAtendente, comToken, modalidadePorNome };
