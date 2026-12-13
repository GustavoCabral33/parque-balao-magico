# Fase 4 — Documentação técnica e implantação

**Projeto:** Sistema de Gerenciamento — Parque Balão Mágico  
**Equipe:** Alexia Silva Pereira (2515050005) e Gustavo Paula Cabral (2515050020)  
**Professor:** Jeremias Araújo  
**Macro Entrega 4:** Deployment, documentação e apresentação final  
**Repositório:** https://github.com/GustavoCabral33/parque-balao-magico

## 1. Objetivo e arquitetura

Aplicação web para apoiar a operação do parque: venda de pulseiras, controle do tempo de permanência, registro de pagamentos e relatórios gerenciais.

| Camada | Tecnologia | Diretório |
|---|---|---|
| Frontend | React 19 + Vite 8 | `frontend/` |
| Backend | Node.js + Express 5 | `backend/` |
| Banco de dados | PostgreSQL 16 | `database/` |

O backend separa rotas, controllers, services e models. O acesso ao banco utiliza consultas parametrizadas.

## 2. Pré-requisitos

- Node.js 22 (compatível com as versões atuais do Vite e dependências).
- PostgreSQL 14 ou superior.
- npm e Git.

## 3. Execução local

### 3.1 Clonar e instalar

```bash
git clone https://github.com/GustavoCabral33/parque-balao-magico.git
cd parque-balao-magico
cd backend && npm ci
cd ../frontend && npm ci
cd ..
```

### 3.2 Banco local

O exemplo abaixo cria bancos locais de desenvolvimento e teste. Troque a senha em qualquer ambiente real.

```sql
CREATE USER balao WITH PASSWORD 'balao123' CREATEDB;
CREATE DATABASE balao_magico OWNER balao;
CREATE DATABASE balao_magico_test OWNER balao;
```

### 3.3 Backend

Copie `backend/.env.example` para `backend/.env` e ajuste os valores. O arquivo `.env` não deve ser versionado.

```bash
cd backend
npm run migrate
npm run seed
npm run dev
```

API local: `http://localhost:3001/api`  
Health check: `http://localhost:3001/api/saude`

### 3.4 Frontend

Em outro terminal:

```bash
cd frontend
npm run dev
```

Frontend local: `http://localhost:5173`

No desenvolvimento, o Vite encaminha `/api` para `http://localhost:3001`. Em produção, configure `VITE_API_URL` com a origem pública da API, sem acrescentar `/api` ao final.

## 4. Usuários fictícios de demonstração

O seed cria as seguintes contas exclusivamente para desenvolvimento/teste:

| Perfil | Login | Senha |
|---|---|---|
| Administrador | `admin` | `admin123` |
| Atendente | `atendente` | `atendente123` |

**Não publicar nem manter essas senhas em produção.** Crie credenciais administrativas exclusivas e seguras antes de disponibilizar o sistema a usuários reais.

## 5. Rotas da API

Todas as rotas estão sob `/api`. `POST /auth/login` e `GET /saude` são públicas; as demais exigem token Bearer.

| Método | Caminho | Finalidade |
|---|---|---|
| GET | `/saude` | Health check |
| POST | `/auth/login` | Autenticar |
| POST | `/auth/logout` | Revogar sessão |
| GET | `/auth/eu` | Consultar usuário autenticado |
| GET | `/modalidades` | Listar modalidades |
| POST | `/modalidades` | Criar modalidade (admin) |
| PATCH | `/modalidades/:id` | Alterar modalidade (admin) |
| POST | `/vendas` | Registrar venda |
| GET | `/vendas` | Consultar vendas |
| PATCH | `/vendas/:id/cancelar` | Cancelar com justificativa |
| GET | `/relatorios/resumo` | Resumo gerencial (admin) |
| GET/PATCH | `/configuracoes` | Consultar/alterar horário de encerramento |

## 6. Testes e integração contínua

Para executar os testes do backend, o PostgreSQL de teste deve estar disponível:

```bash
cd backend
npm ci
npm test
```

O `TestCasePlan.md` registra uma execução histórica de 80 testes aprovados em 01/12/2026, incluindo testes unitários e de integração com PostgreSQL real. Esse registro não substitui uma nova execução na entrega atual.

