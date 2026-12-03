const bcrypt = require('bcryptjs');
const { pool } = require('../src/db');
const config = require('../src/config');
const { semear } = require('../../database/seeds/seed');

semear(pool, bcrypt, config.bcryptRounds)
  .then(() => {
    console.log('Seed concluído (usuários admin/atendente e modalidades de exemplo).');
    return pool.end();
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
