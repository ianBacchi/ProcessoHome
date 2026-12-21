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

// ---------- Movimento ----------
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const temIO = "IntersectionObserver" in window;
const header = document.querySelector(".header");
const hero = document.querySelector(".hero");
const heroFoto = hero?.querySelector(".ph");
const flutuante = document.querySelector(".float");

// Revelação ao rolar, com escalonamento dentro de cada grupo
if (!reduzir && temIO) {
  const alvos = new Map();
  const marcar = (el, i = 0, passo = 0) => { if (!alvos.has(el)) alvos.set(el, Math.min(i * passo, 480)); };
  const grupo = (seletor, passo) =>
    document.querySelectorAll(seletor).forEach((pai) => [...pai.children].forEach((el, i) => marcar(el, i, passo)));

  // Cabeçalhos de seção: rótulo, título, texto
  grupo("main section:not(.hero) .head, .split > div:first-child, .faq > div:first-child, .quote > div:first-child", 100);
  // Coleções
  grupo(".cards", 110);
  grupo(".tiles", 70);
  grupo(".steps", 110);
  grupo(".chips", 35);
  grupo(".faq > div:last-child", 70);
  grupo(".footer .wrap", 90);
  // Blocos soltos
  document.querySelectorAll(".note, #orcamento-form").forEach((el) => marcar(el, 1, 150));

  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -6% 0px" });

  // Mede antes de esconder: o que já está na tela não pisca
  const lista = [...alvos];
  const naTela = lista.map(([el]) => {
    const r = el.getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  });
  lista.forEach(([el, atraso], i) => {
    el.setAttribute("data-reveal", "");
    if (atraso) el.style.setProperty("--d", `${atraso}ms`);
    if (naTela[i]) el.classList.add("is-in");
    else io.observe(el);
  });
  document.documentElement.classList.add("motion");
}

// Cabeçalho: sombra ao rolar, some ao descer, volta ao subir; linha de progresso
// Hero: parallax leve na foto (telas grandes com mouse)
const parallax = !reduzir && heroFoto && matchMedia("(min-width: 768px) and (hover: hover)").matches;
let maxRolagem = 1;
let fimHero = 0;
let ultimoY = scrollY;
let agendado = false;

const medir = () => {
  maxRolagem = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  fimHero = hero ? hero.offsetTop + hero.offsetHeight : 0;
};

const atualizar = () => {
  agendado = false;
  const y = Math.max(0, scrollY);
  header.classList.toggle("scrolled", y > 8);
  header.style.setProperty("--progress", Math.min(1, y / maxRolagem).toFixed(4));

  if (!reduzir) {
    const delta = y - ultimoY;
    if (y < 320) {
      header.classList.remove("hide");
      ultimoY = y;
    } else if (Math.abs(delta) > 8) {
      const podeEsconder = !nav.classList.contains("open") && !header.contains(document.activeElement);
      header.classList.toggle("hide", delta > 0 && podeEsconder);
      ultimoY = y;
    }
  }

  if (parallax && y < fimHero) heroFoto.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0)`;
};

const pedir = () => {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(atualizar);
};

medir();
atualizar();
addEventListener("scroll", pedir, { passive: true });
addEventListener("resize", () => { medir(); pedir(); });
addEventListener("load", () => { medir(); pedir(); });
header.addEventListener("focusin", () => header.classList.remove("hide"));
menuBtn.addEventListener("click", () => header.classList.remove("hide"));

// WhatsApp flutuante: fica fora do caminho no hero e no formulário, onde já há botão
if (flutuante && temIO) {
  const zonas = [hero, document.querySelector("#orcamento")].filter(Boolean);
  const ativas = new Set();
  if (hero && hero.getBoundingClientRect().bottom > 0) flutuante.classList.add("is-away");
  const vigia = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => (e.isIntersecting ? ativas.add(e.target) : ativas.delete(e.target)));
    flutuante.classList.toggle("is-away", ativas.size > 0);
  }, { threshold: 0.1 });
  zonas.forEach((z) => vigia.observe(z));
}
