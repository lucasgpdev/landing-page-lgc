// ===== CONFIGURAÇÃO =====
// Cole aqui a URL do App da Web gerada no Google Apps Script (veja LEIA-ME.txt).
// Enquanto estiver vazia, a página funciona em MODO TESTE (mostra os dados no console).
const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbzaCp00350SSk---9YcsgLGtlpn3BYWsGtsafqPRDl6ES94jIcnivv-fThEUVUjR_8P2Q/exec";

// ===== Captcha de soma simples =====
const a = Math.floor(Math.random() * 9) + 1;
const b = Math.floor(Math.random() * 9) + 1;
document.getElementById("pergunta").textContent = `Quanto é ${a} + ${b}?`;

// ===== Máscara de WhatsApp: (00) 00000-0000 =====
const campoWhats = document.getElementById("whatsapp");
campoWhats.addEventListener("input", () => {
  let v = campoWhats.value.replace(/\D/g, "").slice(0, 11);
  if (v.length > 6) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
  else if (v.length > 0) v = `(${v}`;
  campoWhats.value = v;
});

// ===== Envio do formulário =====
const form = document.getElementById("form-lead");
const erro = document.getElementById("erro");
const btn = document.getElementById("btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  erro.textContent = "";

  const nome = document.getElementById("nome").value.trim();
  const whatsapp = campoWhats.value.trim();
  const email = document.getElementById("email").value.trim();
  const honeypot = document.getElementById("site").value;
  const resposta = Number(document.getElementById("captcha").value);
  const aceite = document.getElementById("aceite").checked;

  // 1. Honeypot: se veio preenchido, é robô. Finge sucesso e não envia nada.
  if (honeypot) { mostrarSucesso(); return; }

  // 2. Validações
  if (nome.length < 2) return mostrarErro("Informe seu nome.");
  if (whatsapp.replace(/\D/g, "").length < 10) return mostrarErro("Informe seu WhatsApp com DDD.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return mostrarErro("E-mail inválido.");
  if (resposta !== a + b) return mostrarErro("A soma está incorreta. Tente novamente.");
  if (!aceite) return mostrarErro("Você precisa aceitar para receber o e-book.");

  const dados = { nome, whatsapp, email, origem: "Landing page e-book Tênis Perfeito" };

  // 3. Envio
  btn.disabled = true;
  btn.textContent = "Enviando...";

  try {
    if (!URL_APPS_SCRIPT) {
      console.log("MODO TESTE — dados que seriam enviados:", dados);
      await new Promise(r => setTimeout(r, 800));
    } else {
      await fetch(URL_APPS_SCRIPT, {
        method: "POST",
        mode: "no-cors", // o Google redireciona a resposta; sem isso o navegador bloqueia
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // evita bloqueio de CORS
        body: JSON.stringify(dados)
      });
    }
    mostrarSucesso();
  } catch (err) {
    console.error(err);
    mostrarErro("Não foi possível enviar. Verifique sua conexão e tente de novo.");
    btn.disabled = false;
    btn.textContent = "Quero meu e-book";
  }
});

function mostrarErro(msg) { erro.textContent = msg; }
function mostrarSucesso() {
  form.style.display = "none";
  document.getElementById("sucesso").style.display = "block";
  document.getElementById("formulario").scrollIntoView({ behavior: "smooth", block: "center" });
}
