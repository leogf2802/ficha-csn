Você vai criar uma nova versão, muito mais divertida, da página onde clientes Enterprise da Cisco respondem a Ficha de Maturidade Cisco Secure Networking (CSN). As regras fixas do projeto estão em `.github/copilot-instructions.md`. Leia esse arquivo antes de qualquer coisa e siga-o em todas as decisões.

Arquivos que você deve ler primeiro:
- `.github/copilot-instructions.md` — regras que não podem ser quebradas
- `site/dados/ficha-csn.json` — todo o conteúdo (32 dimensões, níveis, percepção, faixas, opções)
- `contrato/formulario-netlify.html` — formulário oculto do Netlify, para colar sem alterar
- `referencia/logica-referencia.js` — lógica da versão em produção (cálculo, envio, parâmetros e salvamento), com o mapeamento de nomes para o JSON novo no topo; reaproveite o comportamento

## Quem vai usar

Líderes e engenheiros de redes e de segurança de grandes empresas brasileiras. Eles respondem num workshop presencial, em notebook ou celular, ou em casa antes de uma sessão com a Cisco. São técnicos, conhecem CLI e topologia de rede, e não têm paciência para formulário burocrático. O preenchimento leva cerca de 35 minutos, então a experiência precisa dar ritmo e sensação de progresso. Ao mesmo tempo, a resposta precisa ser honesta: a pessoa marca a realidade de hoje, não a de amanhã.

Todo o texto da interface é em português do Brasil.

## Conceito: "Monte a sua rede segura"

A pessoa não preenche um formulário: ela liga, zona por zona, a topologia de uma rede. Cada uma das 32 respostas acende uma porta e faz um pacote percorrer um enlace. Cada conjunto concluído coloca uma zona da rede "online".

As cinco zonas correspondem aos cinco conjuntos do JSON:

| Conjunto | Zona na topologia | Ícone (SVG genérico) | Conquista ao concluir |
|---|---|---|---|
| 1. Confiar na Infraestrutura | Camada física: switch, access point, roteador | switch com portas, AP, roteador | Trust Anchor |
| 2. Identificar e Autorizar | Portão de identidade | crachá com escudo | Guardião da Identidade |
| 3. Segmentar e Proteger | Segmentos coloridos entre grupos | blocos coloridos com etiquetas | Mestre da Microssegmentação |
| 4. Detectar e Responder | Centro de detecção | radar | Caçador de Ameaças |
| 5. Gestão Unificada e Operação Agêntica | Console na nuvem com um agente | nuvem com painel e um robô simples | Piloto AgenticOps |

As conquistas premiam **terminar** a zona, nunca a nota. Ganha a conquista quem responde todas as dimensões do conjunto, seja qual for o nível.

## Telas, em ordem

**1. Boot (abertura).** Um terminal escuro digita, linha a linha, uma sequência curta:

```
Booting Secure Networking Assessment...
  Trust anchor ......... verified
  Image signature ...... valid
  32 dimensões ......... carregadas
Pronto. Pressione Enter para começar.
```

A animação dura no máximo 4 segundos e pode ser pulada com qualquer tecla ou toque. Com `prefers-reduced-motion`, o texto aparece inteiro de uma vez. Abaixo do terminal vêm o título "Onde a sua rede está hoje", as etiquetas de evento, trilho e time (dos parâmetros da URL) e os quatro avisos da versão atual: tempo, sigilo, como responder e interrupção.

**2. Identificação.** Campos de empresa (obrigatório), nome e cargo, e-mail e área, apresentados como a "configuração inicial do equipamento", com rótulos claros. Ninguém deve ter dúvida do que preencher. Sem empresa, não avança.

**3. As 32 perguntas, uma por tela.**
- No topo fica um **painel frontal de switch com 32 portas**, agrupadas em 5 blocos (8, 6, 6, 4 e 8 portas, um bloco por conjunto). A porta da pergunta atual pisca; a respondida fica acesa, com intensidade proporcional ao nível (1 fraca, 4 forte). Clicar numa porta acesa volta para aquela pergunta. No celular, o painel quebra em 2 fileiras de 16.
- Ao lado (no desktop) ou recolhida acima (no celular) fica a **topologia** em SVG com as 5 zonas. A zona atual fica em destaque, e as concluídas aparecem acesas e ligadas por enlaces.
- A pergunta mostra o pilar e o conjunto, o número e o nome da dimensão, a etiqueta (quando houver) e a regra de resposta.
- Os 4 níveis aparecem como 4 cartões grandes. Cada cartão traz um indicador de sinal com 1 a 4 barras, o número e o nome do nível, e o texto completo do JSON. Ao escolher, um pacote animado sai do cartão e corre até a porta correspondente do painel, a porta acende, e a próxima pergunta entra. A transição inteira leva menos de 400 ms.
- Ao terminar um conjunto, mostre por 1,5 segundo, ou até um clique, um cartão "Zona online" com o ícone da zona e a conquista desbloqueada. Não mostre a média aqui: ver a nota no meio do caminho influencia as respostas seguintes. As médias só aparecem no painel final. Depois a próxima zona começa.

