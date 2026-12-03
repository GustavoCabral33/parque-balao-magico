// Exibe erros de validação/servidor de forma clara (RNF01).
export default function Alerta({ erro, tipo = 'erro' }) {
  if (!erro) return null;
  const detalhes = erro.detalhes?.length ? erro.detalhes : null;
  return (
    <div className={`alerta alerta-${tipo}`} role="alert">
      <strong>{typeof erro === 'string' ? erro : erro.message}</strong>
      {detalhes && (
        <ul>
          {detalhes.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
