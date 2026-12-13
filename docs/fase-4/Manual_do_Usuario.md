# Manual do Usuário — Parque Balão Mágico

**Projeto:** Sistema de Gerenciamento — Parque Balão Mágico  
**Equipe:** Alexia Silva Pereira e Gustavo Paula Cabral  
**Professor:** Jeremias Araújo

## 1. Objetivo

Este manual orienta a utilização das funções implementadas para atendimento e administração do parque.

## 2. Acesso

1. Abra o endereço do frontend fornecido pela equipe.
2. Informe login e senha válidos.
3. O sistema apresenta as opções permitidas ao perfil autenticado.
4. Utilize **Sair** para encerrar a sessão.

As credenciais `admin/admin123` e `atendente/atendente123` são contas fictícias criadas pelo seed para desenvolvimento. Não as utilize em produção.

## 3. Perfis

### Atendente
- Acessar a tela Nova venda.
- Consultar vendas e permanências.
- Aplicar filtros de consulta.
- Cancelar uma venda informando justificativa.

### Administrador
Além das funções do atendente:
- Acessar o Painel gerencial.
- Consultar o resumo por período, forma de pagamento e modalidade.
- Criar e alterar modalidades.
- Consultar e alterar o horário de encerramento usado na modalidade livre.

## 4. Registrar uma venda

1. Entre com um usuário autorizado.
2. Abra **Nova venda**.
3. Selecione a modalidade e informe a quantidade solicitada.
4. Selecione a forma de pagamento disponível.
5. Revise os dados apresentados e confirme.
6. Confira a confirmação e o comprovante gerados.

O backend calcula o valor e o término previsto com base nos dados e regras cadastrados. Não se deve assumir como válido um valor calculado externamente ou informado pelo navegador.

## 5. Consultar vendas e permanências

1. Abra **Vendas e permanências**.
2. Informe os filtros disponíveis, como período, forma de pagamento, modalidade ou status.
3. Execute a consulta.
4. Confira os registros retornados.

O status ENCERRADA é calculado na consulta a partir do horário previsto de término; não depende de uma rotina agendada que atualize cada venda.

## 6. Cancelar uma venda

1. Localize a venda na consulta.
2. Acione a opção de cancelamento.
3. Informe uma justificativa.
4. Confirme a operação.
5. Confira o status atualizado.

O cancelamento mantém o registro original e gera auditoria. Não é uma exclusão física da venda.

## 7. Painel gerencial

Disponível somente para administrador. Selecione o período desejado e consulte os totais agrupados por forma de pagamento e modalidade. Vendas canceladas são tratadas separadamente conforme a regra do relatório.

## 8. Modalidades e horário de encerramento

O administrador pode criar e editar modalidades, incluindo nome, tipo, preço, duração e situação. O horário de encerramento é utilizado no cálculo da modalidade livre.

## 9. Encerrar sessão

Clique em **Sair** ao terminar. A aplicação solicita a invalidação da sessão no servidor e remove os dados locais da sessão. Em computadores compartilhados, sempre encerre a sessão.

## 10. Problemas comuns

- **Usuário ou senha inválidos:** confira os dados com o administrador.
- **Sem conexão com o servidor:** registre a ocorrência e siga o procedimento de contingência do parque; não repita várias vezes uma operação sem verificar se ela foi registrada.
- **Acesso negado ao painel:** confirme se a conta possui perfil administrador.
- **Modalidade não aparece:** pode estar inativa ou não disponível para o perfil.

## 11. Limitações conhecidas

- Não há cadastro/gestão de usuários pela interface.
- As formas de pagamento são fixas.
- A proteção contra duplo envio utiliza desabilitação do botão na interface; não há chave de idempotência no backend.
- Os nomes e a posição dos controles podem mudar conforme a versão publicada.

## 12. Revisão para entrega

Antes de distribuir este manual, a equipe deve conferir cada procedimento na versão efetivamente implantada, inserir o endereço público e anexar capturas de tela reais. Não inserir dados pessoais de crianças, responsáveis ou credenciais nas imagens.
