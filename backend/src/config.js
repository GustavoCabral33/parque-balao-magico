require('dotenv').config({ quiet: true });

const env = process.env.NODE_ENV || 'development';

if (env === 'production') {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET é obrigatório em produção.');
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL é obrigatório em produção.');
  if (!process.env.CORS_ORIGIN) throw new Error('CORS_ORIGIN é obrigatório em produção.');
}

const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

module.exports = {
  env,
  port: Number(process.env.PORT || 3001),
  databaseUrl: process.env.DATABASE_URL || 'postgres://balao:balao123@localhost:5432/balao_magico',
  jwtSecret: process.env.JWT_SECRET || 'segredo-apenas-para-desenvolvimento',
  sessaoHoras: Number(process.env.SESSAO_HORAS || 8),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 10),
  fusoParque: process.env.PARK_TZ || 'America/Fortaleza',
  corsOrigins,
  loginMaxTentativas: Number(process.env.LOGIN_MAX_TENTATIVAS || 10),
};
