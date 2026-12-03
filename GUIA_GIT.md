# Guia de Git e GitHub — Fase 3

A entrega exige: **URL do repositório**, **histórico de commits que comprove a evolução (commits diários)**, `TestCasePlan.md` e `Registro_de_Utilizacao_da_IA.pdf` dentro do projeto. Prazo: **3 de dezembro**.

> **Regra de ouro:** faça os commits na hora em que realmente fizer cada etapa. **Não** use `GIT_AUTHOR_DATE`/`--date` para criar datas retroativas nem suba tudo num commit só: o histórico é evidência de processo, e datas forjadas são fáceis de detectar e contam como fraude acadêmica. Como o código já está pronto, o jeito honesto de gerar histórico é **entrar nele por partes**: a cada etapa, rodar, ler, entender, testar e só então commitar. Isso também cumpre a atividade "Revisão e validação do código gerado por IA".

## 1. Criar o repositório (uma pessoa faz)

1. No GitHub: **New repository** → nome `parque-balao-magico` → sem README/.gitignore (já existem no projeto).
2. Visibilidade: **pública**, ou **privada** adicionando o professor como colaborador (Settings → Collaborators). Pergunte ao Prof. Jeremias qual prefere.
3. Em **Settings → Collaborators**, adicione a outra pessoa da dupla.
4. A Fase 2 cita a URL `github.com/alexiasilvapereira/parque-balaomagico`. Use a URL real do repositório criado e confira se bate com o que entregar.

## 2. Primeiro envio (na pasta do projeto)

```bash
cd parque-balao-magico
git init -b main
git config user.name  "Seu Nome"        # cada pessoa usa o próprio nome/e-mail
git config user.email "seu@email.com"

git add README.md .gitignore .env.example package.json docs/
git commit -m "chore: estrutura inicial do repositório e documentação das fases 1 e 2"

git remote add origin https://github.com/<usuario>/parque-balao-magico.git
git push -u origin main
```

## 3. Sugestão de plano com branches (dividam entre vocês dois)

Use uma branch por etapa e **Pull Request** para integrar na `main`: o professor pede "commits, branches e registros das atividades". No PR, a outra pessoa revisa o código.

A API tem camadas que dependem umas das outras (`routes/index.js` importa todos os controllers), então ela só sobe inteira. Por isso o backend foi dividido em três etapas: as duas primeiras rodam isoladas e a terceira entra em vários commits por camada.

| Quando | Branch | Conteúdo | Como conferir |
|---|---|---|---|
| **01/12 (hoje)** | `feature/banco-e-config` | `database/`, `backend/package.json`, `src/config.js`, `src/db.js`, `scripts/`, `backend/.env.example` | `npm run migrate && npm run seed` |
| 01/12 | `feature/regras-de-negocio` | `src/utils/` (tempo, validação, dinheiro, erros), `tests/setupEnv.js`, `tests/unit/` | `npx jest tests/unit` (24 + 8 testes, sem banco) |
| **02/12** | `feature/api-backend` | `models/`, `middlewares/`, `services/`, `controllers/`, `routes/`, `app.js`, `server.js`, `tests/helpers.js`, `tests/integration/` | `npm test` (80 testes) |
| **03/12** | `feature/frontend` | `frontend/` | `npm run build` e roteiro manual M1–M11 do `TestCasePlan.md` |
| 03/12 | `docs/fase-3` | `TestCasePlan.md`, `Registro_de_Utilizacao_da_IA.pdf`, `GUIA_GIT.md`, ajustes do README | conferir links e preencher os campos pendentes |

Dentro de `feature/api-backend`, faça **um commit por camada**, na ordem em que for lendo cada uma (commits intermediários podem não rodar isolados; o estado final da branch tem que passar em `npm test`):

1. `feat(models): acesso ao banco com consultas parametrizadas`
2. `feat(auth): login com bcrypt, JWT e sessão revogável`
3. `feat(vendas): registro, consulta e cancelamento com auditoria`
4. `feat(admin): modalidades, configuração e relatório gerencial`
5. `test: testes de integração da API`

Fluxo de cada etapa:

```bash
git checkout main && git pull
git checkout -b feature/regras-de-negocio
# ...leia, entenda e rode a parte...
git add backend/src/utils backend/tests/setupEnv.js backend/tests/unit
git commit -m "feat(regras): cálculo de término previsto e validações de entrada"
git push -u origin feature/regras-de-negocio
# abra o Pull Request no GitHub, peça revisão ao colega e faça o merge na main
```

Commits pequenos e frequentes valem mais do que poucos grandes. Se encontrar e corrigir um problema ao revisar, faça um commit próprio (`fix: ...`): isso evidencia a revisão.

## 4. Verificação antes de entregar

```bash
git log --oneline --graph --all     # confira commits em 01, 02 e 03/12 e as branches
git status                          # nada importante sem commitar
```

Confirme também no GitHub que **não existe** arquivo `.env` com senhas e que `TestCasePlan.md` e `Registro_de_Utilizacao_da_IA.pdf` estão na raiz do projeto.
