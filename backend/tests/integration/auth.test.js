const { app, pool, request, prepararBanco, entrarAdmin, comToken } = require('../helpers');

beforeAll(prepararBanco);
afterAll(() => pool.end());

describe('Autenticação', () => {
  test('CT01: login com usuário e senha válidos devolve token e o perfil', async () => {
    const res = await request(app).post('/api/auth/login').send({ login: 'admin', senha: 'admin123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.usuario).toMatchObject({ nome: 'Administrador Demo', perfil: 'ADMIN' });
    expect(res.body.usuario.senha_hash).toBeUndefined();
  });

  test('CT02: senha incorreta é negada com mensagem genérica', async () => {
    const res = await request(app).post('/api/auth/login').send({ login: 'admin', senha: 'errada' });
    expect(res.status).toBe(401);
    expect(res.body.erro).toBe('Usuário ou senha inválidos.');
  });

  test('CT02: usuário inexistente recebe exatamente a mesma resposta (sem revelar qual campo falhou)', async () => {
    const certoErrado = await request(app).post('/api/auth/login').send({ login: 'admin', senha: 'x' });
    const inexistente = await request(app).post('/api/auth/login').send({ login: 'naoexiste', senha: 'x' });
    expect(inexistente.status).toBe(401);
    expect(inexistente.body).toEqual(certoErrado.body);
  });

  test('usuário inativo não consegue entrar', async () => {
    await pool.query("UPDATE usuario SET ativo = FALSE WHERE login = 'atendente'");
    const res = await request(app).post('/api/auth/login').send({ login: 'atendente', senha: 'atendente123' });
    expect(res.status).toBe(401);
    await pool.query("UPDATE usuario SET ativo = TRUE WHERE login = 'atendente'");
  });

  test('login sem campos obrigatórios retorna 400', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  test('a senha é armazenada com hash bcrypt, nunca em texto puro (RNF03)', async () => {
    const { rows } = await pool.query("SELECT senha_hash FROM usuario WHERE login = 'admin'");
    expect(rows[0].senha_hash).toMatch(/^\$2[aby]\$/);
    expect(rows[0].senha_hash).not.toContain('admin123');
  });

  test('tentativa de SQL Injection no login não autentica', async () => {
    const res = await request(app).post('/api/auth/login').send({ login: "' OR '1'='1' --", senha: "' OR '1'='1" });
    expect(res.status).toBe(401);
  });
});

describe('Proteção de rotas e logout (RF12 / HU07)', () => {
  test('rota protegida sem token retorna 401', async () => {
    const res = await request(app).get('/api/modalidades');
    expect(res.status).toBe(401);
  });

  test('token adulterado retorna 401', async () => {
    const res = await request(app).get('/api/modalidades').set(comToken('token.invalido.aqui'));
    expect(res.status).toBe(401);
  });

  test('após o logout o mesmo token deixa de funcionar', async () => {
    const token = await entrarAdmin();
    expect((await request(app).get('/api/auth/eu').set(comToken(token))).status).toBe(200);

    const logout = await request(app).post('/api/auth/logout').set(comToken(token));
    expect(logout.status).toBe(204);

    const depois = await request(app).get('/api/auth/eu').set(comToken(token));
    expect(depois.status).toBe(401);
  });

  test('rota inexistente retorna 404 em JSON', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
    expect(res.body.erro).toBeDefined();
  });
});
