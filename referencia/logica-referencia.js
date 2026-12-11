// =====================================================================
// LÓGICA DE REFERÊNCIA — extraída da versão em produção (index-atual.html)
// Use como fonte do comportamento: cálculo, envio ao Netlify, parâmetros de
// link e salvamento. A interface pode e deve ser refeita; o comportamento não.
//
// Nesta referência, DATA tinha outra forma. Mapeamento para o JSON novo
// (site/dados/ficha-csn.json):
//   DATA.camadas[]            -> json.conjuntos[]
//   camada.itens[].dim        -> conjunto.itens[].dimensao
//   camada.itens[].tag        -> conjunto.itens[].etiqueta
//   "d" + id.replace(".","_") -> conjunto.itens[].campo   (ex.: "d1_8")
//   DATA.percepcao[].q / .op  -> json.percepcao[].pergunta / .opcoes
//   DATA.percKeys[i]          -> json.percepcao[i].campo
//   DATA.faixas[i].acao       -> json.faixas[i].foco_sugerido
//   DATA.niveis[k].nome       -> json.niveis[k].nome
//   VERSAO                    -> json.versao
//
// Funções que importam: medias, geralDe, faixaDe, entradaDe, f2 (cálculo);
// enviar (corpo exato do POST); resumoTexto (resumo copiado/baixado);
// o bloco "link parameters" e save()/localStorage (parâmetros e estado).
// =====================================================================

// const DATA = ...  // REMOVIDO: o conteúdo agora vem de site/dados/ficha-csn.json (ver mapeamento no topo)
const VERSAO = "csn-32-v1";
const ITENS = [];
DATA.camadas.forEach(c => c.itens.forEach(i => ITENS.push(Object.assign({}, i, {cam:c.num, camNome:c.nome, pilar:c.pilar}))));
const TOTAL = ITENS.length;

// ---------- link parameters: ?ev=edicao&t=A|B&time=redes|seguranca ----------
const Q = new URLSearchParams(location.search);
const clean = (v, n) => (v || "").normalize("NFKD").replace(/[^\w\-]/g, "").slice(0, n);
const EV = clean(Q.get("ev"), 60);
const TRILHO = /^[ab]$/i.test(Q.get("t") || "") ? Q.get("t").toUpperCase() : "";
const TIMES = {redes: "Redes", seguranca: "Segurança", seg: "Segurança", ti: "Infraestrutura / TI", ops: "Operações"};
const TIME = TIMES[clean(Q.get("time"), 20).toLowerCase()] || "";
const KEY = "csn.v3." + (EV || "geral") + (TIME ? "." + clean(Q.get("time"), 20).toLowerCase() : "");

let st = {notas:{}, perc:{}, id:{}, fim:{}, enviado:null, ok:false};
try { const raw = localStorage.getItem(KEY); if (raw) st = Object.assign(st, JSON.parse(raw)); } catch(e){}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} }

let step = 0;
const $ = id => document.getElementById(id);
function show(id){
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === id));
  window.scrollTo(0, 0);
}

(function context(){
  const box = $("ctx"); const parts = [];
  if (TRILHO === "A") parts.push("Avaliação 1:1");
  if (TRILHO === "B") parts.push("Design Clinic");
  if (TIME) parts.push("Time de " + TIME);
  if (EV) parts.push(EV.replace(/[-_]+/g, " "));
  parts.forEach(t => { const s = document.createElement("span"); s.className = "badge"; s.textContent = t; box.appendChild(s); });
  if (TRILHO === "A" && TIME) {
    const p = document.createElement("p"); p.className = "note";
    p.textContent = "Cada time responde separadamente. As diferenças entre as leituras de redes e de segurança são o ponto de partida da sessão.";
    box.appendChild(p);
  }
  if (TIME && !st.id.area) $("f-area").value = TIME;
})();

function buildRail(){
  const rail = $("rail"); rail.innerHTML = "";
  DATA.camadas.forEach(c => {
    const g = document.createElement("div"); g.className = "grp";
    c.itens.forEach(i => { const s = document.createElement("div"); s.className = "seg"; s.dataset.id = i.id; g.appendChild(s); });
    rail.appendChild(g);
  });
}
function paintRail(){
  const cur = ITENS[step-1];
  document.querySelectorAll(".seg").forEach(s => {
    s.classList.toggle("done", !!st.notas[s.dataset.id]);
    s.classList.toggle("here", !!cur && s.dataset.id === cur.id);
  });
  if (cur){
    $("rail-layer").textContent = cur.cam + ". " + cur.camNome;
    $("rail-count").textContent = Object.keys(st.notas).length + " / " + TOTAL;
  }
}

