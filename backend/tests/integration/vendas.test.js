const {
  app, pool, request, prepararBanco, entrarAdmin, entrarAtendente, comToken, modalidadePorNome,
} = require('../helpers');
const { partesNoFuso } = require('../../src/utils/tempo');

let tokenAtendente;
let tokenAdmin;
let m30;
let livre;

beforeAll(async () => {
  await prepararBanco();
  tokenAtendente = await entrarAtendente();
  tokenAdmin = await entrarAdmin();
  m30 = await modalidadePorNome('30 minutos');
  livre = await modalidadePorNome('Livre até o encerramento');
});
afterAll(() => pool.end());

const vender = (token, corpo) => request(app).post('/api/vendas').set(comToken(token)).send(corpo);
const vendaValida = (extra = {}) => ({ modalidade_id: Number(m30.id), quantidade: 2, forma_pagamento: 'PIX', ...extra });

describe('Registro de venda (RF02, RF03, RF04, HU01, HU02)', () => {
  test('registra a venda com código único, horário de início e término previsto (RN01, RN03)', async () => {
    const res = await vender(tokenAtendente, vendaValida());
    expect(res.status).toBe(201);
    expect(res.body.codigo).toMatch(/^BM-\d{8}-[0-9A-F]{8}$/);
    expect(res.body.status).toBe('ATIVA');
    expect(res.body.quantidade).toBe(2);
    expect(res.body.forma_pagamento).toBe('PIX');
    expect(res.body.valor_unitario).toBe('25.00');
    expect(res.body.valor_total).toBe('50.00');
    expect(res.body.usuario.nome).toBe('Atendente Demo');

    const duracao = new Date(res.body.termino_previsto_em) - new Date(res.body.inicio_em);
    expect(duracao).toBe(30 * 60 * 1000);
  });

  test('cada venda recebe um código diferente', async () => {
    const a = await vender(tokenAtendente, vendaValida());
    const b = await vender(tokenAtendente, vendaValida());
    expect(a.body.codigo).not.toBe(b.body.codigo);
  });

  test('o valor é calculado no servidor: um valor enviado pelo cliente é ignorado (RN02, RNF05)', async () => {
    const res = await vender(tokenAtendente, vendaValida({ valor_total: '0.01', valor_unitario: '0.01', quantidade: 3 }));
    expect(res.status).toBe(201);
    expect(res.body.valor_total).toBe('75.00');
  });

  test('registra o pagamento junto com a venda, na mesma transação', async () => {
    const res = await vender(tokenAtendente, vendaValida({ forma_pagamento: 'DINHEIRO' }));
    const { rows } = await pool.query('SELECT forma, valor, status FROM pagamento WHERE venda_id = $1', [res.body.id]);
    expect(rows).toEqual([{ forma: 'DINHEIRO', valor: '50.00', status: 'REGISTRADO' }]);
  });

  test('CT04: quantidade igual a zero é rejeitada com HTTP 400', async () => {
    const res = await vender(tokenAtendente, vendaValida({ quantidade: 0 }));
    expect(res.status).toBe(400);
    expect(res.body.detalhes.join(' ')).toMatch(/quantidade/i);
  });

  test('quantidade negativa ou fracionada é rejeitada', async () => {
    expect((await vender(tokenAtendente, vendaValida({ quantidade: -1 }))).status).toBe(400);
    expect((await vender(tokenAtendente, vendaValida({ quantidade: 1.5 }))).status).toBe(400);
  });

  test('CT05: venda sem forma de pagamento é rejeitada (RN05)', async () => {
    const res = await vender(tokenAtendente, vendaValida({ forma_pagamento: undefined }));
    expect(res.status).toBe(400);
    expect(res.body.detalhes.join(' ')).toMatch(/pagamento/i);
  });

  test('forma de pagamento fora da lista é rejeitada', async () => {
    expect((await vender(tokenAtendente, vendaValida({ forma_pagamento: 'BOLETO' }))).status).toBe(400);
  });

  test('venda sem modalidade ou com modalidade inexistente é rejeitada', async () => {
    expect((await vender(tokenAtendente, vendaValida({ modalidade_id: undefined }))).status).toBe(400);
    expect((await vender(tokenAtendente, vendaValida({ modalidade_id: 99999 }))).status).toBe(400);
  });

  test('modalidade inativa não pode ser vendida', async () => {
    await pool.query('UPDATE modalidade SET ativa = FALSE WHERE id = $1', [m30.id]);
    const res = await vender(tokenAtendente, vendaValida());
    expect(res.status).toBe(400);
    await pool.query('UPDATE modalidade SET ativa = TRUE WHERE id = $1', [m30.id]);
  });

  test('venda sem autenticação é negada', async () => {
    const res = await request(app).post('/api/vendas').send(vendaValida());
    expect(res.status).toBe(401);
  });

  test('modalidade livre termina no horário de encerramento configurado (RF05, RN04)', async () => {
    await request(app).patch('/api/configuracoes').set(comToken(tokenAdmin)).send({ horario_encerramento: '23:59' });
    const res = await vender(tokenAtendente, { modalidade_id: Number(livre.id), quantidade: 1, forma_pagamento: 'CREDITO' });
    expect(res.status).toBe(201);
    const local = partesNoFuso(new Date(res.body.termino_previsto_em), 'America/Fortaleza');
    expect([local.hora, local.minuto]).toEqual([23, 59]);
    await request(app).patch('/api/configuracoes').set(comToken(tokenAdmin)).send({ horario_encerramento: '18:00' });
  });

  test('modalidade livre vendida após o encerramento já nasce ENCERRADA, nunca com término anterior ao início', async () => {
    await request(app).patch('/api/configuracoes').set(comToken(tokenAdmin)).send({ horario_encerramento: '00:00' });
    const res = await vender(tokenAtendente, { modalidade_id: Number(livre.id), quantidade: 1, forma_pagamento: 'DEBITO' });
    expect(res.status).toBe(201);
    expect(new Date(res.body.termino_previsto_em) >= new Date(res.body.inicio_em)).toBe(true);
    expect(res.body.status).toBe('ENCERRADA');
    await request(app).patch('/api/configuracoes').set(comToken(tokenAdmin)).send({ horario_encerramento: '18:00' });
  });
});

