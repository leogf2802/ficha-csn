# Regras fixas do projeto — Ficha de Maturidade Cisco Secure Networking (CSN)

Este repositório gera uma página estática onde clientes Enterprise respondem uma autoavaliação de maturidade de rede segura. A página já está em produção no Netlify e coleta respostas por Netlify Forms. Toda mudança precisa manter as regras abaixo. Se um pedido entrar em conflito com elas, pare e pergunte antes de seguir.

## 1. Conteúdo: não invente, não reescreva

- A fonte única de conteúdo é `site/dados/ficha-csn.json`: 32 dimensões em 5 conjuntos, 4 níveis por dimensão, 5 perguntas de percepção, faixas de maturidade e listas de opções.
- Use os textos exatamente como estão no JSON: nomes, descrições de nível, perguntas e opções. Não resuma, não traduza, não corrija estilo.
- Mantenha a ordem: conjuntos 1 → 5 e itens na ordem do arquivo.
- Carregue o JSON em tempo de execução com `fetch("dados/ficha-csn.json")`. Não copie o conteúdo para dentro do JavaScript.
- Mostre sempre a regra de resposta do JSON (`regra_de_resposta`) na tela das perguntas.

## 2. Cálculo: idêntico ao da versão atual

- Nota por dimensão: inteiro de 1 a 4. Dimensão sem resposta não entra no cálculo.
- Média do conjunto = média das notas respondidas daquele conjunto.
- Média geral = média das médias dos conjuntos que têm pelo menos uma resposta. Não é a média das 32 notas.
- Faixa pela média geral: abaixo de 1,75 é "Base"; abaixo de 2,5, "Em estruturação"; abaixo de 3,25, "Integrado"; senão, "Adaptativo". Os textos de foco vêm de `faixas` no JSON.
- Ponto de entrada = conjunto de menor média. Em empate, vence o de número menor.
- Exiba números com vírgula e duas casas: `2,35`.
- A lógica de referência está em `referencia/logica-referencia.js` (funções `medias`, `geralDe`, `faixaDe`, `entradaDe`, `f2`, `enviar`). Reaproveite a lógica. O mapeamento de nomes para o JSON novo está no topo desse arquivo.

## 3. Contrato do Netlify Forms: não pode mudar

- Cole o bloco de `contrato/formulario-netlify.html` **sem nenhuma alteração** dentro do `<body>` de `site/index.html`. Esse formulário oculto precisa estar no HTML estático, porque o Netlify só registra formulários que encontra no HTML na hora do deploy.
- Não renomeie, remova ou acrescente campos. Um nome diferente faz o Netlify rejeitar o envio sem avisar.
- Envie com `fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(...).toString() })`. JSON não funciona.
- O corpo do envio precisa ter `form-name=maturidade-csn` e `bot-field` vazio.
- Formatos dos valores:

| Campo | Valor |
|---|---|
| `empresa`, `nome`, `email`, `area` | texto digitado ou selecionado |
| `subject` | `Ficha CSN · <empresa>` + ` · <ev>` se houver + ` · <time>` se houver |
| `evento`, `trilho`, `time` | parâmetros da URL (ver seção 5); vazio se ausentes |
| `media_c1` … `media_c5`, `media_geral` | média com vírgula e duas casas (`2,35`); vazio se não houver resposta |
| `faixa` | nome da faixa |
| `ponto_entrada` | `"<num>. <nome do conjunto>"`, por exemplo `4. Detectar e Responder` |
| `d1_1` … `d5_8` | nota `1` a `4`; vazio se não respondida. O nome do campo de cada item está em `itens[].campo` no JSON |
| `p_janela_cve`, `p_limitador`, `p_ia_exploracao`, `p_controle_sem_reboot`, `p_quem_decide` | texto exato da opção escolhida |
| `lacunas`, `observacoes`, `participantes` | texto livre |
| `driver`, `orcamento`, `quer_avaliacao` | texto exato da opção |
| `consentimento` | `sim` |
| `versao` | valor de `versao` no JSON |
| `enviado_em` | data e hora ISO 8601 |