Foi incluído o workflow `.github/workflows/ci.yml`, que executa os testes do backend com PostgreSQL 16 e o build de produção do frontend em pushes e pull requests direcionados à branch `main`. O resultado atualizado deve ser consultado na aba Actions do GitHub.

## 7. Implantação proposta

A configuração incluída prepara o backend para Render (`render.yaml`) e o frontend para Vercel (`frontend/vercel.json`). A publicação ainda depende de criar/conectar as contas e o banco gerenciado, preencher as variáveis e validar o endereço externo.

### 7.1 Banco PostgreSQL gerenciado

1. Provisionar PostgreSQL em provedor gerenciado (por exemplo, Neon ou Render PostgreSQL).
2. Copiar a string de conexão segura para a variável `DATABASE_URL` do serviço de backend.
3. Confirmar conectividade e SSL conforme exigência do provedor.
4. Fazer backup antes de qualquer atualização estrutural.

### 7.2 Backend no Render

1. Criar um novo Web Service a partir deste repositório.
2. Selecionar o blueprint `render.yaml` ou configurar manualmente:
   - Root Directory: `backend`
   - Build Command: `npm ci`
   - Pre-deploy Command: `npm run migrate`
   - Start Command: `npm start`
   - Health Check Path: `/api/saude`
3. Configurar:
   - `NODE_ENV=production`
   - `DATABASE_URL`: conexão do PostgreSQL gerenciado
   - `JWT_SECRET`: segredo aleatório forte, exclusivo e privado
   - `CORS_ORIGIN`: URL HTTPS do frontend publicado
   - `PARK_TZ=America/Fortaleza`
   - `BCRYPT_ROUNDS=12` (ou valor validado conforme desempenho)
4. Não executar o seed padrão em produção, pois ele contém senhas públicas de demonstração.
5. Publicar e validar o health check.

### 7.3 Frontend na Vercel

1. Importar o mesmo repositório na Vercel.
2. Definir Root Directory como `frontend`.
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Criar variável de build `VITE_API_URL` com a origem HTTPS do backend (ex.: `https://SEU-SERVICO.onrender.com`), sem barra final e sem `/api`.
6. Publicar e validar o acesso.

### 7.4 CORS e sessão

O backend aceita somente as origens listadas em `CORS_ORIGIN`. Para mais de uma origem, separe URLs por vírgula. Após publicar o frontend, atualize a variável no Render com a URL exata, incluindo `https://`, e faça novo deploy do backend.

### 7.5 Aceite pós-implantação

- [ ] Frontend abre por HTTPS.
- [ ] `GET /api/saude` responde `{"status":"ok"}`.
- [ ] Backend conecta ao banco gerenciado.
- [ ] Migrations aplicadas sem erro.
- [ ] Login de administrador e atendente criado de forma segura e validado.
- [ ] Venda, cálculo de permanência e pagamento validados.
- [ ] Consulta, filtros e cancelamento com justificativa validados.
- [ ] Painel gerencial e permissões validados.
- [ ] CORS aceita o frontend e bloqueia origens não autorizadas.
- [ ] Nenhuma senha padrão, segredo ou dado real indevido está público.
- [ ] Capturas de tela e logs de validação armazenados.

**URL pública do frontend:** preencher após publicação.  
**URL pública da API:** preencher após publicação.  
**Data/hora da validação:** preencher após execução.

## 8. Segurança e limitações conhecidas

- Usuários são provisionados pelo seed; não existe gestão de usuários pela interface.
- Formas de pagamento são fixas.
- Não foi implementada chave de idempotência para evitar duplicidade em reenvio; o frontend desabilita o botão durante o envio.
- O frontend não possui testes automatizados registrados; o workflow valida seu build.
- O requisito de desempenho RNF02 não possui medição de carga documentada no plano de testes.
- O seed contém credenciais fictícias conhecidas e não deve ser executado em produção.
- Segredos e strings de conexão devem existir somente nas configurações privadas dos provedores, nunca no Git.

## 9. Artefatos da Fase 4

- Este documento: documentação técnica e implantação.
- [Manual do Usuário](Manual_do_Usuario.md).
- [Relatório de Utilização de IA](Relatorio_de_Utilizacao_de_IA.md).
- [Checklist de Entrega](Checklist_de_Entrega.md).
- Apresentação final: arquivo PowerPoint entregue separadamente, a complementar com URL e capturas reais.
