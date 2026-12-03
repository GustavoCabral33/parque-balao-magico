# Plano e Casos de Teste — Parque Balão Mágico (Fase 3)

**Equipe:** Alexia Silva Pereira (2515050005) e Gustavo Paula Cabral (2515050020)
**Professor:** Jeremias Araújo
**Escopo testado:** API REST (autenticação, modalidades, vendas, cancelamento, relatórios) e regras de negócio da Fase 1 (RF/RN/RNF) e Fase 2 (CT01–CT08).

## 1. Estratégia

| Nível | Ferramenta | O que cobre | Onde |
|---|---|---|---|
| Unitário | Jest | Cálculo de término previsto (RN03/RN04), validações de entrada, cálculo do total em centavos | `backend/tests/unit/` |
| Integração (API + banco real) | Jest + Supertest + PostgreSQL | Rotas, perfis de acesso, transações, auditoria, relatórios | `backend/tests/integration/` |
| Manual (interface) | Navegador | Fluxo de balcão, responsividade, mensagens de erro | Seção 5 deste documento |

**Ambiente de teste:** banco PostgreSQL separado (`balao_magico_test`), recriado e populado com dados fictícios antes de cada arquivo de teste. Os testes nunca tocam o banco de desenvolvimento.

**Como executar**

```bash
cd backend
npm install
npm test
```

**Critério de aceite:** 100% dos testes automatizados passando e nenhum defeito crítico aberto (critério de sucesso da Fase 1, item 1.8).

## 2. Casos de teste da Fase 2 (CT01–CT08)

| Caso | Cenário | Resultado esperado | Teste automatizado | Status |
|---|---|---|---|---|
| CT01 | Login com usuário e senha válidos | Autenticação bem-sucedida; perfil devolvido para redirecionamento | `auth.test.js` › "CT01…" | Passou |
| CT02 | Login com senha incorreta | Acesso negado (401) com mensagem genérica, sem indicar qual campo falhou | `auth.test.js` › "CT02…" (2 testes: senha errada e usuário inexistente com resposta idêntica) | Passou |
| CT03 | Venda de 30 minutos às 14:10 | Término previsto exatamente às 14:40 (RN03) | `tempo.test.js` › "CT03…"; `vendas.test.js` › "registra a venda…" (duração = 30 min) | Passou |
| CT04 | Venda com quantidade igual a zero | Backend rejeita com HTTP 400 e informa o erro | `vendas.test.js` › "CT04…" | Passou |
| CT05 | Venda sem forma de pagamento | Sistema bloqueia e exige seleção válida (RN05) | `vendas.test.js` › "CT05…" | Passou |
| CT06 | Atendente acessa `GET /api/relatorios/resumo` | HTTP 403 Forbidden (RNF04) | `admin.test.js` › "CT06…" | Passou |
| CT07 | Cancelamento sem justificativa | Sistema impede o cancelamento e exige justificativa (RN06) | `vendas.test.js` › "CT07…" (a venda permanece ATIVA) | Passou |
| CT08 | Relatório em período sem movimentação | Lista vazia e total R$ 0,00 | `vendas.test.js` e `admin.test.js` › "CT08…" | Passou |

## 3. Casos adicionais (regras de negócio e segurança)

| ID | Cenário | Resultado esperado | Requisito | Status |
|---|---|---|---|---|
| CT09 | Duas vendas seguidas | Códigos únicos e diferentes | RN01 | Passou |
| CT10 | Cliente envia `valor_total` adulterado | Valor ignorado; total calculado no servidor com o preço vigente | RN02, RNF05 | Passou |
| CT11 | Venda registrada | Venda e pagamento gravados juntos, na mesma transação | RF02 | Passou |
| CT12 | Quantidade negativa ou fracionada | HTTP 400 | RNF05 | Passou |
| CT13 | Forma de pagamento fora da lista; modalidade inexistente ou inativa | HTTP 400 | RN05, RNF05 | Passou |
| CT14 | Modalidade livre vendida antes do encerramento | Término = horário de encerramento configurado | RF05, RN04 | Passou |
| CT15 | Modalidade livre vendida após o encerramento | Término nunca anterior ao início; status ENCERRADA | RN04 | Passou |
| CT16 | Venda por tempo com término no passado | Aparece como ENCERRADA e some do filtro ATIVA | RF07 | Passou |
| CT17 | Cancelamento com justificativa | Status CANCELADA, registro original preservado, auditoria gravada, sem DELETE físico | RF08, RF11, RN06 | Passou |
| CT18 | Cancelar a mesma venda duas vezes | HTTP 409 | RN06 | Passou |
| CT19 | Cancelar venda inexistente ou id inválido | HTTP 404 | — | Passou |
| CT20 | Filtros de consulta (forma, modalidade, status, período) | Resultado filtrado corretamente; ordenação do mais recente ao mais antigo | RF06 | Passou |
| CT21 | Datas inexistentes, período invertido, filtros inválidos | HTTP 400 | RNF05 | Passou |
| CT22 | SQL Injection em login e em filtro de data | Login negado (401); filtro rejeitado (400); tabelas intactas | RNF03 | Passou |
| CT23 | Token ausente, adulterado ou usado após o logout | HTTP 401 | RF12, HU07 | Passou |
| CT24 | Senha no banco | Hash bcrypt, nunca texto puro | RNF03 | Passou |
| CT25 | Usuário inativo tenta entrar | HTTP 401 | RF01 | Passou |
| CT26 | Atendente tenta criar/alterar modalidade ou horário | HTTP 403 | RNF04 | Passou |
| CT27 | Admin cria modalidade; altera preço | Auditoria com valor anterior e novo | RF10, RF11 | Passou |
| CT28 | Preço alterado | Vale para vendas futuras; vendas antigas mantêm o valor | RN02 | Passou |
| CT29 | Preço negativo, duração zero, corpo vazio | HTTP 400 | HU03 | Passou |
| CT30 | Relatório com vendas e uma cancelada | Totais por forma e por modalidade excluem a cancelada; cancelada listada à parte | RF09, HU04, HU05 | Passou |
| CT31 | Cálculo do total | Exato em centavos (ex.: 3 × 0,10 = 0,30; 3 × 19,99 = 59,97) | RNF05 | Passou |
| CT32 | Virada de hora e de dia no término | 14:50 + 60 min = 15:50; 23:50 + 30 min = 00:20 do dia seguinte | RN03 | Passou |

