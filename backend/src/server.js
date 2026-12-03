const app = require('./app');
const config = require('./config');

app.listen(config.port, () => {
  console.log(`API do Balão Mágico rodando em http://localhost:${config.port}/api`);
});
