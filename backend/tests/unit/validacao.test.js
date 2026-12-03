const { validarVenda, validarModalidadeNova, validarPeriodo, validarJustificativa } = require('../../src/utils/validacao');
const { calcularTotal } = require('../../src/utils/dinheiro');

const vendaOk = { modalidade_id: 1, quantidade: 2, forma_pagamento: 'PIX' };

describe('validarVenda', () => {
  test('aceita uma venda válida', () => {
    expect(validarVenda(vendaOk)).toEqual({ modalidade_id: 1, quantidade: 2, forma_pagamento: 'PIX' });
  });

  test.each([0, -3, 1.5, 'abc', null, undefined, 101])('rejeita quantidade %p', (quantidade) => {
    expect(() => validarVenda({ ...vendaOk, quantidade })).toThrow();
  });

  test.each([undefined, 'BOLETO', 'pix', ''])('rejeita forma de pagamento %p', (forma_pagamento) => {
    expect(() => validarVenda({ ...vendaOk, forma_pagamento })).toThrow();
  });

  test('rejeita corpo vazio', () => {
    expect(() => validarVenda(undefined)).toThrow();
  });
});

describe('validarModalidadeNova', () => {
  test('modalidade por tempo exige duração', () => {
    expect(() => validarModalidadeNova({ nome: 'X', tipo: 'DURACAO', preco: 10 })).toThrow();
  });

  test('modalidade livre não aceita duração', () => {
    expect(() => validarModalidadeNova({ nome: 'X', tipo: 'LIVRE', preco: 10, duracao_minutos: 30 })).toThrow();
  });

  test.each([-1, '10.999', 'abc', null])('rejeita preço %p', (preco) => {
    expect(() => validarModalidadeNova({ nome: 'X', tipo: 'LIVRE', preco })).toThrow();
  });

  test('normaliza preço para duas casas', () => {
    expect(validarModalidadeNova({ nome: 'X', tipo: 'LIVRE', preco: 10 }).preco).toBe('10.00');
  });
});

describe('validarPeriodo e validarJustificativa', () => {
  test('usa a data de hoje quando nada é informado', () => {
    expect(validarPeriodo({}, '2026-12-01')).toEqual({ inicio: '2026-12-01', fim: '2026-12-01' });
  });

  test('rejeita data inexistente e período invertido', () => {
    expect(() => validarPeriodo({ inicio: '2026-02-30' }, '2026-12-01')).toThrow();
    expect(() => validarPeriodo({ inicio: '2026-12-05', fim: '2026-12-01' }, '2026-12-01')).toThrow();
  });

  test('justificativa curta ou vazia é rejeitada', () => {
    expect(() => validarJustificativa({ justificativa: '   ' })).toThrow();
    expect(() => validarJustificativa({ justificativa: 'abc' })).toThrow();
    expect(validarJustificativa({ justificativa: '  Erro de digitação  ' })).toBe('Erro de digitação');
  });
});

describe('calcularTotal', () => {
  test('multiplica em centavos sem erro de ponto flutuante', () => {
    expect(calcularTotal('0.10', 3)).toBe('0.30');
    expect(calcularTotal('25.00', 2)).toBe('50.00');
    expect(calcularTotal('19.99', 3)).toBe('59.97');
    expect(calcularTotal('0.00', 5)).toBe('0.00');
  });
});
