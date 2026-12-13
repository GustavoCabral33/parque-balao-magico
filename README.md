# 🎈 Parque Balão Mágico — Sistema de Gerenciamento

Aplicação web para apoiar a operação do Parque Balão Mágico: venda de pulseiras, controle do tempo de permanência, registro de pagamentos e relatórios gerenciais.

Projeto acadêmico da disciplina conduzida pelo Prof. Jeremias Araújo.
**Equipe:** Alexia Silva Pereira (2515050005) e Gustavo Paula Cabral (2515050020).

Documentação das fases anteriores: [`docs/phase-1`](docs/phase-1) (concepção e requisitos) e [`docs/phase-2`](docs/phase-2) (arquitetura e modelagem).

## Arquitetura

Três camadas, conforme a Fase 2:

| Camada | Tecnologia | Pasta |
|---|---|---|
| Apresentação | React + Vite | `frontend/` |
| Aplicação / negócio | Node.js + Express 5 (API REST) | `backend/` |
| Persistência | PostgreSQL 16 | `database/` |

No backend, as responsabilidades ficam separadas em `routes` → `controllers` → `services` (regras de negócio) → `models` (SQL parametrizado).

## Como executar

**Pré-requisitos:** Node.js 20+ e PostgreSQL 14+ (o script usa `gen_random_uuid()`).

```bash
# 1. Criar usuário e bancos (uma vez)
sudo -u postgres psql -c "CREATE USER balao WITH PASSWORD 'balao123' CREATEDB;"
sudo -u postgres psql -c "CREATE DATABASE balao_magico OWNER balao;"
sudo -u postgres psql -c "CREATE DATABASE balao_magico_test OWNER balao;"

# 2. Instalar dependências
cd backend && npm install && cd ../frontend && npm install && cd ..

# 3. Configurar variáveis de ambiente
cp backend/.env.example backend/.env      # ajuste DATABASE_URL e JWT_SECRET

# 4. Criar tabelas e dados fictícios
cd backend
npm run migrate
npm run seed

# 5. Subir a API (http://localhost:3001) — em um terminal
npm run dev

# 6. Subir a interface (http://localhost:5173) — em outro terminal
cd ../frontend && npm run dev
```

**Usuários fictícios criados pelo seed** (somente para desenvolvimento):

| Perfil | Usuário | Senha |
|---|---|---|
| Administrador | `admin` | `admin123` |
| Atendente | `atendente` | `atendente123` |

## Testes

```bash
cd backend
npm test        # 80 testes (unitários + integração com PostgreSQL real, banco balao_magico_test)
```

O plano completo está em [`TestCasePlan.md`](TestCasePlan.md).

## API

Todas as rotas ficam em `/api`. Exceto `POST /auth/login` e `GET /saude`, exigem `Authorization: Bearer <token>`.

| Método e rota | Finalidade | Acesso |
|---|---|---|
| `POST /auth/login` | Autenticar e obter token (limite de tentativas por IP) | Público |
| `POST /auth/logout` | Encerrar e invalidar a sessão | Autenticado |
| `GET /auth/eu` | Dados do usuário logado | Autenticado |
| `GET /modalidades` | Listar modalidades ativas (admin: `?todas=true`) | Autenticado |
| `POST /modalidades` | Criar modalidade | Admin |
| `PATCH /modalidades/:id` | Alterar preço, nome, duração ou situação | Admin |
| `POST /vendas` | Registrar venda e calcular término previsto | Autenticado |
| `GET /vendas` | Consultar vendas (`inicio`, `fim`, `forma`, `modalidade_id`, `status`) | Autenticado |
| `PATCH /vendas/:id/cancelar` | Cancelar com justificativa obrigatória | Autenticado |
| `GET /relatorios/resumo` | Totais por período, forma de pagamento e modalidade | Admin |
| `GET /configuracoes` / `PATCH /configuracoes` | Horário de encerramento (modalidade livre) | Autenticado / Admin |

