#!/usr/bin/env python3
"""Gera o Registro_de_Utilizacao_da_IA.pdf na raiz do projeto.

Uso:  python3 docs/phase-3/gerar_registro_ia.py     (requer: pip install reportlab)

COMO EDITAR: todo o conteúdo está nas listas abaixo. Os trechos marcados com pendente(...)
aparecem em vermelho no PDF e DEVEM ser substituídos pela informação real da equipe
(troque pendente("...") por um texto normal) antes da entrega. Depois rode o script de novo.
"""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

SAIDA = Path(__file__).resolve().parents[2] / "Registro_de_Utilizacao_da_IA.pdf"

ROXO = colors.HexColor("#5b21b6")
CLARO = colors.HexColor("#f5f3ff")
BORDA = colors.HexColor("#d9d4ee")


def pendente(texto):
    return f'<font color="#b91c1c"><b>[A PREENCHER: {texto}]</b></font>'


# ----------------------------------------------------------------------------- estilos
base = getSampleStyleSheet()
corpo = ParagraphStyle("corpo", parent=base["BodyText"], fontName="Helvetica", fontSize=10, leading=14)
celula = ParagraphStyle("celula", parent=corpo, fontSize=8.5, leading=11)
celula_cab = ParagraphStyle("celula_cab", parent=celula, fontName="Helvetica-Bold", textColor=colors.white)
h1 = ParagraphStyle("h1", parent=base["Heading1"], fontName="Helvetica-Bold", fontSize=15, textColor=ROXO, spaceBefore=14, spaceAfter=6)
h2 = ParagraphStyle("h2", parent=base["Heading2"], fontName="Helvetica-Bold", fontSize=11.5, textColor=ROXO, spaceBefore=10, spaceAfter=4)
titulo = ParagraphStyle("titulo", parent=base["Title"], fontName="Helvetica-Bold", fontSize=20, textColor=ROXO, alignment=TA_CENTER, spaceAfter=6)
subtitulo = ParagraphStyle("subtitulo", parent=corpo, alignment=TA_CENTER, fontSize=11, textColor=colors.HexColor("#4b4863"))
nota = ParagraphStyle("nota", parent=corpo, fontSize=9, textColor=colors.HexColor("#4b4863"), leftIndent=8)


def p(texto, estilo=corpo):
    return Paragraph(texto, estilo)


def tabela(cabecalho, linhas, larguras):
    dados = [[Paragraph(c, celula_cab) for c in cabecalho]]
    dados += [[Paragraph(c, celula) for c in linha] for linha in linhas]
    t = Table(dados, colWidths=[l * cm for l in larguras], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), ROXO),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDA),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, CLARO]),
        ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return t


