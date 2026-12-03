const express = require('express');
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { autenticar, exigirPerfil } = require('../middlewares/auth');
const auth = require('../controllers/authController');
const modalidades = require('../controllers/modalidadeController');
const vendas = require('../controllers/vendaController');
const relatorios = require('../controllers/relatorioController');
const configuracoes = require('../controllers/configuracaoController');

const router = express.Router();

// Limite de tentativas de login por IP (Fase 2, 5.3: "Público, com limite de tentativas").
const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.loginMaxTentativas,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas de login. Aguarde alguns minutos e tente novamente.' },
});

router.get('/saude', (_req, res) => res.json({ status: 'ok' }));

// Autenticação
router.post('/auth/login', limiteLogin, auth.login);
router.post('/auth/logout', autenticar, auth.logout);
router.get('/auth/eu', autenticar, auth.eu);

// Modalidades
router.get('/modalidades', autenticar, modalidades.listar);
router.post('/modalidades', autenticar, exigirPerfil('ADMIN'), modalidades.criar);
router.patch('/modalidades/:id', autenticar, exigirPerfil('ADMIN'), modalidades.atualizar);

// Vendas
router.post('/vendas', autenticar, vendas.registrar);
router.get('/vendas', autenticar, vendas.listar);
router.patch('/vendas/:id/cancelar', autenticar, vendas.cancelar);

// Relatórios (somente administrador — RNF04)
router.get('/relatorios/resumo', autenticar, exigirPerfil('ADMIN'), relatorios.resumo);

// Configurações do parque
router.get('/configuracoes', autenticar, configuracoes.obter);
router.patch('/configuracoes', autenticar, exigirPerfil('ADMIN'), configuracoes.atualizar);

module.exports = router;
