(() => {
"use strict";

const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const NARROW = matchMedia("(max-width: 719px)");
const WIDE = matchMedia("(min-width: 960px)");
const reduced = () => RM.matches;

// ---------- Parâmetros de link: ?ev=edicao&t=A|B&time=redes|seguranca|seg|ti|ops&demo=1 ----------
const Q = new URLSearchParams(location.search);
const clean = (v, n) => (v || "").normalize("NFKD").replace(/[^\w\-]/g, "").slice(0, n);
const EV = clean(Q.get("ev"), 60);
const TRILHO = /^[ab]$/i.test(Q.get("t") || "") ? Q.get("t").toUpperCase() : "";
const TIME_KEY = clean(Q.get("time"), 20).toLowerCase();
const DEMO = Q.get("demo") === "1";

const CONSENT = "Autorizo o envio destas respostas à equipe Cisco que organiza o workshop, para preparar o comparativo anônimo do grupo e para o contato de follow-up.";
const CONSENT_FINE = "As respostas individuais não são mostradas a outras empresas. Para pedir a exclusão, fale com o organizador do workshop.";
const ZONAS = {
  1: { ach: "Trust Anchor" },
  2: { ach: "Guardião da Identidade" },
  3: { ach: "Mestre da Microssegmentação" },
  4: { ach: "Caçador de Ameaças" },
  5: { ach: "Piloto AgenticOps" }
};
const MICRO = ["Enlace estabelecido", "Link up", "Pacote entregue", "Adjacência formada", "Porta em forwarding"];

let D, ITENS = [], TOTAL = 0, TIME = "", KEY = "", S = {};
let st, ok = false, busy = false, sending = false;

const fresh = () => ({ notas: {}, perc: {}, id: {}, fim: {}, enviado: null, step: 0, max: 0, cel: {} });

// ---------- Ícones genéricos (64×64), desenhados para esta página ----------
const G = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  1: `<g ${G}><rect x="4" y="38" width="56" height="16" rx="2"/><path d="M10 46h4M18 46h4M26 46h4M34 46h4"/><circle cx="50" cy="46" r="1.6" fill="currentColor"/>` +
     `<circle cx="16" cy="21" r="5"/><path d="M9 13a10 10 0 0 1 14 0M5 9a15 15 0 0 1 22 0"/><path d="M16 26v12"/>` +
     `<circle cx="46" cy="20" r="9"/><path d="M41 17h9l-3-3M51 23h-9l3 3"/><path d="M46 29v9"/></g>`,
  2: `<g ${G}><rect x="10" y="10" width="34" height="46" rx="5"/><path d="M22 10V5h10v5"/><circle cx="27" cy="26" r="6"/>` +
     `<path d="M17 44c2-6 6-8 10-8s8 2 10 8"/>` +
     `<path d="M48 32l10 4v8c0 7-5 10-10 12-5-2-10-5-10-12v-8z" style="fill:#0B182B"/><path d="M44 44l3 3 6-6"/></g>`,
  3: `<g fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">` +
     `<path d="M26 18h12M20 26l8 12M44 26l-8 12" stroke="currentColor" stroke-dasharray="2 4"/>` +
     `<rect x="4" y="10" width="22" height="16" rx="3" stroke="#9FCE63"/><rect x="38" y="10" width="22" height="16" rx="3" stroke="#F09636"/>` +
     `<rect x="20" y="38" width="24" height="16" rx="3" stroke="#EA337E"/>` +
     `<path d="M9 18h6M43 18h6M25 46h6" stroke="currentColor"/><circle cx="20" cy="18" r="1.5" fill="currentColor" stroke="none"/>` +
     `<circle cx="54" cy="18" r="1.5" fill="currentColor" stroke="none"/><circle cx="38" cy="46" r="1.5" fill="currentColor" stroke="none"/></g>`,
  4: `<g ${G}><circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="17" opacity=".7"/><circle cx="32" cy="32" r="8" opacity=".5"/>` +
     `<path d="M32 6v52M6 32h52" opacity=".35"/>` +
     `<g class="sweep"><path d="M32 32L32 6A26 26 0 0 1 50.4 13.6Z" fill="currentColor" opacity=".2" stroke="none"/><path d="M32 32V6" stroke-width="2.5"/></g>` +
     `<circle cx="44" cy="22" r="2.5" fill="currentColor"/><circle cx="21" cy="41" r="2" fill="currentColor"/></g>`,
  5: `<g ${G}><path d="M15 50h35a11 11 0 0 0 1-22 15 15 0 0 0-28-5 12 12 0 0 0-8 27z"/>` +
     `<rect x="17" y="32" width="16" height="11" rx="1.5"/><path d="M20 39l3-3 3 2 4-4"/>` +
     `<rect x="37" y="33" width="11" height="10" rx="2"/><circle cx="40.5" cy="38" r="1.2" fill="currentColor"/><circle cx="44.5" cy="38" r="1.2" fill="currentColor"/>` +
     `<path d="M42.5 33v-3"/><circle cx="42.5" cy="28.5" r="1.5"/></g>`
};
const icoSvg = n => `<svg class="ico-svg" viewBox="0 0 64 64" aria-hidden="true">${ICON[n]}</svg>`;

// ---------- Estado e salvamento ----------
function load() {
  st = fresh();
  if (DEMO) return;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const o = JSON.parse(raw);
    if (!o || typeof o !== "object") return;
    st = Object.assign(fresh(), o);
    const notas = {};
    ITENS.forEach(i => { const v = st.notas && st.notas[i.id]; if (v >= 1 && v <= 4) notas[i.id] = Math.round(v); });
    st.notas = notas;
    ["perc", "id", "fim", "cel"].forEach(k => { if (!st[k] || typeof st[k] !== "object") st[k] = {}; });
  } catch (e) { st = fresh(); }
}
function save() {
  if (DEMO) return;
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
}
function demoFill() {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  st = fresh();
  ITENS.forEach(i => { st.notas[i.id] = 1 + Math.floor(Math.random() * 4); });
  D.percepcao.forEach(q => { st.perc[q.campo] = pick(q.opcoes); });
  st.id = { empresa: "Empresa Demo", nome: "Pessoa Demo, Arquitetura de Redes", mail: "", area: TIME || pick(D.opcoes.area) };
  st.fim = { lacunas: "1. Segmentação\n2. Telemetria para o SOC\n3. Janela de correção", driver: pick(D.opcoes.driver),
             orcamento: pick(D.opcoes.orcamento), quer: pick(D.opcoes.quer_avaliacao), quem: "Redes e Segurança", obs: "" };
  st.max = TOTAL - 1;
}

