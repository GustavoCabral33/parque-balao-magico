// Cálculo em centavos inteiros para nunca depender de ponto flutuante no total.
function calcularTotal(precoUnitario, quantidade) {
  const centavos = Math.round(Number(precoUnitario) * 100) * quantidade;
  return (centavos / 100).toFixed(2);
}

module.exports = { calcularTotal };