describe('Consulta de vendas e status da permanência (RF06, RF07)', () => {
  test('por padrão lista as vendas de hoje, da mais recente para a mais antiga', async () => {
    const res = await request(app).get('/api/vendas').set(comToken(tokenAtendente));
    expect(res.status).toBe(200);
    expect(res.body.vendas.length).toBeGreaterThan(0);
    const inicios = res.body.vendas.map((v) => new Date(v.inicio_em).getTime());
    expect([...inicios].sort((a, b) => b - a)).toEqual(inicios);
  });

  test('filtra por forma de pagamento e por modalidade', async () => {
    const porForma = await request(app).get('/api/vendas?forma=DINHEIRO').set(comToken(tokenAtendente));
    expect(porForma.body.vendas.length).toBeGreaterThan(0);
    expect(porForma.body.vendas.every((v) => v.forma_pagamento === 'DINHEIRO')).toBe(true);

    const porModalidade = await request(app).get(`/api/vendas?modalidade_id=${livre.id}`).set(comToken(tokenAtendente));
    expect(porModalidade.body.vendas.every((v) => v.modalidade.id === Number(livre.id))).toBe(true);
  });

  test('uma venda por tempo cujo término já passou aparece como ENCERRADA (RF07)', async () => {
    const venda = await vender(tokenAtendente, vendaValida());
    await pool.query("UPDATE venda SET termino_previsto_em = NOW() - INTERVAL '1 minute' WHERE id = $1", [venda.body.id]);
    const res = await request(app).get('/api/vendas?status=ENCERRADA').set(comToken(tokenAtendente));
    expect(res.body.vendas.map((v) => v.id)).toContain(venda.body.id);
    const ativas = await request(app).get('/api/vendas?status=ATIVA').set(comToken(tokenAtendente));
    expect(ativas.body.vendas.map((v) => v.id)).not.toContain(venda.body.id);
  });

  test('CT08: período sem movimentação devolve lista vazia', async () => {
    const res = await request(app).get('/api/vendas?inicio=2020-01-01&fim=2020-01-31').set(comToken(tokenAtendente));
    expect(res.status).toBe(200);
    expect(res.body.vendas).toEqual([]);
  });

  test('datas inválidas e filtros inválidos retornam 400', async () => {
    const h = comToken(tokenAtendente);
    expect((await request(app).get('/api/vendas?inicio=2026-13-45').set(h)).status).toBe(400);
    expect((await request(app).get('/api/vendas?inicio=2026-12-05&fim=2026-12-01').set(h)).status).toBe(400);
    expect((await request(app).get('/api/vendas?forma=BOLETO').set(h)).status).toBe(400);
    expect((await request(app).get('/api/vendas?status=XYZ').set(h)).status).toBe(400);
  });

  test('tentativa de SQL Injection em filtro é tratada como valor inválido', async () => {
    const res = await request(app).get("/api/vendas?inicio=2026-01-01'; DROP TABLE venda;--").set(comToken(tokenAtendente));
    expect(res.status).toBe(400);
    const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM venda');
    expect(rows[0].n).toBeGreaterThan(0);
  });
});