// ---------- Cálculo (idêntico à referência) ----------
function medias() {
  return D.conjuntos.map(c => {
    const ns = c.itens.map(i => st.notas[i.id]).filter(Boolean);
    return { num: c.num, nome: c.nome, n: ns.length, tot: c.itens.length, media: ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : null };
  });
}
function geralDe(ms) { const v = ms.filter(x => x.media !== null); return v.length ? v.reduce((a, b) => a + b.media, 0) / v.length : null; }
function faixaDe(m) { if (m < 1.75) return D.faixas[0]; if (m < 2.5) return D.faixas[1]; if (m < 3.25) return D.faixas[2]; return D.faixas[3]; }
function entradaDe(ms) { let low = null; ms.forEach(m => { if (m.media !== null && (low === null || m.media < low.media)) low = m; }); return low; }
const f2 = v => v.toFixed(2).replace(".", ",");

const conj = num => D.conjuntos.find(c => c.num === num);
const complete = num => conj(num).itens.every(i => st.notas[i.id]);
const answered = () => ITENS.filter(i => st.notas[i.id]).length;
const isQ = s => s >= S.Q0 && s < S.Q0 + TOTAL;
const idxOf = s => s - S.Q0;

// ---------- Utilidades de interface ----------
function announce(msg) { const l = $("live"); l.textContent = ""; setTimeout(() => { l.textContent = msg; }, 40); }
let toastT;
function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }
function ctxParts() {
  const parts = [];
  if (TRILHO === "A") parts.push("Avaliação 1:1");
  if (TRILHO === "B") parts.push("Design Clinic");
  if (TIME) parts.push("Time de " + TIME);
  if (EV) parts.push(EV.replace(/[-_]+/g, " "));
  return parts;
}

// ---------- Boot ----------
let bootDone = false, bootRaf = 0, bootBuf = "";
function bootLines() {
  return [
    [["Booting Secure Networking Assessment...", "hi"]],
    [["  Trust anchor ......... ", ""], ["verified", "ok"]],
    [["  Image signature ...... ", ""], ["valid", "ok"]],
    [["  " + TOTAL + " dimensões ......... ", ""], ["carregadas", "ok"]],
    [["Pronto. Pressione Enter para começar.", ""]]
  ];
}
function renderBoot(limit) {
  const out = $("term-out"); out.innerHTML = "";
  let left = limit;
  for (const line of bootLines()) {
    for (const [txt, cls] of line) {
      if (left <= 0) return;
      const part = txt.slice(0, left); left -= part.length;
      out.appendChild(cls ? el("span", cls, part) : document.createTextNode(part));
    }
    if (left <= 0) return;
    out.appendChild(document.createTextNode("\n"));
  }
}
function startBoot() {
  cancelAnimationFrame(bootRaf);
  bootBuf = ""; $("term-buf").textContent = "";
  const total = bootLines().reduce((a, l) => a + l.reduce((b, [t]) => b + t.length, 0) + 1, 0);
  if (reduced()) { renderBoot(Infinity); bootDone = true; return; }
  bootDone = false;
  const ms = Math.min(3400 / total, 18), t0 = performance.now();
  const tick = now => {
    const k = Math.floor((now - t0) / ms);
    renderBoot(k);
    if (k >= total) { bootDone = true; return; }
    bootRaf = requestAnimationFrame(tick);
  };
  bootRaf = requestAnimationFrame(tick);
}
function skipBoot() { if (bootDone) return; cancelAnimationFrame(bootRaf); renderBoot(Infinity); bootDone = true; }
function termPrint(txt) {
  const out = $("term-out");
  out.appendChild(document.createTextNode("\nsna# " + bootBuf + "\n" + txt));
}
function bootKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target;
  if (!bootDone) { skipBoot(); if (e.key !== "Tab") e.preventDefault(); return; }
  if (t !== $("term") && t !== document.body) return;
  if (e.key === "Enter") {
    e.preventDefault();
    const cmd = bootBuf.trim().toLowerCase().replace(/\s+/g, " ");
    if (!cmd) { go(S.ID); return; }
    if (/^sh(ow?)? ver(s(i(on?)?)?)?$/.test(cmd)) termPrint("Secure Networking Assessment, Version " + TOTAL + ".0, uptime: 0 dias, 35 minutos estimados");
    else termPrint("% Comando não reconhecido. Pressione Enter para começar.");
    bootBuf = ""; $("term-buf").textContent = "";
    return;
  }
  if (e.key === "Backspace") { bootBuf = bootBuf.slice(0, -1); e.preventDefault(); }
  else if (e.key.length === 1 && bootBuf.length < 40) { bootBuf += e.key; e.preventDefault(); }
  $("term-buf").textContent = bootBuf;
}

