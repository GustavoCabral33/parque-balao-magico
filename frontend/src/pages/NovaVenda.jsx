import { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import { FORMAS, horaCurta, moeda, rotuloForma } from '../services/formatadores.js';
import Alerta from '../components/Alerta.jsx';

export default function NovaVenda() {
  const [modalidades, setModalidades] = useState([]);
  const [modalidadeId, setModalidadeId] = useState('');
  const [quantidade, setQuantidade] = useState(1);
  const [forma, setForma] = useState('');
  const [erro, setErro] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [comprovante, setComprovante] = useState(null);

  useEffect(() => {
    api.modalidades().then((d) => setModalidades(d.modalidades)).catch(setErro);
  }, []);

  const modalidade = modalidades.find((m) => String(m.id) === String(modalidadeId));
  const total = useMemo(() => {
    if (!modalidade || !Number.isInteger(Number(quantidade)) || Number(quantidade) < 1) return null;
    return (Math.round(Number(modalidade.preco) * 100) * Number(quantidade)) / 100;
  }, [modalidade, quantidade]);

  // Validações de interface (o servidor valida novamente — RNF05).
  function revisar(e) {
    e.preventDefault();
    const problemas = [];
    if (!modalidade) problemas.push('Selecione a modalidade.');
    if (!Number.isInteger(Number(quantidade)) || Number(quantidade) < 1) problemas.push('A quantidade deve ser um número inteiro maior que zero.');
    if (!forma) problemas.push('Selecione a forma de pagamento.');
    if (problemas.length) {
      setErro({ message: 'Revise os dados da venda.', detalhes: problemas });
      return;
    }
    setErro(null);
    setConfirmando(true);
  }

  async function concluir() {
    setEnviando(true);
    setErro(null);
    try {
      const venda = await api.registrarVenda({
        modalidade_id: Number(modalidadeId),
        quantidade: Number(quantidade),
        forma_pagamento: forma,
      });
      setComprovante(venda);
      setConfirmando(false);
    } catch (err) {
      setErro(err);
      setConfirmando(false);
    } finally {
      setEnviando(false);
    }
  }

  function novaVenda() {
    setComprovante(null);
    setModalidadeId('');
    setQuantidade(1);
    setForma('');
    setErro(null);
  }

  if (comprovante) {
    return (
      <section className="cartao comprovante">
        <h2>✅ Venda registrada</h2>
        <p className="codigo">{comprovante.codigo}</p>
        <dl>
          <dt>Modalidade</dt><dd>{comprovante.modalidade.nome}</dd>
          <dt>Pulseiras</dt><dd>{comprovante.quantidade}</dd>
          <dt>Pagamento</dt><dd>{rotuloForma(comprovante.forma_pagamento)}</dd>
          <dt>Valor total</dt><dd className="destaque">{moeda(comprovante.valor_total)}</dd>
          <dt>Início</dt><dd>{horaCurta(comprovante.inicio_em)}</dd>
          <dt>Término previsto</dt><dd className="destaque">{horaCurta(comprovante.termino_previsto_em)}</dd>
        </dl>
        <button onClick={novaVenda}>Nova venda</button>
      </section>
    );
  }

  return (
    <section className="cartao">
      <h2>Nova venda</h2>
      <form onSubmit={revisar}>
        <fieldset>
          <legend>Modalidade</legend>
          <div className="opcoes">
            {modalidades.map((m) => (
              <label key={m.id} className={`opcao ${String(m.id) === String(modalidadeId) ? 'marcada' : ''}`}>
                <input type="radio" name="modalidade" value={m.id} checked={String(m.id) === String(modalidadeId)} onChange={(e) => setModalidadeId(e.target.value)} />
                <span>{m.nome}</span>
                <small>{moeda(m.preco)}</small>
              </label>
            ))}
          </div>
        </fieldset>

        <label htmlFor="quantidade">Quantidade de pulseiras</label>
        <input id="quantidade" type="number" min="1" max="100" step="1" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} />

        <fieldset>
          <legend>Forma de pagamento</legend>
          <div className="opcoes">
            {FORMAS.map((f) => (
              <label key={f.valor} className={`opcao ${forma === f.valor ? 'marcada' : ''}`}>
                <input type="radio" name="forma" value={f.valor} checked={forma === f.valor} onChange={() => setForma(f.valor)} />
                <span>{f.rotulo}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="total">Total: <strong>{total === null ? '—' : moeda(total)}</strong></p>
        <Alerta erro={erro} />
        <button type="submit">Revisar venda</button>
      </form>

      {confirmando && (
        <div className="modal-fundo" role="dialog" aria-modal="true" aria-labelledby="titulo-confirmar">
          <div className="modal">
            <h2 id="titulo-confirmar">Confirmar venda</h2>
            <ul className="resumo">
              <li>Modalidade: <strong>{modalidade.nome}</strong></li>
              <li>Pulseiras: <strong>{quantidade}</strong></li>
              <li>Pagamento: <strong>{rotuloForma(forma)}</strong></li>
              <li>Total: <strong>{moeda(total)}</strong></li>
            </ul>
            <div className="acoes">
              <button className="botao-secundario" onClick={() => setConfirmando(false)} disabled={enviando}>Voltar</button>
              <button onClick={concluir} disabled={enviando}>{enviando ? 'Registrando…' : 'Concluir venda'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
