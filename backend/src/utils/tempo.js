// Cálculo de horários da permanência (RN03, RN04). Funções puras, fáceis de testar.

// Partes de data/hora de um instante em um fuso IANA.
function partesNoFuso(data, fuso) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: fuso,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const partes = {};
  for (const p of fmt.formatToParts(data)) partes[p.type] = p.value;
  return {
    ano: Number(partes.year),
    mes: Number(partes.month),
    dia: Number(partes.day),
    hora: Number(partes.hour),
    minuto: Number(partes.minute),
    segundo: Number(partes.second),
  };
}

// Data local (YYYY-MM-DD) de um instante no fuso do parque.
function dataLocal(data, fuso) {
  const p = partesNoFuso(data, fuso);
  const dois = (n) => String(n).padStart(2, '0');
  return `${p.ano}-${dois(p.mes)}-${dois(p.dia)}`;
}

// Instante UTC correspondente a "ano-mes-dia hh:mm" no relógio local do fuso.
function instanteLocal(ano, mes, dia, hora, minuto, fuso) {
  const chute = Date.UTC(ano, mes - 1, dia, hora, minuto, 0);
  const p = partesNoFuso(new Date(chute), fuso);
  const comoSeFosseUtc = Date.UTC(p.ano, p.mes - 1, p.dia, p.hora, p.minuto, p.segundo);
  const deslocamento = comoSeFosseUtc - chute;
  return new Date(chute - deslocamento);
}

function validarHorario(texto) {
  return typeof texto === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(texto);
}

/**
 * Calcula o término previsto da permanência.
 * - DURACAO (RN03): início + duração contratada.
 * - LIVRE (RN04): horário de encerramento do dia. Se o parque já passou do horário,
 *   o término é o próprio início (permanência já encerrada), nunca anterior a ele.
 */
function calcularTerminoPrevisto(inicio, modalidade, horarioEncerramento, fuso) {
  if (modalidade.tipo === 'DURACAO') {
    return new Date(inicio.getTime() + modalidade.duracao_minutos * 60 * 1000);
  }
  if (!validarHorario(horarioEncerramento)) {
    throw new Error('Horário de encerramento inválido.');
  }
  const { ano, mes, dia } = partesNoFuso(inicio, fuso);
  const [h, m] = horarioEncerramento.split(':').map(Number);
  const encerramento = instanteLocal(ano, mes, dia, h, m, fuso);
  return encerramento.getTime() > inicio.getTime() ? encerramento : new Date(inicio.getTime());
}

module.exports = { calcularTerminoPrevisto, dataLocal, validarHorario, partesNoFuso, instanteLocal };