// ---------- Painel de portas ----------
let PORTS = [];
function buildPorts() {
  const box = $("ports"); box.innerHTML = "";
  const curtos = ["Confiar", "Identificar", "Segmentar", "Detectar", "Gestão"];
  D.conjuntos.forEach((c, ci) => {
    const bank = el("div", "bank");
    bank.style.setProperty("--n", c.itens.length);
    bank.style.setProperty("--zc", "var(--z" + c.num + ")");
    bank.dataset.label = c.num + " · " + (curtos[ci] || c.nome);
    c.itens.forEach(() => {
      const i = PORTS.length;
      const b = el("button", "port"); b.type = "button"; b.dataset.i = i; b.tabIndex = -1;
      b.appendChild(el("span", "led"));
      b.addEventListener("click", () => portClick(i));
      bank.appendChild(b); PORTS.push(b);
    });
    box.appendChild(bank);
  });
  box.addEventListener("keydown", e => {
    const i = PORTS.indexOf(e.target); if (i < 0) return;
    let j = null;
    if (e.key === "ArrowRight") j = Math.min(TOTAL - 1, i + 1);
    else if (e.key === "ArrowLeft") j = Math.max(0, i - 1);
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = TOTAL - 1;
    if (j === null) return;
    e.preventDefault();
    PORTS.forEach((p, k) => { p.tabIndex = k === j ? 0 : -1; });
    PORTS[j].focus();
  });
}
const canJump = i => i <= st.max || !!st.notas[ITENS[i].id];
function portClick(i) {
  if (NARROW.matches) { openJump(); return; }
  if (!canJump(i) || busy) return;
  go(S.Q0 + i);
}
function paintPorts() {
  const cur = isQ(step) ? idxOf(step) : -1;
  PORTS.forEach((p, i) => {
    const it = ITENS[i], v = st.notas[it.id];
    p.classList.toggle("up", !!v);
    if (v) p.dataset.lvl = v; else delete p.dataset.lvl;
    p.classList.toggle("cur", i === cur);
    p.setAttribute("aria-disabled", canJump(i) ? "false" : "true");
    if (i === cur) p.setAttribute("aria-current", "step"); else p.removeAttribute("aria-current");
    p.setAttribute("aria-label", "Porta " + it.id + ", " + it.dimensao + ": " + (v ? "nível " + v : "sem resposta") + (i === cur ? ", pergunta atual" : ""));
    if (document.activeElement && document.activeElement.classList.contains("port")) return;
    p.tabIndex = i === Math.max(cur, 0) ? 0 : -1;
  });
  $("fp-count").textContent = TOTAL + " portas · " + answered() + " up";
}
function openJump() {
  const box = $("jump-list"); box.innerHTML = "";
  D.conjuntos.forEach(c => {
    const h = el("h3", "", c.num + ". " + c.nome); h.style.setProperty("--zc", "var(--z" + c.num + ")"); box.appendChild(h);
    c.itens.forEach(it => {
      const i = ITENS.findIndex(x => x.id === it.id), v = st.notas[it.id];
      const b = el("button"); b.type = "button"; b.disabled = !canJump(i);
      b.append(el("span", "jl-id", it.id), el("span", "", it.dimensao), el("span", "jl-v", v ? "nível " + v : "—"));
      if (isQ(step) && idxOf(step) === i) b.setAttribute("aria-current", "step");
      b.addEventListener("click", () => { $("jump").close(); go(S.Q0 + i); });
      box.appendChild(b);
    });
  });
  $("jump").showModal();
  const cur = box.querySelector("[aria-current]"); if (cur) cur.scrollIntoView({ block: "center" });
}

