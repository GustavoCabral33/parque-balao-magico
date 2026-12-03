const { calcularTerminoPrevisto, dataLocal, validarHorario, partesNoFuso } = require('../../src/utils/tempo');

const FUSO = 'America/Fortaleza'; // UTC-03:00, sem horário de verão

// 14:10 em Fortaleza = 17:10 UTC
const as1410 = new Date('2026-12-01T17:10:00Z');

describe('calcularTerminoPrevisto — modalidade por tempo (RN03)', () => {
  test('CT03: 30 minutos às 14:10 terminam exatamente às 14:40', () => {
    const termino = calcularTerminoPrevisto(as1410, { tipo: 'DURACAO', duracao_minutos: 30 }, '18:00', FUSO);
    expect(termino.toISOString()).toBe('2026-12-01T17:40:00.000Z');
    const local = partesNoFuso(termino, FUSO);
    expect([local.hora, local.minuto]).toEqual([14, 40]);
  });

  test('virada de hora: 60 minutos às 14:50 terminam às 15:50', () => {
    const inicio = new Date('2026-12-01T17:50:00Z');
    const termino = calcularTerminoPrevisto(inicio, { tipo: 'DURACAO', duracao_minutos: 60 }, '18:00', FUSO);
    const local = partesNoFuso(termino, FUSO);
    expect([local.hora, local.minuto]).toEqual([15, 50]);
  });

  test('virada de dia: 30 minutos às 23:50 terminam às 00:20 do dia seguinte', () => {
    const inicio = new Date('2026-12-02T02:50:00Z'); // 23:50 do dia 01 em Fortaleza
    const termino = calcularTerminoPrevisto(inicio, { tipo: 'DURACAO', duracao_minutos: 30 }, '18:00', FUSO);
    const local = partesNoFuso(termino, FUSO);
    expect([local.dia, local.hora, local.minuto]).toEqual([2, 0, 20]);
  });
});

describe('calcularTerminoPrevisto — modalidade livre (RN04)', () => {
  test('termina no horário de encerramento configurado para o dia', () => {
    const termino = calcularTerminoPrevisto(as1410, { tipo: 'LIVRE' }, '18:00', FUSO);
    expect(termino.toISOString()).toBe('2026-12-01T21:00:00.000Z'); // 18:00 em Fortaleza
  });

  test('se o parque já passou do horário de encerramento, o término é o próprio início', () => {
    const termino = calcularTerminoPrevisto(as1410, { tipo: 'LIVRE' }, '12:00', FUSO);
    expect(termino.getTime()).toBe(as1410.getTime());
  });

  test('rejeita horário de encerramento inválido', () => {
    expect(() => calcularTerminoPrevisto(as1410, { tipo: 'LIVRE' }, '25:99', FUSO)).toThrow();
  });
});

describe('utilitários de data', () => {
  test('dataLocal usa o dia do fuso do parque, não o dia UTC', () => {
    // 01:00 UTC do dia 02 ainda é dia 01 às 22:00 em Fortaleza
    expect(dataLocal(new Date('2026-12-02T01:00:00Z'), FUSO)).toBe('2026-12-01');
  });

  test('validarHorario aceita HH:MM válido e rejeita o restante', () => {
    expect(validarHorario('00:00')).toBe(true);
    expect(validarHorario('23:59')).toBe(true);
    expect(validarHorario('24:00')).toBe(false);
    expect(validarHorario('9:30')).toBe(false);
    expect(validarHorario(null)).toBe(false);
  });
});
