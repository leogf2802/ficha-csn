# Como usar este pacote com o GitHub Copilot

O pacote serve para o Copilot criar uma versão mais divertida da Ficha de Maturidade CSN sem quebrar o que já funciona: as 32 perguntas, o cálculo e a coleta de respostas no Netlify.

## O que tem aqui

```
ficha-csn-copilot/
├── .github/copilot-instructions.md   regras fixas — o Copilot carrega sozinho
├── PROMPT_COPILOT.md                 briefing criativo — é este que você cola no chat
├── COMO_USAR.md                      este arquivo
├── contrato/formulario-netlify.html  formulário oculto do Netlify, que não pode mudar
├── referencia/logica-referencia.js   lógica da versão em produção, usada como referência
└── site/                             a pasta que vai para o ar
    ├── _headers
    ├── assets/fonts/  (Inter)
    ├── assets/img/fundo.jpg
    └── dados/ficha-csn.json          todo o conteúdo da ficha
```

O Copilot cria `site/index.html`, `site/styles.css` e `site/app.js`.

## Passo a passo no VS Code

1. Descompacte o pacote e abra a pasta `ficha-csn-copilot` com **File › Open Folder**. Abra a pasta inteira, não um arquivo, para o Copilot enxergar as regras.
2. Abra o Copilot Chat e escolha o modo **Agent**. Use o modelo mais capaz que tiver disponível.
3. Abra `PROMPT_COPILOT.md`, copie o conteúdo inteiro, cole no chat e envie.
4. Confira se a resposta cita `.github/copilot-instructions.md` entre as referências usadas. Se não citar, mande no chat: "Leia e siga `.github/copilot-instructions.md`".
5. O Copilot vai primeiro propor um plano e esperar. Leia, peça ajustes se quiser, e aprove.
6. Quando ele terminar, rode no terminal do VS Code:
   ```
   npx serve site
   ```
   Abra `http://localhost:3000/?demo=1` para ver o fluxo com respostas aleatórias, sem envio. Depois abra `http://localhost:3000/?ev=teste&t=B` e responda você mesmo.
7. Peça ao Copilot para percorrer a lista de aceite do final do `PROMPT_COPILOT.md` e confira você também os três itens que mais quebram:
   - o formulário oculto em `site/index.html` é idêntico ao de `contrato/formulario-netlify.html`;
   - no DevTools, aba Network, o envio mostra `form-name=maturidade-csn` e os nomes de campo do contrato;
   - nenhuma requisição sai para outro domínio.

No Visual Studio 2022 o fluxo é o mesmo pelo Copilot Chat. Ele também lê `.github/copilot-instructions.md` quando esse recurso está ativo nas opções do Copilot.

## Publicar

Arraste **só a pasta `site/`** para https://app.netlify.com/projects/ficha-maturidade-csn/deploys. Não arraste a pasta do pacote inteiro: `referencia/`, `contrato/` e os arquivos `.md` não devem ir para o ar.

Como o contrato do formulário não muda, a coleta continua no mesmo formulário `maturidade-csn` e o CSV mantém as mesmas colunas.

Depois de publicar, faça um envio de teste real com `?ev=teste` e confira na aba **Forms** do projeto. Apague o teste em seguida.

## Se algo der errado

- **O envio diz que foi, mas nada aparece no Netlify:** quase sempre é um campo renomeado ou o formulário oculto alterado. Compare `site/index.html` com o contrato. Confira também a lista de spam do formulário no Netlify.
- **A página abre sem perguntas:** o `fetch` do JSON falha quando a página é aberta direto do disco (`file://`). Use sempre `npx serve site` para testar.
- **O Copilot quer instalar framework ou biblioteca:** recuse e aponte a seção 6 das regras.
- **O Copilot mudou texto de pergunta:** peça para restaurar a partir de `site/dados/ficha-csn.json`.
