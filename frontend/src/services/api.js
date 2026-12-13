// Cliente HTTP da API. Em produção, VITE_API_URL aponta para a origem pública do backend.
// Em desenvolvimento, a URL vazia mantém o proxy /api configurado no Vite.
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\\/$/, '');
const CHAVE = 'balao_sessao';

export function lerSessao() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE));
  } catch {
    return null;
  }
}

export function salvarSessao(sessao) {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(sessao));
  } catch {
    /* armazenamento indisponível: a sessão vale só até recarregar a página */
  }
}

export function limparSessao() {
  try {
    sessionStorage.removeItem(CHAVE);
  } catch {
    /* sem ação */
  }
}

export class ErroApi extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes || [];
  }
}

let aoExpirarSessao = () => {};
export function definirAoExpirarSessao(fn) {
  aoExpirarSessao = fn;
}

async function requisitar(metodo, caminho, corpo) {
  const sessao = lerSessao();
  const cabecalhos = { 'Content-Type': 'application/json' };
  if (sessao?.token) cabecalhos.Authorization = `Bearer ${sessao.token}`;

  let resposta;
  try {
    resposta = await fetch(`${API_BASE}/api${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi(0, 'Sem conexão com o servidor. Anote a venda manualmente e lance depois (procedimento de contingência).');
  }

  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    if (resposta.status === 401 && caminho !== '/auth/login') aoExpirarSessao();
    throw new ErroApi(resposta.status, dados.erro || 'Erro inesperado.', dados.detalhes);
  }
  return dados;
}

export const api = {
  login: (login, senha) => requisitar('POST', '/auth/login', { login, senha }),
  logout: () => requisitar('POST', '/auth/logout'),
  modalidades: (todas = false) => requisitar('GET', `/modalidades${todas ? '?todas=true' : ''}`),
  criarModalidade: (dados) => requisitar('POST', '/modalidades', dados),
  atualizarModalidade: (id, dados) => requisitar('PATCH', `/modalidades/${id}`, dados),
  registrarVenda: (dados) => requisitar('POST', '/vendas', dados),
  vendas: (filtros = {}) => {
    const q = new URLSearchParams(Object.entries(filtros).filter(([, v]) => v)).toString();
    return requisitar('GET', `/vendas${q ? `?${q}` : ''}`);
  },
  cancelarVenda: (id, justificativa) => requisitar('PATCH', `/vendas/${id}/cancelar`, { justificativa }),
  resumo: (inicio, fim) => requisitar('GET', `/relatorios/resumo?inicio=${inicio}&fim=${fim}`),
  configuracoes: () => requisitar('GET', '/configuracoes'),
  atualizarHorario: (horario) => requisitar('PATCH', '/configuracoes', { horario_encerramento: horario }),
};