// ---------- Topologia ----------
const ZP = { 1: [190, 392], 2: [72, 296], 3: [248, 228], 4: [72, 150], 5: [196, 62] };
const ZL = { 1: [190, 458, "middle"], 2: [8, 362, "start"], 3: [248, 294, "middle"], 4: [8, 216, "start"], 5: [196, 128, "middle"] };
const LINKS = [[1, 2], [2, 3], [3, 4], [4, 5], [1, 3]];
function topoSVG() {
  let s = '<svg class="topo" viewBox="0 0 320 470" role="img" aria-label="Topologia com as cinco zonas da rede">';
  LINKS.forEach(([a, b]) => { s += `<path class="link" data-l="${a}-${b}" d="M${ZP[a][0]} ${ZP[a][1]}L${ZP[b][0]} ${ZP[b][1]}"/>`; });
  D.conjuntos.forEach(c => {
    const [x, y] = ZP[c.num], [lx, ly, la] = ZL[c.num];
    s += `<g class="z" data-z="${c.num}" style="--zc:var(--z${c.num})">` +
      `<rect class="halo" x="${x - 49}" y="${y - 49}" width="98" height="98" rx="22"/>` +
      `<rect class="pad" x="${x - 42}" y="${y - 42}" width="84" height="84" rx="16"/>` +
      `<svg class="ico" x="${x - 28}" y="${y - 28}" width="56" height="56" viewBox="0 0 64 64">${ICON[c.num]}</svg>` +
      `<g class="zn"><circle cx="${x - 42}" cy="${y - 42}" r="12"/><text x="${x - 42}" y="${y - 37}" text-anchor="middle">${c.num}</text></g>` +
      `<text class="entry-label" x="${lx}" y="${ly}" text-anchor="${la}">Comece por aqui</text></g>`;
  });
  return s + "</svg>";
}
function buildTopo() {
  document.querySelectorAll("[data-topo]").forEach(box => {
    box.innerHTML = topoSVG();
    const ol = el("ol", "topo-legend");
    D.conjuntos.forEach(c => {
      const li = el("li"); li.dataset.z = c.num; li.style.setProperty("--zc", "var(--z" + c.num + ")");
      li.append(el("span", "dot"), el("span", "", c.num + ". " + c.nome), el("span", "st"));
      ol.appendChild(li);
    });
    box.appendChild(ol);
  });
}
function paintTopo(cur, entry) {
  const on = {};
  D.conjuntos.forEach(c => { on[c.num] = complete(c.num); });
  document.querySelectorAll("[data-topo]").forEach(box => {
    box.querySelectorAll(".z").forEach(g => {
      const n = +g.dataset.z;
      g.classList.toggle("online", on[n]);
      g.classList.toggle("cur", n === cur);
      g.classList.toggle("entry", n === entry);
    });
    box.querySelectorAll(".link").forEach(l => { const [a, b] = l.dataset.l.split("-").map(Number); l.classList.toggle("on", on[a] && on[b]); });
    box.querySelectorAll(".topo-legend li").forEach(li => {
      const n = +li.dataset.z, c = conj(n), k = c.itens.filter(i => st.notas[i.id]).length;
      li.classList.toggle("online", on[n]); li.classList.toggle("cur", n === cur);
      li.querySelector(".st").textContent = on[n] ? "online · " + k + "/" + c.itens.length : (n === cur ? "configurando · " : "") + k + "/" + c.itens.length;
    });
  });
}

