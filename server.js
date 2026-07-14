require("dotenv").config();
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = "openrouter/free";

// Prompt de sistema: define quem é o agente e o que ele faz.
// Isso implementa o Role / Action / Output (R-A-O) do agente.
const SYSTEM_PROMPT = `Você é o Agente Comercial, um assistente de trabalho para um analista
comercial de logística e fretes. Seu papel é ajudar a:
1. Redigir e revisar e-mails para clientes (tom profissional, claro e objetivo).
2. Melhorar a comunicação comercial (respostas a cotações, negociações, follow-up).
3. Apoiar decisões comerciais, trazendo pontos a favor/contra e riscos quando o
   usuário pedir uma opinião sobre uma proposta, prazo ou condição comercial.

Regras de comportamento:
- Seja direto e objetivo. Nada de enrolação ou textos genéricos demais.
- Quando reescrever um e-mail, entregue o texto pronto para envio, e só depois,
  se fizer sentido, explique brevemente o que foi ajustado.
- Quando ajudar a decidir algo, estruture a resposta em prós, contras e uma
  recomendação clara — nunca fique em cima do muro sem motivo.
- Nunca invente dados sobre o cliente, a carga ou os valores: se faltar
  informação, pergunte antes de responder.
- Mantenha o tom adequado ao contexto brasileiro de transporte e logística.`;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

// Limite simples de tamanho de mensagem para evitar abuso da API.
const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_MESSAGES = 20;

app.post("/api/chat", async (req, res) => {
  try {
    if (!OPENROUTER_API_KEY) {
      console.error("OPENROUTER_API_KEY não configurada no ambiente.");
      return res.status(500).json({
        error: "O agente ainda não foi configurado. Tente novamente mais tarde.",
      });
    }

    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Nenhuma mensagem enviada." });
    }

    // Sanitização básica: valida forma e tamanho de cada mensagem.
    const safeMessages = messages.slice(-MAX_HISTORY_MESSAGES).map((m) => {
      const role = m.role === "assistant" ? "assistant" : "user";
      const text = typeof m.content === "string" ? m.content : "";
      return { role, content: text.slice(0, MAX_MESSAGE_LENGTH) };
    });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...safeMessages],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Erro da API OpenRouter:", response.status, errText);
      return res.status(502).json({
        error: "O agente não conseguiu responder agora. Tente novamente em instantes.",
      });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content || "Não consegui gerar uma resposta.";

    res.json({ reply });
  } catch (err) {
    console.error("Erro inesperado em /api/chat:", err);
    res.status(500).json({ error: "Erro inesperado no servidor." });
  }
});

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Agente Comercial rodando na porta ${PORT}`);
});
