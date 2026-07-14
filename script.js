const chatLog = document.getElementById("chat-log");
const composer = document.getElementById("composer");
const input = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");
const statusIndicator = document.getElementById("status-indicator");

// Histórico enviado à API a cada requisição (o backend não guarda estado).
const history = [];

let ticketCounter = 1;

function nextTicketId() {
  ticketCounter += 1;
  return `MANIFESTO Nº ${String(ticketCounter).padStart(4, "0")}`;
}

function renderMessage({ role, text, pending = false, error = false }) {
  const ticket = document.createElement("div");
  ticket.className = `ticket ticket--${role === "user" ? "user" : "agent"}`;
  if (pending) ticket.classList.add("ticket--pending");
  if (error) ticket.classList.add("ticket--error");

  const meta = document.createElement("div");
  meta.className = "ticket__meta";

  const from = document.createElement("span");
  from.className = "ticket__from";
  from.textContent = role === "user" ? "VOCÊ" : "AGENTE";

  const id = document.createElement("span");
  id.className = "ticket__id";
  id.textContent = nextTicketId();

  meta.append(from, id);

  const body = document.createElement("p");
  body.className = "ticket__body";
  body.textContent = text;

  ticket.append(meta, body);
  chatLog.appendChild(ticket);
  chatLog.scrollTop = chatLog.scrollHeight;

  return ticket;
}

function setBusy(isBusy) {
  sendButton.disabled = isBusy;
  input.disabled = isBusy;
  statusIndicator.classList.toggle("deck__status--busy", isBusy);
  statusIndicator.querySelector(".deck__status-text").textContent = isBusy
    ? "processando"
    : "operando";
}

async function sendMessage(text) {
  history.push({ role: "user", content: text });
  renderMessage({ role: "user", text });

  const pendingTicket = renderMessage({
    role: "agent",
    text: "analisando...",
    pending: true,
  });

  setBusy(true);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Falha ao obter resposta do agente.");
    }

    pendingTicket.remove();
    history.push({ role: "assistant", content: data.reply });
    renderMessage({ role: "agent", text: data.reply });
  } catch (err) {
    pendingTicket.remove();
    renderMessage({
      role: "agent",
      text: err.message || "Não foi possível falar com o agente agora.",
      error: true,
    });
  } finally {
    setBusy(false);
  }
}

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  sendMessage(text);
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    composer.requestSubmit();
  }
});
