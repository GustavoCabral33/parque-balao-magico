# Registro de validação automatizada — Fase 4

**Workflow:** GitHub Actions — CI  
**Execução:** #7  
**Commit validado:** `50d0aa7b5ece263ea37d450b2fd7f576c81db543`  
**Data:** 13/12/2026  
**Resultado:** aprovado nos dois jobs.

| Job | Verificações | Resultado |
|---|---|---|
| `backend-tests` | Node.js 22, PostgreSQL 16, `npm ci`, `npm test` | Sucesso — 5 suítes e 80 testes aprovados |
| `frontend-build` | Node.js 22, `npm ci`, `npm run build` com Vite 8.4.0 | Sucesso — build de produção concluído |

## Evidências

Saída do job de backend:

```text
Test Suites: 5 passed, 5 total
Tests:       80 passed, 80 total
Snapshots:   0 total
Time:        1.373 s
Ran all test suites.
```

O primeiro ciclo do workflow identificou um erro de expressão regular na normalização da URL da API no frontend. A correção foi registrada no commit `50d0aa7`; a execução #7 confirmou o build de frontend e os testes do backend aprovados.

**Limite desta evidência:** esta execução valida testes automatizados do backend e compilação do frontend em ambiente de CI. Ela não comprova publicação em hospedagem, conectividade com banco de produção, testes manuais de interface ou medição de desempenho RNF02.