## 4. Evidências de execução

Execução em 01/12/2026, PostgreSQL 16, Node.js 22:

| Arquivo | Testes | Passaram |
|---|---|---|
| `tests/unit/tempo.test.js` | 8 | 8 |
| `tests/unit/validacao.test.js` | 24 | 24 |
| `tests/integration/auth.test.js` | 11 | 11 |
| `tests/integration/vendas.test.js` | 24 | 24 |
| `tests/integration/admin.test.js` | 13 | 13 |
| **Total** | **80** | **80** |

**Verificação de sensibilidade (mutação manual):** para confirmar que os testes realmente detectam falhas, o código foi alterado de propósito e restaurado em seguida:

- Duração da modalidade alterada de 60 para 61 segundos por minuto no cálculo de término → 3 testes falharam.
- Relatório alterado para contar vendas canceladas nos totais → 1 teste falhou.

## 5. Roteiro de teste manual da interface

Executar com a API e o frontend em execução (ver README). Marcar o resultado ao testar.

| # | Passo | Resultado esperado | Resultado obtido |
|---|---|---|---|
| M1 | Entrar com `atendente` / `atendente123` | Abas "Nova venda" e "Vendas e permanências"; sem "Painel gerencial" | |
| M2 | Tentar entrar com senha errada | Mensagem "Usuário ou senha inválidos." | |
| M3 | Nova venda: tentar revisar sem escolher modalidade e pagamento | Lista de problemas exibida; nada é enviado | |
| M4 | Nova venda: 30 minutos, 2 pulseiras, Pix → Revisar → Concluir | Tela de confirmação com total; depois comprovante com código, início e término | |
| M5 | Vendas e permanências: localizar a venda e cancelar sem justificativa | Mensagem de justificativa obrigatória | |
| M6 | Cancelar com justificativa | Venda aparece como "Cancelada" (riscada) | |
| M7 | Sair e tentar voltar com o botão do navegador | Pede novo login | |
| M8 | Entrar com `admin` / `admin123` → Painel gerencial | Totais por forma de pagamento e modalidade; cancelada fora dos totais | |
| M9 | Alterar preço de uma modalidade | Novo preço usado na próxima venda | |
| M10 | Redimensionar a janela para largura de celular | Layout continua utilizável, sem rolagem horizontal da página | |
| M11 | Parar a API e tentar uma venda | Mensagem de indisponibilidade com orientação de contingência (RNF06) | |

## 6. Registro de defeitos

| ID | Descrição | Como foi encontrado | Correção | Status |
|---|---|---|---|---|
| D01 | O script de seed (em `database/seeds/`) falhava ao carregar o `bcryptjs`, pois as dependências ficam em `backend/node_modules` | Execução manual de `npm run seed` | O `bcrypt` passou a ser injetado pelo script chamador | Corrigido |
| D02 | O `id` das modalidades era devolvido como texto (`"1"`), enquanto o das vendas era número | Teste de fumaça com `curl` na API em execução | Conversão para número no model de modalidades | Corrigido |

> Novos defeitos encontrados nos testes manuais (seção 5) devem ser acrescentados a esta tabela.

## 7. Limitações conhecidas

- O frontend não possui testes automatizados; foi validado por compilação (`npm run build`) e deve ser conferido pelo roteiro manual da seção 5.
- Não há teste de carga; o requisito RNF02 (resposta em até 3 s) foi observado apenas em uso local.
- A lista de formas de pagamento é fixa (Dinheiro, Pix, Débito, Crédito); a habilitação por administrador prevista em RN05 fica para uma próxima versão.