function renderItem(){
  const it = ITENS[step-1];
  $("q-layer").textContent = it.pilar === it.camNome ? it.pilar : it.pilar + "  ·  " + it.camNome;
  $("q-id").textContent = it.id;
  $("q-dim").textContent = it.dim;
  $("q-tag").innerHTML = it.tag ? '<span class="tag">' + it.tag + '</span>' : "";
  const lad = $("ladder"); lad.innerHTML = "";
  it.niveis.forEach((txt, k) => {
    const n = k + 1;
    const b = document.createElement("button");
    b.className = "lv"; b.type = "button";
    b.setAttribute("aria-pressed", st.notas[it.id] === n ? "true" : "false");
    const bars = [6,11,16,21].slice(0, n).map(h => '<i style="height:' + h + 'px"></i>').join("");
    b.innerHTML = '<span class="meter">' + bars + '</span><span class="col"><span class="lvn num">Nível ' + n +
      '</span><span class="lvname">' + DATA.niveis[k].nome + '</span>' + txt + '</span>';
    b.addEventListener("click", () => { st.notas[it.id] = n; save(); paintRail(); renderItem(); setTimeout(next, 130); });
    lad.appendChild(b);
  });
  paintRail();
  $("b-next").textContent = st.notas[it.id] ? "Avançar" : "Pular";
}

function renderPerc(){
  const box = $("perc"); box.innerHTML = "";
  DATA.percepcao.forEach((q, qi) => {
    const d = document.createElement("div"); d.className = "pq";
    const p = document.createElement("p"); p.textContent = q.q; d.appendChild(p);
    const c = document.createElement("div"); c.className = "chips";
    q.op.forEach(o => {
      const b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.textContent = o;
      b.setAttribute("aria-pressed", st.perc[qi] === o ? "true" : "false");
      b.addEventListener("click", () => { st.perc[qi] = o; save(); renderPerc(); });
      c.appendChild(b);
    });
    d.appendChild(c); box.appendChild(d);
  });
}

function medias(){
  return DATA.camadas.map(c => {
    const ns = c.itens.map(i => st.notas[i.id]).filter(Boolean);
    return {num:c.num, nome:c.nome, n:ns.length, tot:c.itens.length, media: ns.length ? ns.reduce((a,b)=>a+b,0)/ns.length : null};
  });
}
function geralDe(ms){ const v = ms.filter(x => x.media !== null); return v.length ? v.reduce((a,b)=>a+b.media,0)/v.length : null; }
function faixaDe(m){ if (m < 1.75) return DATA.faixas[0]; if (m < 2.5) return DATA.faixas[1]; if (m < 3.25) return DATA.faixas[2]; return DATA.faixas[3]; }
function entradaDe(ms){ let low = null; ms.forEach(m => { if (m.media !== null && (low === null || m.media < low.media)) low = m; }); return low; }
const f2 = v => v.toFixed(2).replace(".", ",");

function renderRes(){
  const ms = medias(), g = geralDe(ms), low = entradaDe(ms);
  $("r-emp").textContent = st.id.empresa || "Resultado";
  $("r-media").textContent = g === null ? "—" : f2(g);
  $("r-faixa").textContent = g === null ? "Sem respostas" : faixaDe(g).nome;
  $("r-foco").textContent = g === null ? "" : faixaDe(g).acao;
  const bars = $("r-bars"); bars.innerHTML = "";
  ms.forEach(m => {
    const pct = m.media ? ((m.media - 1) / 3) * 100 : 0;
    const el = document.createElement("div");
    el.className = "bar" + (m.media !== null && m.media < 2 ? " low" : "");
    el.innerHTML = '<div><div class="nm"></div><div class="track"><div class="fill" style="width:' + pct.toFixed(1) + '%"></div></div></div><div class="val num"></div>';
    el.querySelector(".nm").textContent = m.num + ". " + m.nome;
    el.querySelector(".val").textContent = m.media !== null ? f2(m.media) : "—";
    bars.appendChild(el);
  });
  $("r-entry").textContent = low ? (low.num + ". " + low.nome) : "—";
  renderSend();
}