## Rastreabilidade dos requisitos

| Requisitos | Onde está implementado |
|---|---|
| RF01, RF12, RNF03 | `authService`, `middlewares/auth.js` (bcrypt, JWT + sessão revogável) |
| RF02, RF03, RN01, RN05 | `vendaService.registrar`, `vendaModel` |
| RF04, RF05, RN03, RN04 | `utils/tempo.js` |
| RF06, RF07 | `vendaService.listar` (status ENCERRADA derivado do término previsto) |
| RF08, RF11, RN06, RN07 | `vendaService.cancelar`, `auditoriaModel` |
| RF09 | `relatorioService`, `relatorioModel` |
| RF10 | `modalidadeService` |
| RNF04 | `exigirPerfil('ADMIN')` nas rotas |
| RNF05 | `utils/validacao.js` (validação no servidor, preço sempre calculado no servidor) |
| RNF01, RNF07 | `frontend/` (português, responsivo) |

## Desvios em relação à Fase 2

Ajustes feitos durante a implementação, todos em `database/migrations/002_ajustes_fase3.sql` ou na API:

1. **Tabela `sessao`** — o logout precisa invalidar a sessão no servidor (RF12/HU07), o que um JWT puro não permite.
2. **Tabela `configuracao`** — guarda o horário de encerramento usado na modalidade livre (RF05/RN04); a Fase 2 não previa onde armazená-lo.
3. **`pagamento.valor >= 0`** (antes `> 0`) — permite modalidade com preço zero, aceita por HU03.
4. **Status `ENCERRADA` derivado** — calculado na consulta a partir do término previsto, sem rotina agendada.
5. **Rotas extras:** `POST /auth/logout`, `GET /auth/eu`, `GET|PATCH /configuracoes`.
6. **`bcryptjs`** (implementação em JavaScript puro) no lugar do módulo nativo, para evitar compilação na instalação.
7. **Token em `sessionStorage`** — a sessão acaba ao fechar a aba.

## Limitações conhecidas

- A mitigação de duplo envio por idempotência (Fase 2, 1.5) **não foi implementada**; a interface apenas desabilita o botão durante o envio.
- A lista de formas de pagamento é fixa; a habilitação pelo administrador (RN05) fica para uma versão futura.
- Gestão de usuários pela interface não existe; usuários são criados pelo seed.
- O frontend não tem testes automatizados (ver `TestCasePlan.md`).

## Uso de Inteligência Artificial

O uso de IA neste projeto está documentado em [`Registro_de_Utilizacao_da_IA.pdf`](Registro_de_Utilizacao_da_IA.pdf).


## Fase 4 — Deployment e documentação

A documentação da Macro Entrega 4 está em [docs/fase-4](docs/fase-4):

- [Documentação técnica e implantação](docs/fase-4/README_Tecnico.md)
- [Manual do usuário](docs/fase-4/Manual_do_Usuario.md)
- [Relatório de utilização de IA](docs/fase-4/Relatorio_de_Utilizacao_de_IA.md)
- [Checklist de entrega](docs/fase-4/Checklist_de_Entrega.md)
- [Registro de validação CI](docs/fase-4/Registro_Validacao_CI.md)

Configurações de implantação:
- `render.yaml`: serviço da API no Render, migrations no pre-deploy e health check.
- `frontend/vercel.json`: fallback de rotas SPA na Vercel.
- `frontend/.env.example`: variável `VITE_API_URL` para apontar o frontend à API publicada.
- `.github/workflows/ci.yml`: testes de backend com PostgreSQL e build do frontend em pushes e pull requests.

**Importante:** os arquivos preparam a publicação, mas não significam que a aplicação esteja hospedada. A equipe deve provisionar o banco, configurar as variáveis secretas, publicar os serviços e preencher as URLs/evidências reais no checklist antes da apresentação.
