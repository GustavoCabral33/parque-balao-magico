// Executado antes de cada arquivo de teste: aponta para o banco de TESTE, nunca o de desenvolvimento.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL || 'postgres://balao:balao123@localhost:5432/balao_magico_test';
process.env.JWT_SECRET = 'segredo-de-teste';
process.env.BCRYPT_ROUNDS = '4';
process.env.LOGIN_MAX_TENTATIVAS = '10000';
process.env.PARK_TZ = 'America/Fortaleza';