**4. Briefing de ameaças (percepção).** As 5 perguntas de percepção, com cara de briefing de inteligência e opções em chips. Deixe claro que esta parte não tem nota.

**5. Prioridades e envio.** As três lacunas mais críticas, driver regulatório, horizonte de orçamento, interesse na avaliação de 3 horas, participantes e observações. A caixa de autorização tem o texto exato das regras. O botão diz "Transmitir para a equipe Cisco" quando a autorização está marcada e "Ver resultado" quando não está.

**6. Painel de resultado.** Um painel no estilo "health dashboard" de assurance:
- a média geral em destaque e o nome da faixa;
- os 5 conjuntos como medidores de 1 a 4, com a média em número;
- na topologia, o ponto de entrada destacado como "Comece por aqui", junto com o texto de foco da faixa;
- as 5 conquistas obtidas;
- o status do envio. Em caso de sucesso, mostre "ACK recebido · respostas entregues à equipe do workshop" com data e hora. Em caso de falha, mostre a mensagem de erro, a opção de tentar de novo e os botões "Copiar resumo" e "Baixar resumo";
- os botões "Copiar resumo", "Baixar resumo", "Imprimir" e "Recomeçar". A impressão sai em fundo branco, com os números legíveis.

## Toques de diversão (sem atrapalhar a resposta)

- Atalhos: 1 a 4 respondem, ← e → navegam, `?` abre uma ajuda curta com os atalhos.
- Um contador discreto "32 portas · N up" no painel.
- Na tela de boot, se a pessoa digitar `show version` antes de Enter, o terminal responde com uma linha divertida, por exemplo "Secure Networking Assessment, Version 32.0, uptime: 0 dias, 35 minutos estimados". É opcional e não pode ser obrigatório para avançar.
- Microcópias leves de rede nas transições, sem exagero e nunca no texto das perguntas. Por exemplo: "Enlace estabelecido", "Zona 3 convergiu".
- Sem som.

## Visual

Escuro, técnico e limpo, coerente com os slides do workshop: a paleta e a fonte estão nas regras e o fundo é `assets/img/fundo.jpg`. Os cartões ficam sobre superfícies semitransparentes, para o fundo aparecer sem prejudicar a leitura. O texto das perguntas tem prioridade sobre qualquer efeito.

## Como trabalhar

1. Leia os quatro arquivos listados no começo. São curtos: leia cada um de uma vez, sem paginar.
2. Antes de escrever código, me mostre um plano curto: arquivos que vai criar, estrutura do estado em JavaScript e como vai montar o painel de 32 portas e a topologia. Espere minha aprovação.
3. Crie `site/index.html` (com o formulário do contrato colado sem alteração), `site/styles.css` e `site/app.js`. Não altere `site/dados/`, `site/assets/` nem `site/_headers`.
4. Suba um servidor local com `npx serve site` e confira o fluxo inteiro com `?demo=1` e depois sem ele.
5. Percorra a lista de aceite abaixo e me diga, item por item, o que verificou.

## Lista de aceite

- [ ] As 32 dimensões aparecem com o texto idêntico ao JSON, na ordem certa
- [ ] O formulário oculto de `contrato/formulario-netlify.html` está em `site/index.html`, sem nenhuma alteração
- [ ] O corpo do envio tem `form-name=maturidade-csn`, `bot-field` vazio e exatamente os nomes de campo do contrato, com os formatos da tabela das regras
- [ ] Médias, faixa e ponto de entrada batem com a referência para o mesmo conjunto de respostas (teste com todas as notas 2; depois com o conjunto 4 em 1 e o resto em 3)
- [ ] Nada é enviado sem a autorização marcada; empresa é obrigatória
- [ ] `?demo=1` mostra a faixa de aviso e nunca chama o envio
- [ ] Parâmetros `ev`, `t` e `time` aparecem como etiquetas e vão no envio
- [ ] Fechar e reabrir a página retoma de onde parou
- [ ] Nenhuma requisição a outro domínio (confira na aba Network)
- [ ] Funciona só com teclado; com `prefers-reduced-motion`, sem animação e completo
- [ ] Em 360 px de largura, sem rolagem horizontal e com o painel de portas em 2 fileiras
- [ ] Peso total de `site/` abaixo de 400 KB
- [ ] Nenhum logotipo Cisco desenhado ou recriado
