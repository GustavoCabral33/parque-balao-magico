-- Migração 002 — Ajustes identificados durante a implementação (Fase 3)
-- Cada ajuste está documentado no README (seção "Desvios em relação à Fase 2").

-- 1) Sessões revogáveis: necessário para que o logout invalide de fato a sessão (RF12 / HU07).
CREATE TABLE sessao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id BIGINT NOT NULL REFERENCES usuario(id),
  criada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expira_em TIMESTAMPTZ NOT NULL,
  revogada BOOLEAN NOT NULL DEFAULT FALSE
);

-- 2) Configurações do parque: horário de encerramento usado na modalidade livre (RF05 / RN04).
CREATE TABLE configuracao (
  chave VARCHAR(60) PRIMARY KEY,
  valor TEXT NOT NULL
);
INSERT INTO configuracao (chave, valor) VALUES ('horario_encerramento', '18:00');

-- 3) Vendas com valor total zero (modalidade gratuita, permitida por preco >= 0 / HU03)
--    precisam de pagamento com valor zero registrado.
ALTER TABLE pagamento DROP CONSTRAINT pagamento_valor_check;
ALTER TABLE pagamento ADD CONSTRAINT pagamento_valor_check CHECK (valor >= 0);

-- 4) Índices para as consultas por período e por venda.
CREATE INDEX idx_venda_inicio_em ON venda (inicio_em);
CREATE INDEX idx_pagamento_venda ON pagamento (venda_id);
