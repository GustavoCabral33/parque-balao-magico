# Checklist de Entrega — Fase 4

## Artefatos obrigatórios
- [x] Documentação técnica inicial preparada em `docs/fase-4/README_Tecnico.md`.
- [x] Manual do usuário preparado em `docs/fase-4/Manual_do_Usuario.md`.
- [x] Relatório de utilização de IA preparado em `docs/fase-4/Relatorio_de_Utilizacao_de_IA.md`.
- [x] Roteiro de apresentação preparado em arquivo PowerPoint.
- [ ] Revisar documentos e conferir procedimentos na aplicação publicada.
- [ ] Inserir URL pública e capturas reais nos slides e no manual.

## Implantação
- [ ] Criar/provisionar banco PostgreSQL gerenciado.
- [ ] Configurar DATABASE_URL, JWT_SECRET e CORS_ORIGIN no Render.
- [ ] Publicar backend e validar /api/saude.
- [ ] Publicar frontend na Vercel com VITE_API_URL.
- [ ] Testar login, venda, consulta, cancelamento e painel.
- [ ] Criar credenciais próprias de demonstração; não usar seed padrão em produção.

## Testes e evidências
- [x] Workflow CI executado: 80 testes de backend aprovados e build do frontend concluído (registro em `Registro_Validacao_CI.md`).
- [ ] Executar e registrar testes do backend.
- [ ] Executar build do frontend.
- [ ] Registrar data/hora, logs e capturas reais.
- [ ] Verificar CORS, HTTPS e ausência de segredos expostos.

## Apresentação
- [ ] Demonstrar o sistema publicado.
- [ ] Explicar arquitetura e decisões técnicas.
- [ ] Apresentar testes e limitações sem extrapolar evidências.
- [ ] Explicar o uso de IA e a revisão humana.
