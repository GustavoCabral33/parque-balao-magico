import { ROTULO_STATUS } from '../services/formatadores.js';

// Sinalização visual inequívoca de venda cancelada / permanência encerrada (Fase 1, 2.4).
export default function StatusSelo({ status }) {
  return <span className={`selo selo-${status.toLowerCase()}`}>{ROTULO_STATUS[status] || status}</span>;
}
