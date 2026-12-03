-- Migração 001 — Esquema inicial (DDL definido na Fase 2, seção 3.3)

CREATE TABLE usuario (
  id BIGSERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  login VARCHAR(60) UNIQUE NOT NULL,
  senha_hash TEXT NOT NULL,
  perfil VARCHAR(20) NOT NULL CHECK (perfil IN ('ATENDENTE', 'ADMIN')),
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE modalidade (
  id BIGSERIAL PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('DURACAO', 'LIVRE')),
  duracao_minutos INTEGER CHECK (duracao_minutos IS NULL OR duracao_minutos > 0),
  preco NUMERIC(10,2) NOT NULL CHECK (preco >= 0),
  ativa BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE venda (
  id BIGSERIAL PRIMARY KEY,
  codigo VARCHAR(30) UNIQUE NOT NULL,
  usuario_id BIGINT NOT NULL REFERENCES usuario(id),
  modalidade_id BIGINT NOT NULL REFERENCES modalidade(id),
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  valor_unitario NUMERIC(10,2) NOT NULL CHECK (valor_unitario >= 0),
  valor_total NUMERIC(10,2) NOT NULL CHECK (valor_total >= 0),
  inicio_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  termino_previsto_em TIMESTAMPTZ NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ATIVA'
    CHECK (status IN ('ATIVA', 'ENCERRADA', 'CANCELADA')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pagamento (
  id BIGSERIAL PRIMARY KEY,
  venda_id BIGINT NOT NULL REFERENCES venda(id),
  forma VARCHAR(20) NOT NULL CHECK (forma IN ('DINHEIRO', 'PIX', 'DEBITO', 'CREDITO')),
  valor NUMERIC(10,2) NOT NULL CHECK (valor > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'REGISTRADO',
  registrado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE auditoria (
  id BIGSERIAL PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuario(id),
  entidade VARCHAR(50) NOT NULL,
  entidade_id BIGINT NOT NULL,
  acao VARCHAR(40) NOT NULL,
  justificativa TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