describe('Cancelamento de venda (RF08, RF11, HU06, RN06, RN07)', () => {
  test('CT07: cancelar sem justificativa é bloqueado e a venda continua ativa', async () => {
    const venda = await vender(tokenAtendente, vendaValida());
    const res = await request(app).patch(`/api/vendas/${venda.body.id}/cancelar`).set(comToken(tokenAtendente)).send({});
    expect(res.status).toBe(400);
    expect(res.body.detalhes.join(' ')).toMatch(/justificativa/i);
    const { rows } = await pool.query('SELECT status FROM venda WHERE id = $1', [venda.body.id]);
    expect(rows[0].status).toBe('ATIVA');
  });

  test('cancelar com justificativa altera o status, preserva o registro e grava a auditoria', async () => {
    const venda = await vender(tokenAtendente, vendaValida({ quantidade: 4 }));
    const res = await request(app)
      .patch(`/api/vendas/${venda.body.id}/cancelar`)
      .set(comToken(tokenAtendente))
      .send({ justificativa: 'Lançamento em duplicidade no caixa' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELADA');
    expect(res.body.codigo).toBe(venda.body.codigo);
    expect(res.body.valor_total).toBe('100.00'); // histórico original mantido (RN06)

    const { rows } = await pool.query(
      "SELECT usuario_id, acao, justificativa FROM auditoria WHERE entidade = 'venda' AND entidade_id = $1",
      [venda.body.id]
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].acao).toBe('CANCELAR_VENDA');
    expect(rows[0].justificativa).toBe('Lançamento em duplicidade no caixa');

    const existe = await pool.query('SELECT 1 FROM venda WHERE id = $1', [venda.body.id]);
    expect(existe.rowCount).toBe(1); // nunca excluída fisicamente
  });

  test('não é possível cancelar a mesma venda duas vezes', async () => {
    const venda = await vender(tokenAtendente, vendaValida());
    const corpo = { justificativa: 'Cliente desistiu da compra' };
    await request(app).patch(`/api/vendas/${venda.body.id}/cancelar`).set(comToken(tokenAtendente)).send(corpo);
    const segunda = await request(app).patch(`/api/vendas/${venda.body.id}/cancelar`).set(comToken(tokenAtendente)).send(corpo);
    expect(segunda.status).toBe(409);
  });

  test('cancelar venda inexistente ou com id inválido retorna 404', async () => {
    const h = comToken(tokenAtendente);
    const corpo = { justificativa: 'Teste de venda inexistente' };
    expect((await request(app).patch('/api/vendas/999999/cancelar').set(h).send(corpo)).status).toBe(404);
    expect((await request(app).patch('/api/vendas/abc/cancelar').set(h).send(corpo)).status).toBe(404);
  });

  test('vendas canceladas aparecem sinalizadas na consulta', async () => {
    const res = await request(app).get('/api/vendas?status=CANCELADA').set(comToken(tokenAtendente));
    expect(res.body.vendas.length).toBeGreaterThan(0);
    expect(res.body.vendas.every((v) => v.status === 'CANCELADA')).toBe(true);
  });
});
