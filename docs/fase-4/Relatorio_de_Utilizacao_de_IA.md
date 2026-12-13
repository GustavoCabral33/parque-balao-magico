# Relatório de Utilização de Inteligência Artificial — Fase 4

**Projeto:** Sistema de Gerenciamento — Parque Balão Mágico  
**Integrantes:** Alexia Silva Pereira (2515050005) e Gustavo Paula Cabral (2515050020)  
**Professor:** Jeremias Araújo  
**Data:** 13 de dezembro de 2026  
**Escopo:** Macro Entrega 4 — Deployment, documentação e apresentação final.

## 1. Objetivo

Registrar como ferramentas de IA foram utilizadas como apoio à preparação dos artefatos da Fase 4, distinguindo o trabalho documental realizado nesta etapa do desenvolvimento e dos testes registrados na Fase 3.

## 2. Continuidade em relação à Fase 3

O Registro de Utilização da IA da Fase 3, entregue em 03/12/2026, identifica Claude (Anthropic), modelo Claude Sonnet 5.5, como ferramenta usada na geração do código-fonte do backend, frontend, banco, testes automatizados e documentação. O mesmo registro informa que o ChatGPT foi utilizado naquela ocasião para conferir requisitos e organizar o próprio registro, não como ferramenta de implementação do sistema.

Na Fase 4, o ChatGPT (OpenAI) foi utilizado nesta conversa como apoio à leitura dos requisitos da Macro Entrega 4, revisão da documentação pública do repositório, preparação de documentação técnica e manual, organização do relatório de IA, preparação de slides e ajustes de configuração voltados à implantação.

## 3. Atividades apoiadas por IA na Fase 4

- Leitura e decomposição dos cinco artefatos obrigatórios: aplicação implantada, documentação técnica, manual do usuário, relatório de IA e apresentação final.
- Inspeção do README, scripts de backend e frontend, configuração de CORS, rotas da API, plano de testes e registro de IA da Fase 3.
- Preparação de documentação técnica com instruções locais e roteiro de implantação.
- Preparação de manual com os fluxos documentados para atendente e administrador.
- Preparação de roteiro de apresentação e checklist de validação.
- Proposta de configuração para CI, Render e Vercel, com variáveis de ambiente configuráveis.

## 4. Intervenções e validações humanas

A IA não substitui a equipe na publicação, operação ou aceite. Alexia Silva Pereira e Gustavo Paula Cabral devem:
- Revisar o código e os documentos gerados/alterados.
- Conferir se os procedimentos descritos correspondem à interface executável.
- Configurar e proteger as credenciais dos serviços externos.
- Executar migrations, testes e build e registrar os resultados atuais.
- Publicar a aplicação e verificar o acesso por HTTPS.
- Validar os fluxos funcionais e inserir evidências reais antes da apresentação.

As alterações de configuração preparadas por IA não devem ser consideradas homologadas até que o pipeline e a aplicação sejam executados com sucesso.

## 5. Contribuições, dificuldades e limitações

**Contribuições:** aceleração da organização dos requisitos, consolidação da documentação técnica, transformação das regras do sistema em instruções de uso e preparação de uma lista objetiva de validações para implantação.

**Dificuldades:** o repositório contém o código e a documentação, mas a leitura do código não comprova que o serviço esteja publicado ou acessível externamente. Também não há URL de produção, capturas reais da aplicação hospedada nem credenciais de provedor fornecidas nesta etapa.

**Limitações:** a IA não executou a publicação em Render/Vercel nem provisionou banco gerenciado; não mediu desempenho em produção; não confirmou execução atual dos testes; não pode declarar a aplicação implantada apenas com base nos arquivos de configuração.

## 6. Segurança, privacidade e ética

O projeto utiliza dados fictícios no seed. Não devem ser enviados à IA dados reais de crianças, responsáveis, pagamentos, senhas, tokens ou strings de conexão. Segredos devem ser cadastrados diretamente nos painéis privados dos provedores e nunca no repositório. As contas padrão do seed são exclusivamente para desenvolvimento e não podem permanecer ativas em produção.

## 7. Situação dos artefatos na elaboração

| Item | Situação |
|---|---|
| Documentação técnica | Preparada e versionada na pasta docs/fase-4; requer revisão final da equipe. |
| Manual do usuário | Preparado com base nas funções documentadas; requer conferência na interface e capturas reais. |
| Relatório de IA | Preparado, distinguindo o uso de IA da Fase 3 e da Fase 4. |
| Configuração de CI | Validada na execução #7 do GitHub Actions: 80 testes do backend aprovados e build do frontend concluído. Evidência em `Registro_Validacao_CI.md`. |
| Configuração de hospedagem | Arquivos de configuração preparados; publicação e provisionamento externos pendentes. |
| Aplicação implantada | Não declarada como concluída até existir URL pública e validação de acesso. |
| Apresentação final | Roteiro preparado; deve receber URL e evidências reais após a implantação. |

## 8. Declaração

Este relatório registra o apoio de IA na preparação da Macro Entrega 4 e explicita as atividades que ainda dependem de execução e validação pela equipe. Os integrantes devem revisar o conteúdo e confirmar que a descrição corresponde ao trabalho efetivamente realizado antes da submissão.

Alexia Silva Pereira — Matrícula 2515050005  
Gustavo Paula Cabral — Matrícula 2515050020  
Professor: Jeremias Araújo