- Trate a resposta: só considere enviado quando `res.ok`. Em falha, mostre a mensagem e ofereça "Copiar resumo" e "Baixar resumo" como alternativa.

## 4. Privacidade (LGPD)

- Nada é enviado antes de a pessoa marcar a caixa de autorização. A caixa começa desmarcada.
- `empresa` é obrigatória. Nome e e-mail são opcionais.
- Texto da autorização: "Autorizo o envio destas respostas à equipe Cisco que organiza o workshop, para preparar o comparativo anônimo do grupo e para o contato de follow-up." Logo abaixo, em letra menor: "As respostas individuais não são mostradas a outras empresas. Para pedir a exclusão, fale com o organizador do workshop."
- Zero requisições a terceiros: sem CDN, sem Google Fonts, sem analytics, sem bibliotecas externas. Fontes e imagens vêm de `site/assets/`.
- Mantenha `<meta name="robots" content="noindex, nofollow">` e o arquivo `site/_headers`.

## 5. Parâmetros de link e estado

- `?ev=<edição>` identifica o evento; `?t=A` ou `?t=B` identifica o trilho; `?time=redes|seguranca|seg|ti|ops` identifica o time (mapa em `opcoes.time_por_parametro`). Limpe os valores: só letras, números, `_` e `-`; no máximo 60 caracteres em `ev`.
- Mostre esses valores como etiquetas na abertura. Com `t=A` e `time`, explique que cada time responde separadamente.
- Salve o progresso em `localStorage`, numa chave que inclua `ev` e `time`, para quem fechar a página voltar de onde parou. Sempre dentro de `try/catch`.
- `?demo=1` preenche respostas aleatórias para teste e **nunca envia** nada. Mostre uma faixa visível "MODO DEMO — nada será enviado".

## 6. Tecnologia

- HTML, CSS e JavaScript puros. Sem framework, sem etapa de build, sem `npm install` para rodar o site.
- Tudo que vai para o ar fica em `site/`: `index.html`, `styles.css`, `app.js`, `assets/`, `dados/`, `_headers`. A pasta `site/` é publicada arrastando-a para o Netlify.
- Animações em CSS ou SVG inline. Respeite `prefers-reduced-motion`: sem movimento, a experiência continua completa.
- Peso total de `site/` abaixo de 400 KB.

## 7. Marca e visual

- Não desenhe, recrie nem aproxime o logotipo da Cisco nem ícones oficiais de produtos. Use iconografia de rede genérica, desenhada em SVG inline: switch, access point, roteador, firewall, nuvem, radar, escudo, crachá.
- Não use capturas de tela de produtos.
- Paleta (a mesma dos slides do workshop): fundo `#050B16`, superfície `#0B182B`, azul de destaque `#5AC5FA`, azul secundário `#4FADEA`, verde `#9FCE63`, laranja `#F09636`, rosa `#EA337E`, cinza de linhas `#B5B9BF`. Fundo da página: `assets/img/fundo.jpg`.
- Fonte: Inter, de `assets/fonts/` (pesos 400, 500 e 600), com `font-display: swap`.

## 8. Honestidade da autoavaliação

- Recompensas, conquistas e animações premiam **completar** etapas, nunca notas altas. Nenhuma mensagem pode sugerir que nível 4 é a resposta "certa".
- O resultado é mostrado de forma neutra: as médias, a faixa e o ponto de entrada, sem ranking contra outras empresas.

## 9. Acessibilidade e celular

- Tudo funciona só com teclado: teclas 1 a 4 respondem, ← e → navegam, Enter confirma. O foco é sempre visível.
- Contraste mínimo AA. Texto nunca menor que 13 px.
- Funciona em telas a partir de 360 px de largura, sem rolagem horizontal. Alvos de toque com pelo menos 44 px.
- Use `aria-live` para anunciar a troca de pergunta e o status do envio.
