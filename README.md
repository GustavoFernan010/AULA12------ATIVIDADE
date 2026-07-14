# Agente Comercial

Agente de atendimento em JavaScript (Node.js + Express) que ajuda a:
- Redigir e revisar e-mails para clientes.
- Melhorar a comunicação comercial (cotações, negociação, follow-up).
- Apoiar decisões comerciais (prós, contras e recomendação).

Projeto acadêmico (SENAI) — agente de atendimento com IA.

## Stack

- **Backend:** Node.js + Express
- **Frontend:** HTML, CSS e JavaScript puro (sem framework)
- **IA:** API da Anthropic (modelo Claude), chamada apenas pelo backend
- **Hospedagem:** Render (Web Service)
- **Versionamento:** GitHub

A chave da API nunca fica no navegador — o front-end fala só com `/api/chat`
no próprio servidor, e é o servidor que conversa com a Anthropic usando a
chave guardada em variável de ambiente. Isso evita expor a chave publicamente.

## Rodando localmente

```bash
npm install
cp .env.example .env
# edite o .env e coloque sua ANTHROPIC_API_KEY
npm start
```

Acesse `http://localhost:3000`.

## Subindo para o GitHub

```bash
git init
git add .
git commit -m "agente comercial - versao inicial"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/agente-comercial.git
git push -u origin main
```

O `.gitignore` já impede que o `.env` (com a chave) suba junto.

## Deploy no Render

1. Crie uma conta em https://render.com e conecte sua conta do GitHub.
2. Clique em **New +** → **Web Service** e selecione o repositório `agente-comercial`.
3. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
4. Em **Environment Variables**, adicione:
   - `ANTHROPIC_API_KEY` = sua chave da Anthropic
5. Clique em **Create Web Service**. O Render gera uma URL pública
   (ex: `https://agente-comercial.onrender.com`) — é essa URL que você
   usa para mostrar a ferramenta funcionando e tirar o print do slide.

## Estrutura do projeto

```
agente-comercial/
├── server.js          # servidor Express + rota /api/chat (protege a chave)
├── package.json
├── .env.example
├── .gitignore
└── public/
    ├── index.html      # interface do chat
    ├── style.css        # identidade visual (console de despacho)
    └── script.js        # lógica do chat no navegador
```

## Onde mais este agente pode ser útil

- Triagem inicial de atendimento a clientes antes de escalar para um humano.
- Padronizar o tom de comunicação de uma equipe comercial inteira.
- Apoiar novos analistas comerciais na redação de propostas e respostas.
- Adaptável para outras áreas trocando apenas o prompt de sistema em
  `server.js` (ex: atendimento de suporte, RH, financeiro).
