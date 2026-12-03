const {
  app, pool, request, prepararBanco, entrarAdmin, entrarAtendente, comToken, modalidadePorNome,
} = require('../helpers');

let tokenAdmin;
let tokenAtendente;

beforeAll(async () => {
  await prepararBanco();
  tokenAdmin = await entrarAdmin();
  tokenAtendente = await entrarAtendente();
});
afterAll(() => pool.end());

describe('Controle de acesso por perfil (RNF04)', () => {
  test('CT06: atendente não acessa o relatório gerencial (403)', async () => {
    const res = await request(app).get('/api/relatorios/resumo').set(comToken(tokenAtendente));
    expect(res.status).toBe(403);
  });

  test('atendente não cria nem altera modalidades nem o horário de encerramento', async () => {
    const h = comToken(tokenAtendente);
    const m = await modalidadePorNome('30 minutos');
    expect((await request(app).post('/api/modalidades').set(h).send({ nome: 'X', tipo: 'LIVRE', preco: 1 })).status).toBe(403);
    expect((await request(app).patch(`/api/modalidades/${m.id}`).set(h).send({ preco: 1 })).status).toBe(403);
    expect((await request(app).patch('/api/configuracoes').set(h).send({ horario_encerramento: '20:00' })).status).toBe(403);
  });

  test('administrador acessa o relatório gerencial', async () => {
    const res = await request(app).get('/api/relatorios/resumo').set(comToken(tokenAdmin));
    expect(res.status).toBe(200);
  });
});

describe('Modalidades e preços (RF10, HU03, RF11)', () => {
  test('atendente vê somente modalidades ativas; admin pode ver todas', async () => {
    const m = await modalidadePorNome('60 minutos');
    await pool.query('UPDATE modalidade SET ativa = FALSE WHERE id = $1', [m.id]);

    const atendente = await request(app).get('/api/modalidades?todas=true').set(comToken(tokenAtendente));
    expect(atendente.body.modalidades.map((x) => x.nome)).not.toContain('60 minutos');

    const admin = await request(app).get('/api/modalidades?todas=true').set(comToken(tokenAdmin));
    expect(admin.body.modalidades.map((x) => x.nome)).toContain('60 minutos');

    await pool.query('UPDATE modalidade SET ativa = TRUE WHERE id = $1', [m.id]);
  });

  test('admin cria modalidade por tempo e a auditoria registra a criação', async () => {
    const res = await request(app).post('/api/modalidades').set(comToken(tokenAdmin))
      .send({ nome: '90 minutos', tipo: 'DURACAO', duracao_minutos: 90, preco: 55 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ nome: '90 minutos', duracao_minutos: 90, preco: '55.00', ativa: true });
    const { rows } = await pool.query("SELECT acao FROM auditoria WHERE entidade = 'modalidade' AND entidade_id = $1", [res.body.id]);
    expect(rows[0].acao).toBe('CRIAR_MODALIDADE');
  });

  test('alterar o preço grava auditoria com valor anterior e novo (RF11)', async () => {
    const m = await modalidadePorNome('30 minutos');
    const res = await request(app).patch(`/api/modalidades/${m.id}`).set(comToken(tokenAdmin)).send({ preco: '27.50' });
    expect(res.status).toBe(200);
    expect(res.body.preco).toBe('27.50');
    const { rows } = await pool.query(
      "SELECT justificativa FROM auditoria WHERE entidade_id = $1 AND acao = 'ALTERAR_PRECO'", [m.id]
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].justificativa).toContain('25.00');
    expect(rows[0].justificativa).toContain('27.50');
  });

  test('novo preço vale para vendas futuras e não altera vendas já registradas', async () => {
    const m = await modalidadePorNome('30 minutos');
    const antes = await request(app).post('/api/vendas').set(comToken(tokenAtendente))
      .send({ modalidade_id: Number(m.id), quantidade: 1, forma_pagamento: 'PIX' });
    await request(app).patch(`/api/modalidades/${m.id}`).set(comToken(tokenAdmin)).send({ preco: '30.00' });
    const depois = await request(app).post('/api/vendas').set(comToken(tokenAtendente))
      .send({ modalidade_id: Number(m.id), quantidade: 1, forma_pagamento: 'PIX' });
    expect(depois.body.valor_total).toBe('30.00');
    const { rows } = await pool.query('SELECT valor_total FROM venda WHERE id = $1', [antes.body.id]);
    expect(rows[0].valor_total).toBe('27.50');
  });

  test('preço negativo, duração inválida e campos vazios são rejeitados', async () => {
    const h = comToken(tokenAdmin);
    const m = await modalidadePorNome('30 minutos');
    expect((await request(app).patch(`/api/modalidades/${m.id}`).set(h).send({ preco: -5 })).status).toBe(400);
    expect((await request(app).patch(`/api/modalidades/${m.id}`).set(h).send({ duracao_minutos: 0 })).status).toBe(400);
    expect((await request(app).patch(`/api/modalidades/${m.id}`).set(h).send({})).status).toBe(400);
    expect((await request(app).post('/api/modalidades').set(h).send({ nome: 'Y', tipo: 'DURACAO', preco: 10 })).status).toBe(400);
  });

  test('modalidade inexistente retorna 404', async () => {
    const res = await request(app).patch('/api/modalidades/99999').set(comToken(tokenAdmin)).send({ preco: 10 });
    expect(res.status).toBe(404);
  });

  test('horário de encerramento: aceita HH:MM válido e rejeita inválido', async () => {
    const h = comToken(tokenAdmin);
    expect((await request(app).patch('/api/configuracoes').set(h).send({ horario_encerramento: '19:30' })).status).toBe(200);
    expect((await request(app).get('/api/configuracoes').set(h)).body.horario_encerramento).toBe('19:30');
    expect((await request(app).patch('/api/configuracoes').set(h).send({ horario_encerramento: '7pm' })).status).toBe(400);
  });
});