def rodape(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#6b6880"))
    canvas.drawString(2 * cm, 1.2 * cm, "Alexia Silva Pereira (2515050005) & Gustavo Paula Cabral (2515050020) | Prof. Jeremias Araújo")
    canvas.drawRightString(A4[0] - 2 * cm, 1.2 * cm, f"Página {doc.page}")
    canvas.restoreState()


# ----------------------------------------------------------------------------- conteúdo
FERRAMENTAS = [
    ["Claude (Anthropic), modelo Claude Sonnet 5.5, em chat com ferramentas de arquivos e terminal",
     "Geração do código-fonte (backend, frontend, banco), dos testes automatizados e da documentação; execução dos testes e verificação por mutação.",
     "Contexto fornecido: PDFs das Fases 1 e 2 e imagem dos requisitos da Fase 3. Nenhum dado real foi enviado; todos os dados do sistema são fictícios (seed)."],
    [pendente("outras ferramentas de IA usadas pela equipe nesta fase, ex.: ChatGPT, Gemini, GitHub Copilot, Cursor; ou escrever 'nenhuma'"),
     pendente("para que foram usadas"), pendente("cuidados adotados")],
]

# Cada interação: (id, objetivo, prompt/contexto, resposta gerada, intervenção humana)
INTERACOES = [
    ["1", "Planejamento da Fase 3",
     "Prompt literal: <i>\"preciso dar continuidade ao projeto e fazer a fase 3, me ajude\"</i>. Anexos: PDF da Fase 1, PDF da Fase 2 e imagem com os requisitos da Macro Entrega 3 (atividades, artefatos obrigatórios e critérios de entrega).",
     "Antes de gerar código, a IA fez duas perguntas de escopo: o que entregar (projeto completo, só backend ou só plano) e o estado do repositório GitHub.",
     "Escolha da equipe: <b>projeto completo</b> e <b>repositório ainda não criado</b>. " + pendente("confirmar ou acrescentar o que a equipe decidiu além disso")],
    ["2", "Backend, banco e regras de negócio",
     "Sem novo prompt: execução da solicitação 1 com a escolha \"projeto completo\", seguindo a arquitetura, o DDL, os endpoints e as regras RF/RN/RNF das Fases 1 e 2.",
     "API Express (rotas, controllers, services, models), migrations PostgreSQL, autenticação com bcrypt + JWT, cálculo de término previsto, cancelamento com auditoria e relatório gerencial.",
     pendente("o que a equipe leu, alterou ou rejeitou no backend")],
    ["3", "Testes automatizados",
     "Sem novo prompt: continuação da solicitação 1. Referência: casos CT01 a CT08 do plano de testes da Fase 2.",
     "80 testes (Jest + Supertest) com banco PostgreSQL real, cobrindo CT01-CT08 e casos extras de regras de negócio e segurança. A IA verificou a sensibilidade dos testes alterando o código de propósito (duas mutações) e confirmando que os testes falharam.",
     pendente("testes que a equipe executou, leu ou acrescentou")],
    ["4", "Frontend",
     "Sem novo prompt: continuação da solicitação 1. Referência: wireframes e diretrizes de usabilidade da Fase 2 (seção 4) e RNF01/RNF07.",
     "Interface React/Vite com login, nova venda (com tela de confirmação e comprovante), vendas e permanências (filtros e cancelamento) e painel gerencial. Validado apenas por compilação; <b>não foi testado em navegador pela IA</b>.",
     pendente("resultado do roteiro manual M1-M11 do TestCasePlan.md e ajustes feitos na interface")],
    ["5", "Documentação e entrega",
     "Sem novo prompt: continuação da solicitação 1. Referência: lista de artefatos obrigatórios e de entrega da Fase 3.",
     "README, TestCasePlan.md, GUIA_GIT.md e este registro. O plano de branches do guia foi corrigido pela própria IA ao notar que a primeira versão ignorava as dependências entre camadas da API.",
     pendente("revisão feita pela equipe nestes documentos")],
]

DECISOES = [
    ["Tabela <b>sessao</b> para logout", "JWT puro sem revogação",
     "O logout (RF12/HU07) precisa invalidar a sessão de fato no servidor.", pendente("Aceita / Alterada")],
    ["Tabela <b>configuracao</b> com o horário de encerramento", "Valor fixo no código",
     "A modalidade livre (RF05/RN04) depende de um horário configurável pelo administrador.", pendente("Aceita / Alterada")],
    ["<b>pagamento.valor &gt;= 0</b> (a Fase 2 dizia &gt; 0)", "Proibir modalidades gratuitas",
     "HU03 aceita preço maior ou igual a zero; uma venda gratuita precisaria de pagamento com valor zero.", pendente("Aceita / Alterada")],
    ["Status ENCERRADA <b>derivado</b> na consulta", "Rotina agendada que atualiza o banco",
     "Evita processo em segundo plano; o valor sempre reflete o horário atual.", pendente("Aceita / Alterada")],
    ["Preço sempre <b>calculado no servidor</b>", "Aceitar o valor enviado pelo cliente",
     "Impede adulteração do valor da venda (RN02, RNF05).", pendente("Aceita / Alterada")],
    ["<b>bcryptjs</b> (JavaScript puro)", "Módulo nativo bcrypt ou Argon2",
     "Evita compilação nativa na instalação; a Fase 2 permitia bcrypt.", pendente("Aceita / Alterada")],
    ["Testes de integração com <b>PostgreSQL real</b>", "Banco simulado em memória",
     "Valida transações, restrições e SQL de verdade.", pendente("Aceita / Alterada")],
    ["Idempotência de venda <b>não implementada</b>", "Cabeçalho Idempotency-Key",
     "Ficou fora por prazo; a interface desabilita o botão durante o envio. Registrado como limitação.", pendente("Aceita / Alterada")],
]

ERROS = [
    ["D01", "O script de seed falhava ao carregar o bcryptjs (o arquivo ficava fora de backend/node_modules).",
     "Ao executar o seed na prática.", "O bcrypt passou a ser injetado pelo script chamador."],
    ["D02", "O id das modalidades era devolvido como texto, e o das vendas como número.",
     "Teste de fumaça com curl.", "Conversão para número no model de modalidades."],
    ["D03", "Os 80 testes passaram de primeira, o que não prova que testam algo.",
     "Desconfiança da própria IA.", "Duas mutações de propósito (duração 61 s/min; relatório contando canceladas) fizeram 3 e 1 testes falharem; código restaurado."],
    ["D04", "O primeiro plano de branches do GUIA_GIT.md propunha branches que não rodariam isoladas.",
     "Revisão do próprio guia.", "Plano refeito em três etapas de backend; calcularTotal movido para utils/dinheiro.js."],
]

REVISAO = [
    [parte, pendente("nome"), pendente("data"), pendente("o que foi conferido, dúvidas e alterações feitas")]
    for parte in [
        "Banco: migrations e seed", "Autenticação e sessão", "Cálculo de término (RN03/RN04)",
        "Vendas, pagamento e cancelamento", "Relatório gerencial", "Frontend", "Testes automatizados",
    ]
]


def montar():
    doc = SimpleDocTemplate(
        str(SAIDA), pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2 * cm,
        title="Registro de Utilização da IA — Fase 3", author="Alexia Silva Pereira e Gustavo Paula Cabral",
    )
    h = []
    h.append(Spacer(1, 1.2 * cm))
    h.append(p("PHASE 3 — MACRO ENTREGA 3", subtitulo))
    h.append(p("Registro de Utilização da IA", titulo))
    h.append(p("Sistema de Gerenciamento — Parque Balão Mágico", subtitulo))
    h.append(Spacer(1, 0.6 * cm))
    h.append(tabela(["Item", "Informação"], [
        ["Integrante 1", "Alexia Silva Pereira — Matrícula 2515050005"],
        ["Integrante 2", "Gustavo Paula Cabral — Matrícula 2515050020"],
        ["Professor", "Jeremias Araújo"],
        ["Data de entrega", "3 de dezembro de 2026"],
        ["Escopo", "Desenvolvimento, integração e garantia da qualidade, com ferramentas de desenvolvimento assistidas por IA"],
    ], [4, 13]))
    h.append(Spacer(1, 0.5 * cm))
    h.append(p(
        "<b>Como ler este documento.</b> Os trechos em <font color=\"#b91c1c\"><b>vermelho</b></font> são campos que só a equipe "
        "pode preencher com informação verdadeira (o que revisou, alterou ou decidiu). O restante descreve o que a IA gerou e como foi verificado.", nota))

    h.append(p("1. Ferramentas de IA utilizadas", h1))
    h.append(tabela(["Ferramenta", "Uso no projeto", "Cuidados e mitigações"], FERRAMENTAS, [4.6, 6.4, 6]))

    h.append(p("2. Como a IA foi usada (processo)", h1))
    h.append(p("O trabalho seguiu as etapas abaixo, alinhadas ao Plano de Utilização de IA da Fase 1 (seção 5.2):"))
    for item in [
        "<b>Contexto:</b> entrega dos documentos das Fases 1 e 2 e dos requisitos da Fase 3, para que a IA trabalhasse sobre decisões já tomadas pela equipe.",
        "<b>Decomposição:</b> o problema foi dividido em cinco tarefas menores: (1) backend, banco, autenticação, modalidades, vendas e relatórios; (2) testes automatizados; (3) frontend; (4) documentos; (5) verificação e empacotamento.",
        "<b>Orientação do agente:</b> a IA executou cada tarefa em ordem, rodando comandos reais (migrations, seed, testes, build, chamadas à API) em vez de apenas descrever o resultado.",
        "<b>Verificação:</b> testes automatizados, teste de fumaça com a API em execução, mutações de propósito e correção dos defeitos encontrados (seção 5).",
        "<b>Revisão humana:</b> leitura, execução e validação do código pela equipe, registradas na seção 6.",
    ]:
        h.append(p("• " + item))

    h.append(p("3. Registro de interações", h1))
    h.append(tabela(["#", "Objetivo", "Prompt / contexto", "Resposta gerada", "Intervenção humana"],
                    [[a, b, c, d, e] for a, b, c, d, e in INTERACOES], [0.7, 2.9, 4.6, 5.1, 3.7]))

    h.append(p("4. Decisões técnicas tomadas durante a geração", h1))
    h.append(p("A IA tomou as decisões abaixo ao implementar. Cada uma precisa ser ratificada ou alterada pela equipe, que mantém a responsabilidade integral pelas decisões de projeto.", corpo))
    h.append(Spacer(1, 4))
    h.append(tabela(["Decisão", "Alternativa", "Justificativa", "Validação da equipe"], DECISOES, [4.6, 3.3, 6.2, 2.9]))

    h.append(p("5. Erros e inconsistências identificados e corrigidos", h1))
    h.append(tabela(["ID", "Problema", "Como foi encontrado", "Correção"], ERROS, [1, 6.2, 3.6, 6.2]))
    h.append(Spacer(1, 6))
    h.append(p("<b>Riscos conhecidos da saída da IA que merecem atenção da equipe:</b> o frontend nunca foi aberto em um navegador pela IA; "
               "o requisito de desempenho (RNF02) não foi medido; segredos de exemplo (JWT_SECRET, senhas do seed) existem só para desenvolvimento e "
               "devem ser trocados fora dele.", corpo))

    h.append(p("6. Revisão e validação humana do código gerado", h1))
    h.append(p("Preencher uma linha por parte revisada, com o nome de quem leu e executou o código, a data e o resultado.", corpo))
    h.append(Spacer(1, 4))
    h.append(tabela(["Parte revisada", "Revisor", "Data", "Observações e alterações"], REVISAO, [4.4, 2.8, 2.2, 7.6]))

    h.append(p("7. Ética, privacidade e limitações", h1))
    for item in [
        "Nenhum dado pessoal real, credencial ou dado de criança foi enviado à IA; usuários, senhas e vendas do sistema são fictícios.",
        "A IA pode gerar código incorreto ou vulnerável. Por isso a saída foi tratada como proposta: testada, executada e revisada antes de ser aceita.",
        "A equipe é responsável pelo que entrega e deve ser capaz de explicar cada parte do código ao professor.",
    ]:
        h.append(p("• " + item))

    doc.build(h, onFirstPage=rodape, onLaterPages=rodape)
    print(f"Gerado: {SAIDA}")


if __name__ == "__main__":
    montar()
