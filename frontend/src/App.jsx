import { useEffect, useState } from 'react';
import { api, definirAoExpirarSessao, limparSessao, lerSessao, salvarSessao } from './services/api.js';
import Login from './pages/Login.jsx';
import NovaVenda from './pages/NovaVenda.jsx';
import Permanencias from './pages/Permanencias.jsx';
import PainelAdmin from './pages/PainelAdmin.jsx';

export default function App() {
  const [sessao, setSessao] = useState(() => lerSessao());
  const [pagina, setPagina] = useState('venda');

  function encerrarLocalmente() {
    limparSessao();
    setSessao(null);
    setPagina('venda');
  }

  useEffect(() => {
    definirAoExpirarSessao(encerrarLocalmente);
  }, []);

  function aoEntrar(dados) {
    salvarSessao(dados);
    setSessao(dados);
  }

  async function sair() {
    try {
      await api.logout(); // invalida a sessão no servidor (HU07)
    } catch {
      /* mesmo que falhe, a sessão local é descartada */
    }
    encerrarLocalmente();
  }

  if (!sessao) return <Login aoEntrar={aoEntrar} />;

  const admin = sessao.usuario.perfil === 'ADMIN';
  const abas = [
    { id: 'venda', rotulo: 'Nova venda' },
    { id: 'permanencias', rotulo: 'Vendas e permanências' },
    ...(admin ? [{ id: 'admin', rotulo: 'Painel gerencial' }] : []),
  ];

  return (
    <>
      <header className="topo">
        <span className="marca">🎈 Balão Mágico</span>
        <nav aria-label="Principal">
          {abas.map((a) => (
            <button key={a.id} className={pagina === a.id ? 'aba ativa' : 'aba'} onClick={() => setPagina(a.id)}>
              {a.rotulo}
            </button>
          ))}
        </nav>
        <span className="usuario">
          {sessao.usuario.nome} <button className="botao-link" onClick={sair}>Sair</button>
        </span>
      </header>
      <main className="conteudo">
        {pagina === 'venda' && <NovaVenda />}
        {pagina === 'permanencias' && <Permanencias />}
        {pagina === 'admin' && admin && <PainelAdmin />}
      </main>
    </>
  );
}
