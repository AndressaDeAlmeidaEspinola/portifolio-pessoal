/* ===========================================================
    JavaScript puro (sem bibliotecas)
    - Menu responsivo/hamburger
    - Destaque de link ativo por seção (IntersectionObserver)
    - Tema claro/escuro com persistência (localStorage + prefers-color-scheme)
    - Validação do formulário e simulação de envio com modal
    =========================================================== */

// Utilidades
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

// Ano no rodapé
$("#ano").textContent = new Date().getFullYear();

// ====== Menu responsivo (abre/fecha em mobile) ======
const btnMenu = $("#btnMenu");
const navList = $("#menu");
btnMenu?.addEventListener("click", () => {
    const open = navList.classList.toggle("open");
    btnMenu.setAttribute("aria-expanded", String(open));
});
// Fecha menu ao clicar em um link (mobile)
$$("#menu a").forEach(a => a.addEventListener("click", () => {
    navList.classList.remove("open");
    btnMenu.setAttribute("aria-expanded", "false");
}));

// ====== Destaque do link ativo conforme a rolagem ======
const sections = ["sobre", "formacao", "portfolio", "contato"].map(id => document.getElementById(id));
const links = $$("#menu a");
const mapLink = Object.fromEntries(links.map(a => [a.getAttribute("href").slice(1), a]));

const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
    const id = entry.target.id;
    if(entry.isIntersecting){
        links.forEach(l => l.classList.remove("active"));
        mapLink[id]?.classList.add("active");
        history.replaceState(null, "", `#${id}`); // melhora UX sem recarregar
    }
    });
}, { rootMargin: "-50% 0px -45% 0px", threshold: [0, 1] });

sections.forEach(sec => io.observe(sec));

// ====== Tema claro/escuro ======
const themeToggle = $("#themeToggle");
const root = document.documentElement;
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

function setTheme(t){
    root.setAttribute("data-theme", t);
    localStorage.setItem("theme", t);
    themeToggle.textContent = t === "dark" ? "☀️ Tema" : "🌙 Tema";
    themeToggle.setAttribute("aria-label", t === "dark" ? "Alternar para tema claro" : "Alternar para tema escuro");
}
// Tema inicial: localStorage → prefers-color-scheme → light
setTheme(localStorage.getItem("theme") || (prefersDark ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
});

// ====== Validação do formulário e simulação de envio ======
const form = $("#formContato");
const errNome = $("#errNome");
const errEmail = $("#errEmail");
const errMsg  = $("#errMsg");
const statusEnvio = $("#statusEnvio");
const modal = $("#modalOk");
const fecharModal = $("#fecharModal");

function validaEmail(email){
    // Regex simples e suficiente para validação básica
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    // Limpa mensagens anteriores
    [errNome, errEmail, errMsg].forEach(el => el.textContent = "");
    statusEnvio.textContent = "";

    const nome = $("#nome").value.trim();
    const email = $("#email").value.trim();
    const msg = $("#mensagem").value.trim();

    let ok = true;

    if(nome.length < 3){
    errNome.textContent = "Informe seu nome (mínimo 3 caracteres).";
    ok = false;
    }
    if(!validaEmail(email)){
    errEmail.textContent = "E-mail inválido. Ex.: usuario@dominio.com";
    ok = false;
    }
    if(msg.length < 10){
    errMsg.textContent = "Descreva sua mensagem (mínimo 10 caracteres).";
    ok = false;
    }

    if(!ok) return;

    // Simulação de envio (sem backend): feedback, limpa campos e exibe modal
    statusEnvio.textContent = "Enviando...";
    setTimeout(() => {
    form.reset();
    statusEnvio.textContent = "";
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    $("#nome").focus(); // mantém foco na página após fechar o modal
    }, 600);
});

fecharModal.addEventListener("click", () => {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
});
// Fecha modal ao clicar fora
modal.addEventListener("click", (ev) => {
    if(ev.target === modal){ fecharModal.click(); }
});
// Fecha modal com Esc
document.addEventListener("keydown", (ev) => {
    if(ev.key === "Escape" && modal.classList.contains("show")) fecharModal.click();
});

// ====== Melhoria de acessibilidade: foco visível ao navegar por teclado ======
document.body.addEventListener("keyup", function(e){
    if(e.key === "Tab"){ document.body.classList.add("using-keyboard"); }
}, { once:true });