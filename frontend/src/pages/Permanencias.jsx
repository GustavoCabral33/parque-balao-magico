import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { FORMAS, dataHora, horaCurta, hojeISO, moeda, rotuloForma } from '../services/formatadores.js';
import Alerta from '../components/Alerta.jsx';
import StatusSelo from '../components/StatusSelo.jsx';
import ModalCancelamento from '../components/ModalCancelamento.jsx';

export default function Permanencias() {
  const [inicio, setInicio] = useState(hojeISO());
  const [fim, setFim] = useState(hojeISO());
  const [forma, setForma] = useState('');
  const [status, setStatus] = useState('');
  const [vendas, setVendas] = useState([]);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [vendaParaCancelar, setVendaParaCancelar] = useState(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await api.vendas({ inicio, fim, forma, status });
      setVendas(dados.vendas);
    } catch (err) {
      setErro(err);
    } finally {
      setCarregando(false);
    }
  }, [inicio, fim, forma, status]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return (
    <section className="cartao">
      <h2>Vendas e permanências</h2>
      <div className="filtros">
        <label>De <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} /></label>
        <label>Até <input type="date" value={fim} onChange={(e) => setFim(e.target.value)} /></label>
        <label>Pagamento
          <select value={forma} onChange={(e) => setForma(e.target.value)}>
            <option value="">Todos</option>
            {FORMAS.map((f) => <option key={f.valor} value={f.valor}>{f.rotulo}</option>)}
          </select>
        </label>
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos</option>
            <option value="ATIVA">Ativa</option>
            <option value="ENCERRADA">Encerrada</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
        </label>
        <button className="botao-secundario" onClick={carregar} disabled={carregando}>Atualizar</button>
      </div>

      <Alerta erro={erro} />

      <div className="tabela-rolavel">
        <table>
          <thead>
            <tr>
              <th>Código</th><th>Início</th><th>Término</th><th>Modalidade</th>
              <th>Qtd</th><th>Pagamento</th><th>Total</th><th>Status</th><th />
            </tr>
          </thead>
          <tbody>
            {vendas.map((v) => (
              <tr key={v.id} className={v.status === 'CANCELADA' ? 'linha-cancelada' : ''}>
                <td>{v.codigo}</td>
                <td>{dataHora(v.inicio_em)}</td>
                <td>{horaCurta(v.termino_previsto_em)}</td>
                <td>{v.modalidade.nome}</td>
                <td>{v.quantidade}</td>
                <td>{rotuloForma(v.forma_pagamento)}</td>
                <td>{moeda(v.valor_total)}</td>
                <td><StatusSelo status={v.status} /></td>
                <td>
                  {v.status !== 'CANCELADA' && (
                    <button className="botao-link" onClick={() => setVendaParaCancelar(v)}>Cancelar</button>
                  )}
                </td>
              </tr>
            ))}
            {!carregando && vendas.length === 0 && (
              <tr><td colSpan={9} className="vazio">Nenhuma venda encontrada no período.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {vendaParaCancelar && (
        <ModalCancelamento
          venda={vendaParaCancelar}
          aoFechar={() => setVendaParaCancelar(null)}
          aoCancelar={() => { setVendaParaCancelar(null); carregar(); }}
        />
      )}
    </section>
  );
}