// ---------- sending (Netlify Forms) ----------
let sending = false;
function renderSend(msg){
  const box = $("sendbox"); box.className = "sendbox glass"; box.innerHTML = "";
  const p = document.createElement("p"); const s = document.createElement("span"); s.className = "st"; p.appendChild(s); box.appendChild(p);
  if (st.enviado){
    box.classList.add("ok");
    s.textContent = "Respostas enviadas";
    p.appendChild(document.createTextNode(" em " + new Date(st.enviado).toLocaleString("pt-BR", {dateStyle:"short", timeStyle:"short"}) + ". Obrigado."));
    return;
  }
  if (msg){ box.classList.add("err"); s.textContent = msg; }
  else { s.textContent = "Ainda não enviado."; p.appendChild(document.createTextNode(" Marque a autorização e envie para a equipe do workshop.")); }
  const lab = document.createElement("label"); lab.className = "consent"; lab.style.marginTop = "6px";
  const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!st.ok;
  const t = document.createElement("span"); t.textContent = "Autorizo o envio destas respostas à equipe Cisco que organiza o workshop.";
  lab.appendChild(cb); lab.appendChild(t); box.appendChild(lab);
  const b = document.createElement("button"); b.className = "btn"; b.style.marginTop = "12px"; b.textContent = "Enviar respostas";
  b.disabled = !cb.checked;
  cb.addEventListener("change", () => { st.ok = cb.checked; $("f-ok").checked = cb.checked; save(); b.disabled = !cb.checked; });
  b.addEventListener("click", () => enviar());
  box.appendChild(b);
}

async function enviar(){
  if (sending || st.enviado) return;
  if (!st.ok){ renderSend("Falta marcar a autorização."); return; }
  if (!st.id.empresa){ renderSend("Falta o nome da empresa na primeira tela."); return; }
  sending = true; toast("Enviando…");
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
  ITENS.forEach(i => put("d" + i.id.replace(".", "_"), st.notas[i.id] || ""));
  DATA.percKeys.forEach((k, i) => put(k, st.perc[i] || ""));
  put("lacunas", st.fim.lacunas); put("driver", st.fim.driver); put("orcamento", st.fim.orcamento);
  put("quer_avaliacao", st.fim.quer); put("participantes", st.fim.quem); put("observacoes", st.fim.obs);
  put("consentimento", "sim"); put("versao", VERSAO);
  const quando = new Date().toISOString(); put("enviado_em", quando);
  try {
    const res = await fetch("/", { method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: body.toString() });
    if (!res.ok) throw new Error("HTTP " + res.status);
    st.enviado = quando; save(); toast("Respostas enviadas"); renderSend();
  } catch (e) {
    toast("Falha no envio"); renderSend("Não foi possível enviar agora.");
    const p = document.createElement("p"); p.className = "note";
    p.textContent = "Tente de novo em alguns instantes. Se persistir, use “Copiar resumo” e envie por e-mail ao organizador.";
    $("sendbox").appendChild(p);
  } finally { sending = false; }
}

function resumoTexto(){
  const ms = medias(), g = geralDe(ms), low = entradaDe(ms), L = [];
  L.push("AUTOAVALIAÇÃO DE MATURIDADE — CISCO SECURE NETWORKING");
  L.push("Empresa: " + (st.id.empresa||"—") + "   |   " + (st.id.nome||"—") + "   |   " + (st.id.area||"—"));
  if (EV || TRILHO || TIME) L.push("Contexto: " + [EV, TRILHO && ("Trilho " + TRILHO), TIME].filter(Boolean).join(" · "));
  L.push("");
  ms.forEach(m => L.push(m.num + ". " + m.nome + ": " + (m.media!==null?f2(m.media):"—") + "  (" + m.n + "/" + m.tot + " respondidas)"));
  L.push("");
  L.push("Média geral: " + (g!==null?f2(g):"—") + (g!==null ? "  —  " + faixaDe(g).nome : ""));
  L.push("Ponto de entrada: " + (low ? low.num + ". " + low.nome : "—"));
  L.push(""); L.push("Lacunas mais críticas:"); L.push(st.fim.lacunas || "—"); L.push("");
  L.push("Driver: " + (st.fim.driver||"—") + "   |   Orçamento: " + (st.fim.orcamento||"—") + "   |   Avaliação 3h: " + (st.fim.quer||"—"));
  L.push("Participantes sugeridos: " + (st.fim.quem||"—")); L.push("");
  L.push("Percepção — exposição e IA:");
  DATA.percepcao.forEach((q,i) => L.push("  " + q.q + " → " + (st.perc[i]||"—")));
  if (st.fim.obs){ L.push(""); L.push("Observações: " + st.fim.obs); }
  return L.join("\n");
}

async function copiar(txt, msg){
  try { await navigator.clipboard.writeText(txt); toast(msg); }
  catch(e){
    const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
    try{ document.execCommand("copy"); toast(msg); }catch(_){ toast("Não foi possível copiar"); }
    document.body.removeChild(ta);
  }
}
function baixar(){
  const nome = (st.id.empresa || "maturidade").normalize("NFKD").replace(/[^\w\-]+/g, "_");
  const url = URL.createObjectURL(new Blob([resumoTexto()], {type: "text/plain;charset=utf-8"}));
  const a = document.createElement("a"); a.href = url; a.download = nome + "-csn.txt"; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
}
let tid;
function toast(m){ const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tid); tid = setTimeout(() => t.classList.remove("on"), 2400); }

