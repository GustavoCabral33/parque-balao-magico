import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { hojeISO, moeda, rotuloForma } from '../services/formatadores.js';
import Alerta from '../components/Alerta.jsx';

function Fechamento() {
  const [inicio, setInicio] = useState(hojeISO());
  const [fim, setFim] = useState(hojeISO());
  const [resumo, setResumo] = useState(null);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    setErro(null);
    try {
      setResumo(await api.resumo(inicio, fim));
    } catch (err) {
      setErro(err);
    }
  }, [inicio, fim]);

  useEffect(() => { carregar(); }, [carregar]);

  return (
    <section className="cartao">
      <h2>Fechamento e relatório</h2>
      <div className="filtros">
        <label>De <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} /></label>
        <label>Até <input type="date" value={fim} onChange={(e) => setFim(e.target.value)} /></label>
      </div>
      <Alerta erro={erro} />
      {resumo && (
        <>
          <div className="indicadores">
            <div><span>Vendas</span><strong>{resumo.quantidade_vendas}</strong></div>
            <div><span>Pulseiras</span><strong>{resumo.quantidade_pulseiras}</strong></div>
            <div><span>Total recebido</span><strong>{moeda(resumo.valor_total)}</strong></div>
          </div>
          <h3>Por forma de pagamento</h3>
          <table>
            <thead><tr><th>Forma</th><th>Vendas</th><th>Valor</th></tr></thead>
            <tbody>
              {resumo.por_forma_pagamento.map((f) => (
                <tr key={f.forma}><td>{rotuloForma(f.forma)}</td><td>{f.quantidade_vendas}</td><td>{moeda(f.valor_total)}</td></tr>
              ))}
            </tbody>
          </table>
          <h3>Por modalidade</h3>
          <table>
            <thead><tr><th>Modalidade</th><th>Vendas</th><th>Pulseiras</th><th>Valor</th></tr></thead>
            <tbody>
              {resumo.por_modalidade.map((m) => (
                <tr key={m.id}><td>{m.nome}</td><td>{m.quantidade_vendas}</td><td>{m.quantidade_pulseiras}</td><td>{moeda(m.valor_total)}</td></tr>
              ))}
              {resumo.por_modalidade.length === 0 && <tr><td colSpan={4} className="vazio">Sem movimentação no período.</td></tr>}
            </tbody>
          </table>
          <p className="aviso">
            Canceladas no período: {resumo.canceladas.quantidade_vendas} ({moeda(resumo.canceladas.valor_total)}), fora dos totais acima.
          </p>
        </>
      )}
    </section>
  );
}

function LinhaModalidade({ m, aoSalvar }) {
  const [preco, setPreco] = useState(m.preco);
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar(dados) {
    setSalvando(true);
    setErro(null);
    try {
      await api.atualizarModalidade(m.id, dados);
      await aoSalvar();
    } catch (err) {
      setErro(err);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <tr className={m.ativa ? '' : 'linha-cancelada'}>
        <td>{m.nome}</td>
        <td>{m.tipo === 'LIVRE' ? 'Livre' : `${m.duracao_minutos} min`}</td>
        <td>
          <input className="campo-preco" type="number" min="0" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} aria-label={`Preço de ${m.nome}`} />
        </td>
        <td>{m.ativa ? 'Ativa' : 'Inativa'}</td>
        <td className="acoes-linha">
          <button className="botao-secundario" disabled={salvando || preco === m.preco} onClick={() => salvar({ preco })}>Salvar preço</button>
          <button className="botao-link" disabled={salvando} onClick={() => salvar({ ativa: !m.ativa })}>{m.ativa ? 'Desativar' : 'Ativar'}</button>
        </td>
      </tr>
      {erro && <tr><td colSpan={5}><Alerta erro={erro} /></td></tr>}
    </>
  );
}

function Modalidades() {
  const [lista, setLista] = useState([]);
  const [erro, setErro] = useState(null);
  const [nova, setNova] = useState({ nome: '', tipo: 'DURACAO', duracao_minutos: '', preco: '' });
  const [erroCriar, setErroCriar] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setLista((await api.modalidades(true)).modalidades);
    } catch (err) {
      setErro(err);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  async function criar(e) {
    e.preventDefault();
    setErroCriar(null);
    try {
      await api.criarModalidade({
        nome: nova.nome,
        tipo: nova.tipo,
        preco: nova.preco,
        ...(nova.tipo === 'DURACAO' ? { duracao_minutos: nova.duracao_minutos } : {}),
      });
      setNova({ nome: '', tipo: 'DURACAO', duracao_minutos: '', preco: '' });
      await carregar();
    } catch (err) {
      setErroCriar(err);
    }
  }

  return (
    <section className="cartao">
      <h2>Modalidades e preços</h2>
      <Alerta erro={erro} />
      <div className="tabela-rolavel">
        <table>
          <thead><tr><th>Nome</th><th>Duração</th><th>Preço (R$)</th><th>Situação</th><th /></tr></thead>
          <tbody>{lista.map((m) => <LinhaModalidade key={`${m.id}-${m.preco}-${m.ativa}`} m={m} aoSalvar={carregar} />)}</tbody>
        </table>
      </div>
      <h3>Nova modalidade</h3>
      <form className="filtros" onSubmit={criar}>
        <label>Nome <input value={nova.nome} onChange={(e) => setNova({ ...nova, nome: e.target.value })} /></label>
        <label>Tipo
          <select value={nova.tipo} onChange={(e) => setNova({ ...nova, tipo: e.target.value })}>
            <option value="DURACAO">Por tempo</option>
            <option value="LIVRE">Livre</option>
          </select>
        </label>
        {nova.tipo === 'DURACAO' && (
          <label>Minutos <input type="number" min="1" value={nova.duracao_minutos} onChange={(e) => setNova({ ...nova, duracao_minutos: e.target.value })} /></label>
        )}
        <label>Preço (R$) <input type="number" min="0" step="0.01" value={nova.preco} onChange={(e) => setNova({ ...nova, preco: e.target.value })} /></label>
        <button type="submit">Adicionar</button>
      </form>
      <Alerta erro={erroCriar} />
    </section>
  );
}

function HorarioEncerramento() {
  const [horario, setHorario] = useState('');
  const [msg, setMsg] = useState(null);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    api.configuracoes().then((c) => setHorario(c.horario_encerramento)).catch(setErro);
  }, []);

  async function salvar(e) {
    e.preventDefault();
    setErro(null);
    setMsg(null);
    try {
      await api.atualizarHorario(horario);
      setMsg('Horário de encerramento atualizado.');
    } catch (err) {
      setErro(err);
    }
  }

  return (
    <section className="cartao">
      <h2>Horário de encerramento</h2>
      <p className="aviso">Define o término previsto da modalidade livre.</p>
      <form className="filtros" onSubmit={salvar}>
        <label>Horário <input type="time" value={horario} onChange={(e) => setHorario(e.target.value)} /></label>
        <button type="submit">Salvar</button>
      </form>
      {msg && <Alerta erro={msg} tipo="sucesso" />}
      <Alerta erro={erro} />
    </section>
  );
}

export default function PainelAdmin() {
  return (
    <>
      <Fechamento />
      <Modalidades />
      <HorarioEncerramento />
    </>
  );
}