describe('Relatório gerencial (RF09, HU04, HU05)', () => {
  test('CT08: período sem movimentação retorna total R$ 0,00 e nenhuma venda', async () => {
    const res = await request(app).get('/api/relatorios/resumo?inicio=2020-01-01&fim=2020-01-31').set(comToken(tokenAdmin));
    expect(res.status).toBe(200);
    expect(res.body.quantidade_vendas).toBe(0);
    expect(res.body.valor_total).toBe('0.00');
    expect(res.body.por_forma_pagamento).toHaveLength(4);
    expect(res.body.por_forma_pagamento.every((f) => f.valor_total === '0.00')).toBe(true);
  });

  test('totaliza por forma de pagamento e por modalidade, ignorando vendas canceladas', async () => {
    await pool.query('TRUNCATE auditoria, pagamento, venda RESTART IDENTITY CASCADE');
    const m30 = await modalidadePorNome('30 minutos'); // preço atual 30.00
    const m60 = await modalidadePorNome('60 minutos'); // 40.00
    const h = comToken(tokenAtendente);
    const vender = (m, quantidade, forma) =>
      request(app).post('/api/vendas').set(h).send({ modalidade_id: Number(m.id), quantidade, forma_pagamento: forma });

    await vender(m30, 2, 'PIX'); // 60.00
    await vender(m60, 1, 'DINHEIRO'); // 40.00
    await vender(m60, 3, 'PIX'); // 120.00
    const cancelada = await vender(m30, 5, 'CREDITO'); // 150.00 (será cancelada)
    await request(app).patch(`/api/vendas/${cancelada.body.id}/cancelar`).set(h).send({ justificativa: 'Erro de lançamento' });

    const res = await request(app).get('/api/relatorios/resumo').set(comToken(tokenAdmin));
    expect(res.body.quantidade_vendas).toBe(3);
    expect(res.body.quantidade_pulseiras).toBe(6);
    expect(res.body.valor_total).toBe('220.00');

    const forma = Object.fromEntries(res.body.por_forma_pagamento.map((f) => [f.forma, f.valor_total]));
    expect(forma).toEqual({ DINHEIRO: '40.00', PIX: '180.00', DEBITO: '0.00', CREDITO: '0.00' });

    const modalidade = Object.fromEntries(res.body.por_modalidade.map((r) => [r.nome, r.valor_total]));
    expect(modalidade).toEqual({ '30 minutos': '60.00', '60 minutos': '160.00' });

    expect(res.body.canceladas).toEqual({ quantidade_vendas: 1, valor_total: '150.00' });
  });

  test('período invertido retorna 400', async () => {
    const res = await request(app).get('/api/relatorios/resumo?inicio=2026-12-10&fim=2026-12-01').set(comToken(tokenAdmin));
    expect(res.status).toBe(400);
  });
});