function lerIntro(){
  st.id = {empresa:$("f-emp").value.trim(), nome:$("f-nome").value.trim(), mail:$("f-mail").value.trim(), area:$("f-area").value};
  save();
}
function lerFim(){
  st.fim = {lacunas:$("f-lac").value.trim(), driver:$("f-drv").value, orcamento:$("f-orc").value,
            quer:$("f-quer").value, quem:$("f-quem").value.trim(), obs:$("f-obs").value.trim()};
  st.ok = $("f-ok").checked; save();
}
function closeLabel(){ return st.enviado ? "Ver resultado" : ($("f-ok").checked ? "Enviar e ver resultado" : "Ver resultado"); }

function render(){
  const prev = $("b-prev"), nx = $("b-next"), cnt = $("b-count");
  prev.disabled = step === 0; nx.hidden = false;
  if (step === 0){
    show("s-intro"); nx.textContent = "Começar"; cnt.textContent = TOTAL + " perguntas";
    nx.disabled = !$("f-emp").value.trim();
  } else if (step <= TOTAL){
    nx.disabled = false; show("s-quiz"); renderItem(); cnt.textContent = step + " de " + TOTAL;
  } else if (step === TOTAL + 1){
    nx.disabled = false; show("s-perc"); renderPerc(); nx.textContent = "Avançar"; cnt.textContent = "Percepção";
  } else if (step === TOTAL + 2){
    nx.disabled = false; show("s-close"); nx.textContent = closeLabel(); cnt.textContent = "Prioridades";
  } else {
    show("s-res"); renderRes(); nx.hidden = true; cnt.textContent = "Concluído";
  }
}
function next(){
  if (step === 0){ lerIntro(); if (!st.id.empresa){ $("f-emp").classList.add("invalid"); $("f-emp").focus(); return; } }
  if (step === TOTAL + 2){ lerFim(); if (st.ok && !st.enviado){ step++; render(); enviar(); return; } }
  if (step < TOTAL + 3){ step++; render(); }
}
function prev(){ if (step > 0){ if (step === TOTAL + 2) lerFim(); step--; render(); } }

$("b-next").addEventListener("click", next);
$("b-prev").addEventListener("click", prev);
$("f-emp").addEventListener("input", () => { $("f-emp").classList.remove("invalid"); if (step === 0) $("b-next").disabled = !$("f-emp").value.trim(); });
$("f-ok").addEventListener("change", () => { st.ok = $("f-ok").checked; save(); if (step === TOTAL + 2) $("b-next").textContent = closeLabel(); });
document.addEventListener("keydown", e => {
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return;
  if (step >= 1 && step <= TOTAL && e.key >= "1" && e.key <= "4"){
    const it = ITENS[step-1]; st.notas[it.id] = parseInt(e.key, 10); save(); renderItem(); setTimeout(next, 130); e.preventDefault();
  } else if (e.key === "ArrowRight"){ next(); }
  else if (e.key === "ArrowLeft"){ prev(); }
});
$("b-copy").addEventListener("click", () => copiar(resumoTexto(), "Resumo copiado"));
$("b-dl").addEventListener("click", baixar);
$("b-print").addEventListener("click", () => window.print());
$("b-reset").addEventListener("click", () => {
  if (!confirm("Isso apaga as respostas deste dispositivo. Continuar?")) return;
  st = {notas:{}, perc:{}, id:{}, fim:{}, enviado:null, ok:false}; save(); step = 0;
  ["f-emp","f-nome","f-mail","f-quem","f-lac","f-obs"].forEach(i => $(i).value = "");
  ["f-area","f-drv","f-orc","f-quer"].forEach(i => $(i).value = "");
  $("f-ok").checked = false; if (TIME) $("f-area").value = TIME;
  render();
});

if (st.id){ $("f-emp").value = st.id.empresa || ""; $("f-nome").value = st.id.nome || ""; $("f-mail").value = st.id.mail || ""; if (st.id.area) $("f-area").value = st.id.area; }
if (st.fim){ $("f-lac").value = st.fim.lacunas || ""; $("f-drv").value = st.fim.driver || ""; $("f-orc").value = st.fim.orcamento || "";
             $("f-quer").value = st.fim.quer || ""; $("f-quem").value = st.fim.quem || ""; $("f-obs").value = st.fim.obs || ""; }
$("f-ok").checked = !!st.ok;

buildRail();
const feitas = Object.keys(st.notas).length;
if (st.enviado) step = TOTAL + 3;
else if (feitas > 0 && feitas < TOTAL){ const idx = ITENS.findIndex(i => !st.notas[i.id]); step = idx === -1 ? TOTAL + 1 : idx + 1; }
else if (feitas === TOTAL) step = TOTAL + 1;
render();
