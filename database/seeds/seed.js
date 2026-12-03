// Dados iniciais FICTÍCIOS para desenvolvimento e testes acadêmicos.
// Não use estas senhas fora de ambiente de desenvolvimento.
const USUARIOS = [
  { nome: 'Administrador Demo', login: 'admin', senha: 'admin123', perfil: 'ADMIN' },
  { nome: 'Atendente Demo', login: 'atendente', senha: 'atendente123', perfil: 'ATENDENTE' },
];

const MODALIDADES = [
  { nome: '30 minutos', tipo: 'DURACAO', duracao_minutos: 30, preco: '25.00' },
  { nome: '60 minutos', tipo: 'DURACAO', duracao_minutos: 60, preco: '40.00' },
  { nome: 'Livre até o encerramento', tipo: 'LIVRE', duracao_minutos: null, preco: '60.00' },
];

// `bcrypt` é injetado pelo chamador (as dependências ficam em backend/node_modules).
async function semear(pool, bcrypt, rounds = 10) {
  for (const u of USUARIOS) {
    const hash = await bcrypt.hash(u.senha, rounds);
    await pool.query(
      `INSERT INTO usuario (nome, login, senha_hash, perfil) VALUES ($1, $2, $3, $4)
       ON CONFLICT (login) DO NOTHING`,
      [u.nome, u.login, hash, u.perfil]
    );
  }
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM modalidade');
  if (rows[0].n === 0) {
    for (const m of MODALIDADES) {
      await pool.query(
        'INSERT INTO modalidade (nome, tipo, duracao_minutos, preco) VALUES ($1, $2, $3, $4)',
        [m.nome, m.tipo, m.duracao_minutos, m.preco]
      );
    }
  }
}

module.exports = { semear, USUARIOS, MODALIDADES };
