const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const routes = require('./routes');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    // Permite chamadas sem Origin (health checks e clientes locais) e apenas origens explicitamente configuradas.
    if (!origin || config.corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origem não autorizada pelo CORS.'));
  },
}));
app.use(express.json({ limit: '100kb' }));

app.use('/api', routes);
app.use(rotaNaoEncontrada);
app.use(tratarErros);

module.exports = app;
