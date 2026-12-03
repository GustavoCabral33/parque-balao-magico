import { useState } from 'react';
import { api } from '../services/api.js';
import Alerta from '../components/Alerta.jsx';

export default function Login({ aoEntrar }) {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      aoEntrar(await api.login(login, senha));
    } catch (err) {
      setErro(err);
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <form className="cartao" onSubmit={enviar}>
        <h1>🎈 Balão Mágico</h1>
        <p className="subtitulo">Sistema de gerenciamento do parque</p>
        <label htmlFor="login">Usuário</label>
        <input id="login" value={login} onChange={(e) => setLogin(e.target.value)} autoComplete="username" autoFocus />
        <label htmlFor="senha">Senha</label>
        <input id="senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
        <Alerta erro={erro} />
        <button type="submit" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
