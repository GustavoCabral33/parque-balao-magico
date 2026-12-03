const { erroValidacao } = require('./erros');
const { validarHorario } = require('./tempo');

const FORMAS_PAGAMENTO = ['DINHEIRO', 'PIX', 'DEBITO', 'CREDITO'];
const TIPOS_MODALIDADE = ['DURACAO', 'LIVRE'];
const STATUS_VENDA = ['ATIVA', 'ENCERRADA', 'CANCELADA'];

function inteiroPositivo(valor) {
  if (typeof valor === 'number') return Number.isInteger(valor) && valor > 0;
  if (typeof valor === 'string') return /^[1-9]\d*$/.test(valor.trim());
  return false;
}

// Aceita número ou texto no formato 12 ou 12.50 (no máximo 2 casas). Retorna string "12.50".
function normalizarPreco(valor) {
  if (typeof valor !== 'number' && typeof valor !== 'string') return null;
  const texto = String(valor).trim();
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(texto)) return null;
  return Number(texto).toFixed(2);
}

function dataValida(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const d = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texto;
}

function validarLogin(corpo) {
  const erros = [];
  if (typeof corpo?.login !== 'string' || !corpo.login.trim()) erros.push('Informe o usuário.');
  if (typeof corpo?.senha !== 'string' || !corpo.senha) erros.push('Informe a senha.');
  if (erros.length) throw erroValidacao(erros);
  return { login: corpo.login.trim(), senha: corpo.senha };
}

function validarVenda(corpo) {
  const erros = [];
  if (!inteiroPositivo(corpo?.modalidade_id)) erros.push('Selecione uma modalidade válida.');
  if (!inteiroPositivo(corpo?.quantidade)) {
    erros.push('A quantidade de pulseiras deve ser um número inteiro maior que zero.');
  } else if (Number(corpo.quantidade) > 100) {
    erros.push('A quantidade de pulseiras por venda não pode passar de 100.');
  }
  if (!FORMAS_PAGAMENTO.includes(corpo?.forma_pagamento)) {
    erros.push('Selecione uma forma de pagamento válida (DINHEIRO, PIX, DEBITO ou CREDITO).');
  }
  if (erros.length) throw erroValidacao(erros);
  return {
    modalidade_id: Number(corpo.modalidade_id),
    quantidade: Number(corpo.quantidade),
    forma_pagamento: corpo.forma_pagamento,
  };
}

function validarJustificativa(corpo) {
  const texto = typeof corpo?.justificativa === 'string' ? corpo.justificativa.trim() : '';
  if (texto.length < 5) throw erroValidacao(['A justificativa é obrigatória (mínimo de 5 caracteres).']);
  if (texto.length > 500) throw erroValidacao(['A justificativa deve ter no máximo 500 caracteres.']);
  return texto;
}

function validarModalidadeNova(corpo) {
  const erros = [];
  const nome = typeof corpo?.nome === 'string' ? corpo.nome.trim() : '';
  if (!nome || nome.length > 80) erros.push('Informe o nome da modalidade (até 80 caracteres).');
  if (!TIPOS_MODALIDADE.includes(corpo?.tipo)) erros.push('O tipo deve ser DURACAO ou LIVRE.');
  const preco = normalizarPreco(corpo?.preco);
  if (preco === null) erros.push('Informe um preço válido (zero ou positivo, até 2 casas decimais).');

  let duracao = null;
  if (corpo?.tipo === 'DURACAO') {
    if (!inteiroPositivo(corpo?.duracao_minutos)) {
      erros.push('Modalidades por tempo exigem duração em minutos (inteiro maior que zero).');
    } else {
      duracao = Number(corpo.duracao_minutos);
    }
  } else if (corpo?.tipo === 'LIVRE' && corpo?.duracao_minutos != null) {
    erros.push('A modalidade LIVRE não possui duração em minutos.');
  }
  if (erros.length) throw erroValidacao(erros);
  return { nome, tipo: corpo.tipo, duracao_minutos: duracao, preco };
}

function validarModalidadeAtualizacao(corpo, modalidadeAtual) {
  const erros = [];
  const campos = {};
  if (corpo?.nome !== undefined) {
    const nome = typeof corpo.nome === 'string' ? corpo.nome.trim() : '';
    if (!nome || nome.length > 80) erros.push('Nome inválido (até 80 caracteres).');
    else campos.nome = nome;
  }
  if (corpo?.preco !== undefined) {
    const preco = normalizarPreco(corpo.preco);
    if (preco === null) erros.push('Preço inválido (zero ou positivo, até 2 casas decimais).');
    else campos.preco = preco;
  }
  if (corpo?.duracao_minutos !== undefined) {
    if (modalidadeAtual.tipo === 'LIVRE') erros.push('A modalidade LIVRE não possui duração em minutos.');
    else if (!inteiroPositivo(corpo.duracao_minutos)) erros.push('Duração inválida (inteiro maior que zero).');
    else campos.duracao_minutos = Number(corpo.duracao_minutos);
  }
  if (corpo?.ativa !== undefined) {
    if (typeof corpo.ativa !== 'boolean') erros.push('O campo "ativa" deve ser verdadeiro ou falso.');
    else campos.ativa = corpo.ativa;
  }
  if (!erros.length && Object.keys(campos).length === 0) erros.push('Nenhum campo para atualizar.');
  if (erros.length) throw erroValidacao(erros);
  return campos;
}

function validarPeriodo(consulta, hoje) {
  const inicio = consulta?.inicio || hoje;
  const fim = consulta?.fim || inicio;
  const erros = [];
  if (!dataValida(inicio)) erros.push('Data inicial inválida (use AAAA-MM-DD).');
  if (!dataValida(fim)) erros.push('Data final inválida (use AAAA-MM-DD).');
  if (!erros.length && inicio > fim) erros.push('A data inicial não pode ser posterior à data final.');
  if (erros.length) throw erroValidacao(erros);
  return { inicio, fim };
}

function validarFiltrosVenda(consulta, hoje) {
  const periodo = validarPeriodo(consulta, hoje);
  const erros = [];
  const filtros = { ...periodo };
  if (consulta?.modalidade_id !== undefined) {
    if (!inteiroPositivo(consulta.modalidade_id)) erros.push('Filtro de modalidade inválido.');
    else filtros.modalidade_id = Number(consulta.modalidade_id);
  }
  if (consulta?.forma !== undefined) {
    if (!FORMAS_PAGAMENTO.includes(consulta.forma)) erros.push('Filtro de forma de pagamento inválido.');
    else filtros.forma = consulta.forma;
  }
  if (consulta?.status !== undefined) {
    if (!STATUS_VENDA.includes(consulta.status)) erros.push('Filtro de status inválido.');
    else filtros.status = consulta.status;
  }
  if (erros.length) throw erroValidacao(erros);
  return filtros;
}

function validarConfiguracao(corpo) {
  if (!validarHorario(corpo?.horario_encerramento)) {
    throw erroValidacao(['Informe o horário de encerramento no formato HH:MM (00:00 a 23:59).']);
  }
  return corpo.horario_encerramento;
}

module.exports = {
  FORMAS_PAGAMENTO,
  validarLogin,
  validarVenda,
  validarJustificativa,
  validarModalidadeNova,
  validarModalidadeAtualizacao,
  validarPeriodo,
  validarFiltrosVenda,
  validarConfiguracao,
  inteiroPositivo,
};
