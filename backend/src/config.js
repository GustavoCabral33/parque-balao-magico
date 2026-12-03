require('dotenv').config({ quiet: true });

const env = process.env.NODE_ENV || 'development';

if (env === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET é obrigatório em produção.');
}

module.exports = {
  env,
  port: Number(process.env.PORT || 3001),
  databaseUrl: process.env.DATABASE_URL || 'postgres://balao:balao123@localhost:5432/balao_magico',
  jwtSecret: process.env.JWT_SECRET || 'segredo-apenas-para-desenvolvimento',
  sessaoHoras: Number(process.env.SESSAO_HORAS || 8),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 10),
  fusoParque: process.env.PARK_TZ || 'America/Fortaleza',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  // Limite de tentativas de login por IP (janela de 15 min). Desligado nos testes.
  loginMaxTentativas: Number(process.env.LOGIN_MAX_TENTATIVAS || 10),
};