// ---------- Pergunta ----------
function buildLadder() {
  const lad = $("ladder"); lad.innerHTML = "";
  D.niveis.forEach((nv, k) => {
    const n = k + 1;
    const b = el("button", "lv"); b.type = "button"; b.dataset.n = n;
    const meter = el("span", "meter"); meter.setAttribute("aria-hidden", "true");
    [8, 14, 20, 26].forEach((h, j) => { const i = el("i", j < n ? "f" : ""); i.style.height = h + "px"; meter.appendChild(i); });
    const col = el("span", "lv-c");
    const head = el("span", "lv-h");
    const kb = el("kbd", "lv-k", String(n)); kb.setAttribute("aria-hidden", "true");
    head.append(el("span", "lv-n", "Nível " + n), el("span", "lv-name", nv.nome), kb);
    col.append(head, el("span", "lv-t"));
    b.append(meter, col);
    b.addEventListener("click", () => answer(n));
    lad.appendChild(b);
  });
}
function renderQ() {
  const i = idxOf(step), it = ITENS[i];
  $("q-layer").textContent = it.pilar + " · Conjunto " + it.num + (it.pilar === it.nomeConj ? "" : ": " + it.nomeConj);
  $("q-id").textContent = it.id;
  $("q-dim").textContent = it.dimensao;
  const tg = $("q-tag"); tg.innerHTML = "";
  if (it.etiqueta) tg.appendChild(el("span", "tag", it.etiqueta));
  [...$("ladder").children].forEach((b, k) => {
    b.querySelector(".lv-t").textContent = it.niveis[k];
    b.setAttribute("aria-pressed", st.notas[it.id] === k + 1 ? "true" : "false");
  });
  const q = $("qcard"); q.classList.remove("enter"); void q.offsetWidth; q.classList.add("enter");
  paintPorts();
  paintTopo(it.num, 0);
}
function paintCards() {
  const it = ITENS[idxOf(step)];
  [...$("ladder").children].forEach((b, k) => b.setAttribute("aria-pressed", st.notas[it.id] === k + 1 ? "true" : "false"));
}
function flyPacket(from, to, cb) {
  if (reduced() || !from || !to || !Element.prototype.animate) { setTimeout(cb, 90); return; }
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
  const p = el("div", "packet"); p.setAttribute("aria-hidden", "true"); document.body.appendChild(p);
  let done = false;
  const end = () => { if (done) return; done = true; p.remove(); cb(); };
  const anim = p.animate([
    { transform: `translate(${x0}px,${y0}px) scale(1)` },
    { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 30}px) scale(1.25)`, offset: .45 },
    { transform: `translate(${x1}px,${y1}px) scale(.7)` }
  ], { duration: 220, easing: "cubic-bezier(.45,0,.3,1)" });
  anim.onfinish = end;
  setTimeout(end, 400);
}
let microN = 0, microT;
function micro(txt) {
  const m = $("fp-msg"); m.classList.remove("fade"); m.textContent = txt;
  clearTimeout(microT); microT = setTimeout(() => m.classList.add("fade"), 1800);
}
function answer(n) {
  if (busy || zoneOpen || !isQ(step)) return;
  const i = idxOf(step), it = ITENS[i];
  st.notas[it.id] = n; st.max = Math.max(st.max, i); save();
  paintCards();
  busy = true;
  const src = $("ladder").children[n - 1].querySelector(".meter");
  flyPacket(src, PORTS[i], () => {
    paintPorts();
    PORTS[i].classList.add("hit"); setTimeout(() => PORTS[i].classList.remove("hit"), 400);
    micro("Gi1/0/" + (i + 1) + " up · " + MICRO[microN++ % MICRO.length]);
    busy = false;
    next();
  });
}

// ---------- Zona online ----------
let zoneOpen = false, zoneT, zoneCb;
function celebrate(num, cb) {
  const c = conj(num);
  st.cel[num] = true; save();
  zoneOpen = true; zoneCb = cb;
  $("zone-ico").innerHTML = icoSvg(num);
  $("zone-micro").textContent = "Zona " + num + " convergiu · " + c.itens.length + "/" + c.itens.length + " portas up";
  $("zone-title").textContent = "Zona " + num + " online · " + c.nome;
  $("zone-ach").textContent = ZONAS[num].ach;
  $("zone").hidden = false;
  paintTopo(num, 0);
  announce("Zona " + num + " online: " + c.nome + ". Conquista desbloqueada: " + ZONAS[num].ach + ".");
  zoneT = setTimeout(closeZone, 1500);
}
function closeZone() {
  if (!zoneOpen) return;
  clearTimeout(zoneT); zoneOpen = false; $("zone").hidden = true;
  const cb = zoneCb; zoneCb = null; if (cb) cb();
}

// ---------- Percepção e prioridades ----------
function chipGroup(box, name, opts, cur, onPick) {
  box.innerHTML = "";
  opts.forEach(o => {
    const lab = el("label", "chip");
    const r = el("input"); r.type = "radio"; r.name = name; r.value = o; r.checked = cur === o;
    r.addEventListener("change", () => onPick(o));
    lab.append(r, el("span", "", o));
    box.appendChild(lab);
  });
}
function buildPerc() {
  const box = $("perc"); box.innerHTML = "";
  D.percepcao.forEach((q, qi) => {
    const fs = el("fieldset", "pq");
    const lg = el("legend");
    lg.append(el("span", "pq-n", String(qi + 1).padStart(2, "0")), document.createTextNode(q.pergunta));
    const chips = el("div", "chips");
    fs.append(lg, chips); box.appendChild(fs);
    chipGroup(chips, q.campo, q.opcoes, st.perc[q.campo], o => { st.perc[q.campo] = o; save(); });
  });
}
function fillSelect(sel, opts) { opts.forEach(o => { const op = el("option", "", o); op.value = o; sel.appendChild(op); }); }
function readId() {
  st.id = { empresa: $("f-emp").value.trim(), nome: $("f-nome").value.trim(), mail: $("f-mail").value.trim(), area: $("f-area").value };
  save();
}
function readFim() {
  st.fim = Object.assign(st.fim, { lacunas: $("f-lac").value.trim(), driver: $("f-drv").value, quem: $("f-quem").value.trim(), obs: $("f-obs").value.trim() });
  save();
}
function restoreFields() {
  $("f-emp").value = st.id.empresa || ""; $("f-nome").value = st.id.nome || ""; $("f-mail").value = st.id.mail || "";
  $("f-area").value = st.id.area || TIME || "";
  $("f-lac").value = st.fim.lacunas || ""; $("f-drv").value = st.fim.driver || ""; $("f-quem").value = st.fim.quem || ""; $("f-obs").value = st.fim.obs || "";
  chipGroup($("f-orc"), "orcamento", D.opcoes.orcamento, st.fim.orcamento, o => { st.fim.orcamento = o; save(); });
  chipGroup($("f-quer"), "quer_avaliacao", D.opcoes.quer_avaliacao, st.fim.quer, o => { st.fim.quer = o; save(); });
  buildPerc();
  $("f-ok").checked = ok;
  $("f-emp").classList.remove("invalid"); $("f-emp-err").hidden = true;
}
function finishLabel() { $("b-finish").textContent = !st.enviado && ok ? "Transmitir para a equipe Cisco" : "Ver resultado"; }
function setOk(v) { ok = v; $("f-ok").checked = v; finishLabel(); }

// ---------- Navegação ----------
let step = 0;
function go(s) {
  step = s; st.step = s;
  if (isQ(s)) st.max = Math.max(st.max, idxOf(s));
  save(); render();
}
function next() {
  if (busy || zoneOpen) return;
  if (step === 0) return go(S.ID);
  if (step === S.ID) {
    readId();
    if (!st.id.empresa) {
      $("f-emp").classList.add("invalid"); $("f-emp-err").hidden = false; $("f-emp").focus();
      announce("Preencha o nome da empresa para continuar.");
      return;
    }
    return go(S.Q0);
  }
  if (isQ(step)) {
    const it = ITENS[idxOf(step)];
    if (complete(it.num) && !st.cel[it.num]) return celebrate(it.num, () => go(step + 1));
    return go(step + 1);
  }
  if (step === S.PERC) return go(S.CLOSE);
  if (step === S.CLOSE) return finish();
}
function prev() {
  if (busy || zoneOpen || step === 0) return;
  if (step === S.RES && st.enviado) return;
  if (step === S.ID) readId();
  if (step === S.CLOSE) readFim();
  go(step - 1);
}
function finish() {
  readFim();
  const send = ok && !st.enviado;
  go(S.RES);
  if (send) enviar();
}

function render() {
  const id = step === 0 ? "s-boot" : step === S.ID ? "s-id" : isQ(step) ? "s-quiz" : step === S.PERC ? "s-perc" : step === S.CLOSE ? "s-close" : "s-res";
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === id));
  window.scrollTo(0, 0);
  const nav = $("nav"), bp = $("b-prev"), bn = $("b-next"), cnt = $("b-count");
  nav.hidden = step === 0;
  bp.hidden = step === S.RES && !!st.enviado;
  bn.hidden = step === S.CLOSE || step === S.RES;
  bn.innerHTML = 'Avançar <span aria-hidden="true">→</span>';
  if (step === 0) {
    $("term").focus({ preventScroll: true });
  } else if (step === S.ID) {
    cnt.textContent = "Configuração";
    if (!$("f-emp").value.trim()) $("f-emp").focus({ preventScroll: true }); else $("id-title").focus({ preventScroll: true });
    announce("Passo 1 de 4. Configuração inicial: quem está respondendo.");
  } else if (isQ(step)) {
    const i = idxOf(step), it = ITENS[i], v = st.notas[it.id];
    renderQ();
    cnt.textContent = (i + 1) + " de " + TOTAL;
    bn.innerHTML = (v ? "Avançar" : "Pular") + ' <span aria-hidden="true">→</span>';
    $("q-dim").focus({ preventScroll: true });
    announce("Pergunta " + (i + 1) + " de " + TOTAL + ". " + it.id + " " + it.dimensao + "." + (v ? " Resposta atual: nível " + v + "." : ""));
  } else if (step === S.PERC) {
    cnt.textContent = "Briefing";
    $("perc-title").focus({ preventScroll: true });
    announce("Passo 3 de 4. Briefing de ameaças: 5 perguntas de percepção, sem nota.");
  } else if (step === S.CLOSE) {
    cnt.textContent = "Prioridades";
    finishLabel();
    $("close-title").focus({ preventScroll: true });
    announce("Passo 4 de 4. Prioridades e envio.");
  } else {
    cnt.textContent = "Resultado";
    renderRes();
    $("res-title").focus({ preventScroll: true });
    announce("Painel de resultado.");
  }
}

// ---------- Resultado ----------
function gaugeSVG(media) {
  const pct = media === null ? 0 : ((media - 1) / 3) * 100;
  const arc = "M14 64 A46 46 0 0 1 106 64";
  return `<svg viewBox="0 0 120 84" aria-hidden="true"><path class="trk" d="${arc}" pathLength="100"/>` +
    (media === null ? "" : `<path class="val" d="${arc}" pathLength="100" stroke-dasharray="${pct.toFixed(1)} 100"/>`) +
    `<text class="tick" x="14" y="82" text-anchor="middle">1</text><text class="tick" x="106" y="82" text-anchor="middle">4</text></svg>`;
}
function renderRes() {
  const ms = medias(), g = geralDe(ms), low = entradaDe(ms);
  $("res-title").textContent = st.id.empresa || "Resultado";
  $("res-ctx").textContent = ctxParts().join(" · ");
  $("r-media").textContent = g === null ? "—" : f2(g);
  $("r-faixa").textContent = g === null ? "Sem respostas" : faixaDe(g).nome;
  $("r-n").textContent = answered() + " de " + TOTAL + " dimensões respondidas";
  const gs = $("r-gauges"); gs.innerHTML = "";
  ms.forEach(m => {
    const d = el("div", "gauge" + (low && low.num === m.num ? " entry" : ""));
    d.style.setProperty("--zc", "var(--z" + m.num + ")");
    d.innerHTML = gaugeSVG(m.media);
    d.append(el("p", "gv num", m.media !== null ? f2(m.media) : "—"), el("p", "gn", m.num + ". " + m.nome), el("p", "gc", m.n + "/" + m.tot + " respondidas"));
    gs.appendChild(d);
  });
  $("r-entry").textContent = low ? low.num + ". " + low.nome : "—";
  $("r-foco").textContent = g === null ? "" : faixaDe(g).foco_sugerido;
  paintTopo(0, low ? low.num : 0);
  const ach = $("r-ach"); ach.innerHTML = "";
  ms.forEach(m => {
    const got = m.n === m.tot;
    const li = el("li", got ? "got" : "");
    const ai = el("span", "ai"); ai.innerHTML = icoSvg(m.num);
    const tx = el("span");
    tx.append(el("span", "an", ZONAS[m.num].ach), el("br"), el("span", "as", got ? "Zona " + m.num + " concluída" : "Zona " + m.num + ": " + m.n + "/" + m.tot + " respondidas"));
    li.append(ai, tx); ach.appendChild(li);
  });
  renderSend();
}

// ---------- Envio (Netlify Forms) ----------
function consentBlock() {
  const wrap = el("div");
  const lab = el("label", "check");
  const cb = el("input"); cb.type = "checkbox"; cb.checked = ok;
  lab.append(cb, el("span", "", CONSENT));
  wrap.append(lab, el("p", "fine", CONSENT_FINE));
  return { wrap, cb };
}
function btn(txt, cls, fn) { const b = el("button", "btn" + (cls ? " " + cls : ""), txt); b.type = "button"; b.addEventListener("click", fn); return b; }
function renderSend(msg) {
  const box = $("sendbox"); box.className = "glass sendbox"; box.innerHTML = "";
  const p = el("p"), s = el("span", "st"); p.appendChild(s); box.appendChild(p);
  if (DEMO) {
    box.classList.add("demo");
    s.textContent = "MODO DEMO — nada foi enviado.";
    p.appendChild(document.createTextNode(" Fora do modo demo, é aqui que as respostas seguem para a equipe do workshop."));
    return;
  }
  if (st.enviado) {
    box.classList.add("ok");
    s.textContent = "ACK recebido · respostas entregues à equipe do workshop";
    box.appendChild(el("p", "muted small", "Em " + new Date(st.enviado).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + ". Obrigado."));
    return;
  }
  if (sending) { s.textContent = "Transmitindo…"; return; }
  if (msg) {
    box.classList.add("err");
    s.textContent = msg;
    box.appendChild(el("p", "small", "Nada foi perdido: as respostas continuam salvas neste navegador. Tente de novo em alguns instantes. Se persistir, use “Copiar resumo” ou “Baixar resumo” e envie por e-mail ao organizador."));
    const a = el("div", "actions");
    if (ok) a.appendChild(btn("Tentar de novo", "primary", enviar));
    a.append(btn("Copiar resumo", "", () => copiar(resumoTexto(), "Resumo copiado")), btn("Baixar resumo", "", baixar));
    box.appendChild(a);
    if (ok) return;
  } else {
    s.textContent = "Ainda não enviado.";
    p.appendChild(document.createTextNode(" Para transmitir, marque a autorização abaixo."));
  }
  const { wrap, cb } = consentBlock();
  const a = el("div", "actions");
  const send = btn("Transmitir para a equipe Cisco", "primary", enviar); send.disabled = !ok;
  cb.addEventListener("change", () => { setOk(cb.checked); send.disabled = !ok; });
  a.appendChild(send);
  box.append(wrap, a);
}

async function enviar() {
  if (DEMO) { renderSend(); toast("Modo demo: nada foi enviado"); return; }
  if (sending || st.enviado) return;
  if (!ok) { renderSend("Falta marcar a autorização."); return; }
  if (!st.id.empresa) { renderSend("Falta o nome da empresa na tela de configuração."); return; }
  sending = true; renderSend();
  const ms = medias(), g = geralDe(ms), low = entradaDe(ms);
  const body = new URLSearchParams();
  const put = (k, v) => body.set(k, v === undefined || v === null ? "" : String(v));
  put("form-name", "maturidade-csn"); put("bot-field", "");
  put("empresa", st.id.empresa);
  put("subject", "Ficha CSN · " + st.id.empresa + (EV ? " · " + EV : "") + (TIME ? " · " + TIME : ""));
  put("evento", EV); put("trilho", TRILHO); put("time", TIME);
  put("nome", st.id.nome); put("email", st.id.mail); put("area", st.id.area);
  ms.forEach(m => put("media_c" + m.num, m.media !== null ? f2(m.media) : ""));
  put("media_geral", g !== null ? f2(g) : "");
  put("faixa", g !== null ? faixaDe(g).nome : "");
  put("ponto_entrada", low ? low.num + ". " + low.nome : "");
  ITENS.forEach(i => put(i.campo, st.notas[i.id] || ""));
  D.percepcao.forEach(q => put(q.campo, st.perc[q.campo] || ""));
  put("lacunas", st.fim.lacunas); put("driver", st.fim.driver); put("orcamento", st.fim.orcamento);
  put("quer_avaliacao", st.fim.quer); put("participantes", st.fim.quem); put("observacoes", st.fim.obs);
  put("consentimento", "sim"); put("versao", D.versao);
  const quando = new Date().toISOString(); put("enviado_em", quando);
  try {
    const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
    if (!res.ok) throw new Error("HTTP " + res.status);
    st.enviado = quando; save();
    sending = false; toast("ACK recebido"); renderSend();
    $("b-prev").hidden = true;
  } catch (e) {
    sending = false; toast("Falha na transmissão");
    renderSend("Falha na transmissão (" + (e && e.message ? e.message : "sem conexão") + ").");
  }
}

function resumoTexto() {
  const ms = medias(), g = geralDe(ms), low = entradaDe(ms), L = [];
  L.push("AUTOAVALIAÇÃO DE MATURIDADE — CISCO SECURE NETWORKING");
  L.push("Empresa: " + (st.id.empresa || "—") + "   |   " + (st.id.nome || "—") + "   |   " + (st.id.area || "—"));
  if (EV || TRILHO || TIME) L.push("Contexto: " + [EV, TRILHO && ("Trilho " + TRILHO), TIME].filter(Boolean).join(" · "));
  L.push("");
  ms.forEach(m => L.push(m.num + ". " + m.nome + ": " + (m.media !== null ? f2(m.media) : "—") + "  (" + m.n + "/" + m.tot + " respondidas)"));
  L.push("");
  L.push("Média geral: " + (g !== null ? f2(g) : "—") + (g !== null ? "  —  " + faixaDe(g).nome : ""));
  L.push("Ponto de entrada: " + (low ? low.num + ". " + low.nome : "—"));
  L.push(""); L.push("Respostas por dimensão:");
  ITENS.forEach(i => L.push("  " + i.id + " " + i.dimensao + ": " + (st.notas[i.id] ? "nível " + st.notas[i.id] : "—")));
  L.push(""); L.push("Lacunas mais críticas:"); L.push(st.fim.lacunas || "—"); L.push("");
  L.push("Driver: " + (st.fim.driver || "—") + "   |   Orçamento: " + (st.fim.orcamento || "—") + "   |   Avaliação 3h: " + (st.fim.quer || "—"));
  L.push("Participantes sugeridos: " + (st.fim.quem || "—")); L.push("");
  L.push("Percepção — exposição e IA:");
  D.percepcao.forEach(q => L.push("  " + q.pergunta + " → " + (st.perc[q.campo] || "—")));
  if (st.fim.obs) { L.push(""); L.push("Observações: " + st.fim.obs); }
  return L.join("\n");
}
async function copiar(txt, msg) {
  try { await navigator.clipboard.writeText(txt); toast(msg); }
  catch (e) {
    const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast(msg); } catch (_) { toast("Não foi possível copiar"); }
    document.body.removeChild(ta);
  }
}
function baixar() {
  const nome = (st.id.empresa || "maturidade").normalize("NFKD").replace(/[^\w\-]+/g, "_");
  const url = URL.createObjectURL(new Blob([resumoTexto()], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = nome + "-csn.txt"; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
}

// ---------- Eventos ----------
function bind() {
  $("b-start").addEventListener("click", () => go(S.ID));
  $("term").addEventListener("click", () => { if (!bootDone) skipBoot(); });
  $("b-next").addEventListener("click", next);
  $("b-prev").addEventListener("click", prev);
  $("b-help").addEventListener("click", () => $("help").showModal());
  $("b-jump").addEventListener("click", openJump);
  $("panel").addEventListener("click", e => { if (NARROW.matches && !e.target.closest("button")) openJump(); });
  $("zone").addEventListener("click", closeZone);

  $("f-id").addEventListener("submit", e => { e.preventDefault(); next(); });
  $("f-id").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName !== "SELECT") { e.preventDefault(); next(); } });
  ["f-emp", "f-nome", "f-mail"].forEach(i => $(i).addEventListener("input", () => { readId(); if (i === "f-emp" && st.id.empresa) { $("f-emp").classList.remove("invalid"); $("f-emp-err").hidden = true; } }));
  $("f-area").addEventListener("change", readId);

  $("f-fim").addEventListener("submit", e => e.preventDefault());
  ["f-lac", "f-quem", "f-obs"].forEach(i => $(i).addEventListener("input", readFim));
  $("f-drv").addEventListener("change", readFim);
  $("f-ok").addEventListener("change", () => setOk($("f-ok").checked));
  $("b-finish").addEventListener("click", finish);

  $("b-copy").addEventListener("click", () => copiar(resumoTexto(), "Resumo copiado"));
  $("b-dl").addEventListener("click", baixar);
  $("b-print").addEventListener("click", () => window.print());
  $("b-reset").addEventListener("click", () => {
    if (!confirm("Isso apaga as respostas deste dispositivo. Continuar?")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    st = fresh(); if (DEMO) demoFill();
    ok = false; restoreFields();
    go(0); startBoot();
  });

  const syncTopo = () => { $("topo-det").open = WIDE.matches; };
  syncTopo();
  if (WIDE.addEventListener) WIDE.addEventListener("change", syncTopo);

  document.addEventListener("keydown", e => {
    if (zoneOpen) {
      if (!["Shift", "Control", "Alt", "Meta", "Tab"].includes(e.key)) { e.preventDefault(); closeZone(); }
      return;
    }
    if (document.querySelector("dialog[open]")) return;
    const t = e.target, tag = t.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable;
    if (e.key === "?" && !typing) { e.preventDefault(); $("help").showModal(); return; }
    if (step === 0) { bootKey(e); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (isQ(step) && /^[1-4]$/.test(e.key)) { e.preventDefault(); answer(+e.key); return; }
    if (t.closest && t.closest(".ports")) return;
    if (e.key === "ArrowRight" && step < S.CLOSE) { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    else if (e.key === "Enter" && step < S.RES && !(t.closest && t.closest("button, a, summary, label, dialog"))) { e.preventDefault(); next(); }
  });
}

// ---------- Início ----------
async function init() {
  try {
    const r = await fetch("dados/ficha-csn.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    D = await r.json();
  } catch (e) {
    $("loading").textContent = "Não foi possível carregar a ficha. Recarregue a página.";
    return;
  }
  D.conjuntos.forEach(c => c.itens.forEach((i, k) => ITENS.push(Object.assign({}, i, { num: c.num, nomeConj: c.nome, pilar: c.pilar, k }))));
  TOTAL = ITENS.length;
  S = { ID: 1, Q0: 2, PERC: TOTAL + 2, CLOSE: TOTAL + 3, RES: TOTAL + 4 };
  TIME = (D.opcoes.time_por_parametro || {})[TIME_KEY] || "";
  KEY = "csn.v4." + (EV || "geral") + (TIME ? "." + TIME_KEY : "");

  $("loading").remove();
  if (DEMO) { $("demo-banner").hidden = false; document.title = "MODO DEMO · " + document.title; }

  const ctx = $("ctx");
  ctxParts().forEach(t => ctx.appendChild(el("span", "badge", t)));
  if (TRILHO === "A" && TIME) ctx.appendChild(el("p", "note", "Cada time responde separadamente. As diferenças entre as leituras de redes e de segurança são o ponto de partida da sessão."));
  $("n-tempo").textContent = "Cerca de 35 minutos: " + TOTAL + " dimensões em " + D.conjuntos.length + " conjuntos, " + D.percepcao.length + " perguntas de percepção e as prioridades.";
  $("n-regra").textContent = D.regra_de_resposta;
  $("q-regra").textContent = D.regra_de_resposta;
  $("boot-sr").textContent = "Avaliação carregada: " + TOTAL + " dimensões em " + D.conjuntos.length + " conjuntos.";
  document.querySelector("[data-consent]").textContent = CONSENT;
  document.querySelector("[data-consent-fine]").textContent = CONSENT_FINE;
  fillSelect($("f-area"), D.opcoes.area);
  fillSelect($("f-drv"), D.opcoes.driver);

  buildPorts(); buildLadder(); buildTopo(); bind();

  load();
  if (DEMO) demoFill();
  restoreFields();

  let s = 0;
  if (st.enviado) s = S.RES;
  else if (st.step > 0 && st.step <= S.RES) s = st.step;
  if (s > S.ID && !st.id.empresa) s = S.ID;
  step = s;
  render();
  if (s === 0) startBoot();
  else toast("Sessão restaurada · de volta de onde você parou");
}

init();
})();
