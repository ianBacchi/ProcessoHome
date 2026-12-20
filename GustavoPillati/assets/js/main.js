// TROQUE AQUI pelo WhatsApp da empresa: 55 + DDD + número, só dígitos.
const WHATSAPP = "554187365391";

const configurado = !/^55410+$/.test(WHATSAPP);
const linkWhats = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

document.documentElement.classList.remove("no-js");

// Menu no celular
const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");
const fecharMenu = () => {
  nav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
};
menuBtn.addEventListener("click", () => {
  const aberto = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(aberto));
});
nav.addEventListener("click", (e) => { if (e.target.closest("a")) fecharMenu(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharMenu(); });

// Links de WhatsApp: sem número configurado, levam ao formulário
if (configurado) {
  document.querySelectorAll("[data-whats]").forEach((a) => {
    a.href = linkWhats(a.dataset.whats);
    a.target = "_blank";
    a.rel = "noopener";
  });
}

// Formulário: monta a mensagem e abre o WhatsApp
const form = document.querySelector("#orcamento-form");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const dados = new FormData(form);
  const itens = dados.getAll("servico");
  const status = form.querySelector(".status");

  if (!itens.length) {
    status.textContent = "Marque pelo menos um serviço.";
    return;
  }
  if (!configurado) {
    status.textContent = "O WhatsApp da empresa ainda não foi configurado (arquivo assets/js/main.js).";
    return;
  }

  status.textContent = "";
  const linhas = [
    "Olá! Quero um orçamento.",
    `Nome: ${dados.get("nome")}`,
    `Bairro: ${dados.get("bairro")}`,
    `Imóvel: ${dados.get("imovel")}`,
    `Serviço: ${itens.join(", ")}`,
  ];
  if (dados.get("detalhes")) linhas.push(`Detalhes: ${dados.get("detalhes")}`);
  window.open(linkWhats(linhas.join("\n")), "_blank", "noopener");
});
