import { useState } from 'react';
import { api } from '../services/api.js';
import { moeda } from '../services/formatadores.js';
import Alerta from './Alerta.jsx';

export default function ModalCancelamento({ venda, aoFechar, aoCancelar }) {
  const [justificativa, setJustificativa] = useState('');
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function confirmar(e) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await api.cancelarVenda(venda.id, justificativa);
      aoCancelar();
    } catch (err) {
      setErro(err);
      setEnviando(false);
    }
  }

  return (
    <div className="modal-fundo" role="dialog" aria-modal="true" aria-labelledby="titulo-cancelar">
      <form className="modal" onSubmit={confirmar}>
        <h2 id="titulo-cancelar">Cancelar venda</h2>
        <p>
          <strong>{venda.codigo}</strong> — {venda.quantidade} pulseira(s), {moeda(venda.valor_total)}
        </p>
        <p className="aviso">
          O registro original é mantido e a ocorrência fica na auditoria. O estorno financeiro não é automático:
          confira com a administração.
        </p>
        <label htmlFor="justificativa">Justificativa (obrigatória)</label>
        <textarea
          id="justificativa"
          value={justificativa}
          onChange={(e) => setJustificativa(e.target.value)}
          rows={3}
          maxLength={500}
          autoFocus
        />
        <Alerta erro={erro} />
        <div className="acoes">
          <button type="button" className="botao-secundario" onClick={aoFechar} disabled={enviando}>
            Voltar
          </button>
          <button type="submit" className="botao-perigo" disabled={enviando}>
            {enviando ? 'Cancelando…' : 'Confirmar cancelamento'}
          </button>
        </div>
      </form>
    </div>
  );
}
