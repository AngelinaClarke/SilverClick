// SilverClick app: views, navigation and events. No inline handlers (works with a strict Content-Security-Policy).
const $app = document.getElementById("app");
// Obtain a session-bound CSRF token before any state-changing API request.
const _nativeFetch = window.fetch.bind(window);
let _csrfToken = "";
const _csrfReady = _nativeFetch(API_BASE + "/api/csrf", {credentials:"same-origin"})
  .then(r => r.ok ? r.json() : Promise.reject(new Error("CSRF")))
  .then(d => { _csrfToken = String(d.token || ""); }).catch(() => {});
window.fetch = (input, init = {}) => {
  const method = String(init.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
  if (!["POST","PUT","PATCH","DELETE"].includes(method)) return _nativeFetch(input, init);
  return _csrfReady.then(() => {
    const headers = new Headers(init.headers || {});
    if (_csrfToken) headers.set("X-CSRF-Token", _csrfToken);
    return _nativeFetch(input, {...init, headers, credentials:init.credentials || "same-origin"});
  });
};
let size = 20, STATUS = {}, currentUser = null, recentHistory = [];
let current = { fn: null, args: [] };
let seniorMode = false, chatHistory = [], chatMode = "normal";
const ANSWERS = [];

// ---------- small helpers ----------
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function md(s){ return esc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/^\s*[*-]\s+/gm,"• ").replace(/\n/g,"<br>"); }
const $ = id => document.getElementById(id);
function go(fn, ...args){ current = { fn, args }; fn(...args); }
function scores(){ try { return JSON.parse(localStorage.getItem("scores") || "{}"); } catch(e){ return {}; } }
function saveScore(id,p){ const s = scores(); s[id] = p; try { localStorage.setItem("scores", JSON.stringify(s)); } catch(e){} }
function readCount(){ try { return Number(localStorage.getItem("silverclick_practice_count") || 0); } catch(e){ return 0; } }
function addPracticeCount(label){ try { localStorage.setItem("silverclick_practice_count", String(readCount()+1)); } catch(e){} syncProgress(label); }
function userName(){ try { return localStorage.getItem("silverclick_name") || ""; } catch(e){ return ""; } }
function setUserName(v){ try { localStorage.setItem("silverclick_name", v.slice(0,40)); } catch(e){} }
function accountRequest(path, method="GET", body=null){ return fetch(API_BASE+path, { method, credentials:"same-origin", headers: body ? {"Content-Type":"application/json"} : {}, body: body ? JSON.stringify(body) : undefined }); }

// ---------- one place that draws a screen ----------
function show(html, opts = {}){
  Speech.stop();                                   // never keep talking after the screen changes
  Speech.setPage(opts.speak || "");
  $app.innerHTML = `<div class="view">${html}</div>`;
  if (opts.title) document.title = opts.title + " · SilverClick";
  markNav(opts.nav || null);
  if (!opts.noScroll) window.scrollTo({ top: 0 });
  const h = $app.querySelector("h1,h2"); if (h) { h.setAttribute("tabindex","-1"); h.focus({ preventScroll: true }); }
}
const NAV = [["home","🏠","nHome"],["learn","📚","nLearn"],["practice","📱","nPractice"],["scam","🛡️","nScam"],["chat","🤖","nHelper"],["sos","🆘","nSos"]];
function buildNav(){ const items = seniorMode ? NAV.filter(([id]) => ["home","practice","scam","sos"].includes(id)) : NAV; $("bottomNav").innerHTML = items.map(([id,ic,k]) => `<button type="button" data-act="nav" data-id="${id}" data-nav="${id}"><span aria-hidden="true">${ic}</span><small>${esc(u(k))}</small></button>`).join(""); }
function markNav(id){ document.querySelectorAll("#bottomNav [data-nav]").forEach(b => { const on = b.dataset.nav === id; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); }); }

// ---------- accounts and progress ----------
function mergeProgress(server){
  const loc = scores(), s = server.scores || {}, out = {};
  for (const k of new Set([...Object.keys(loc), ...Object.keys(s)])) out[k] = Math.max(Number(loc[k] ?? 0), Number(s[k] ?? 0));
  try { localStorage.setItem("scores", JSON.stringify(out)); } catch(e){}
  const done = [...new Set([...completedPractice(), ...(Array.isArray(server.completed_practices) ? server.completed_practices : [])])];
  try { localStorage.setItem("silverclick_practice_done", JSON.stringify(done)); localStorage.setItem("silverclick_practice_count", String(Math.max(readCount(), Number(server.practice_count) || 0))); } catch(e){}
  if (Array.isArray(server.history) && server.history.length) recentHistory = server.history;
}
async function pullAndMerge(){ try { const p = await accountRequest("/api/progress"); if (p.ok) mergeProgress((await p.json()).progress || {}); } catch(e){} }
async function refreshAccount(){
  try { const r = await accountRequest("/api/account"), d = await r.json(); currentUser = d.user || null; if (currentUser) { await pullAndMerge(); await syncProgress(); } } catch(e){}
}
async function syncProgress(label=""){
  if (!currentUser) return;
  const h = recentHistory.slice(-29); if (label) h.push(new Date().toLocaleString() + " — " + label); recentHistory = h;
  try { await accountRequest("/api/progress","POST",{ progress:{ scores:scores(), practice_count:readCount(), completed_practices:completedPractice(), history:h }}); } catch(e){}
}
async function exportAccountData(){
  try { const r = await accountRequest("/api/account/export"); const d = await r.json(); if(!r.ok) throw Error(d.error||"Export failed");
    const blob = new Blob([JSON.stringify(d,null,2)],{type:"application/json"}), url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url; a.download="silverclick-account-export.json"; a.click(); URL.revokeObjectURL(url);
  } catch(e){ alert(e.message); }
}
async function deleteAccount(){
  const password = $("deletePass").value;
  if (!password) { alert(u("deletePassword")); return; }
  if (!window.confirm(u("deleteWarning")+"\n\n"+u("deleteConfirm"))) return;
  try { const r=await accountRequest("/api/account/delete","POST",{password}); const d=await r.json(); if(!r.ok) throw Error(d.error||"Delete failed");
    currentUser=null; chatHistory=[]; try { ["scores","silverclick_practice_done","silverclick_practice_count","silverclick_name"].forEach(k=>localStorage.removeItem(k)); } catch(e){}
    alert(u("deleteSuccess")); go(home);
  } catch(e){ alert(e.message); }
}
async function accountSubmit(path, data){
  const m = $("accountMsg"); m.textContent = u("wait");
  try { const r = await accountRequest(path,"POST",data), d = await r.json(); if (!r.ok) throw Error(d.error || "Could not sign in");
    currentUser = d.user; await pullAndMerge(); await syncProgress(); go(dashboard);
  } catch(e){ m.textContent = e.message; }
}

// ---------- home ----------
const COLORS = {phone:["#2563eb","#1e3a8a"],net:["#0ea5a4","#0f766e"],wa:["#22c55e","#15803d"],pay:["#f59e0b","#b45309"],safe:["#ec4899","#9d174d"]};
const LICON = {phone:"📱",net:"🌐",wa:"💬",pay:"💳",safe:"🛡️"};
const cv = id => `--c:${COLORS[id][0]};--c2:${COLORS[id][1]}`;
const ring = (p, label) => `<span class="ring" style="--p:${p||0}" role="img" aria-label="${p||0}%"><b>${label ?? ((p||0)+"%")}</b></span>`;
const HERO_SVG = `<svg viewBox="0 0 260 260" class="hero-art" aria-hidden="true" focusable="false">
 <defs><linearGradient id="gph" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
 <circle cx="130" cy="130" r="112" fill="rgba(255,255,255,.12)"/><circle cx="130" cy="130" r="82" fill="rgba(255,255,255,.12)"/>
 <rect x="82" y="26" width="96" height="190" rx="22" fill="#0f172a"/><rect x="90" y="40" width="80" height="162" rx="12" fill="url(#gph)"/>
 <path d="M130 70l28 10v22c0 20-12 34-28 42-16-8-28-22-28-42V80z" fill="#fff"/><path d="M118 104l9 9 17-19" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
 <circle cx="130" cy="210" r="4" fill="#475569"/>
 <g class="float1"><circle cx="48" cy="70" r="20" fill="#fbbf24"/><text x="48" y="77" font-size="20" text-anchor="middle">💬</text></g>
 <g class="float2"><circle cx="214" cy="96" r="20" fill="#f472b6"/><text x="214" y="103" font-size="20" text-anchor="middle">💳</text></g>
 <g class="float3"><circle cx="206" cy="190" r="18" fill="#34d399"/><text x="206" y="197" font-size="18" text-anchor="middle">🔒</text></g></svg>`;

function home(){
  const sc = scores(), done = LESSONS.filter(l => sc[l.id] !== undefined).length, name = userName();
  const avg = done ? Math.round(LESSONS.reduce((a,l) => a + (sc[l.id] || 0), 0) / done) : 0;
  // today's mission: first untried lesson, otherwise the weakest one
  let mission = LESSONS.find(l => sc[l.id] === undefined), mk = "missionNew";
  if (!mission) { mission = LESSONS.reduce((a,l) => (sc[l.id] < sc[a.id] ? l : a), LESSONS[0]); mk = sc[mission.id] >= 100 ? "missionDone" : "missionRetry"; }
  show(`<section class="hero"><div class="hero-text"><span class="pill">${esc(tr("tagline"))}</span>
    <h1>${esc(u("welcome"))}${name ? ", " + esc(name) : ""}! <span class="wave" aria-hidden="true">👋</span></h1><p class="sub">${esc(tr("sub"))}</p>
    <div class="btn-row"><button class="btn cta" data-act="learn">${esc(u("startLearning"))} →</button><button class="btn light" data-act="dashboard">📊 ${esc(u("myDash"))}</button><button class="btn light" data-act="account">👤 ${esc(u("account"))}</button></div></div>${HERO_SVG}</section>
   <section class="mission"><div class="mission-ic" aria-hidden="true">${LICON[mission.id]}</div><div><small>${esc(u("mission"))}</small><b>${esc(lt(mission))}</b><p>${esc(u(mk))}</p></div>
    ${mk === "missionDone" ? "" : `<button class="btn cta small" data-act="lesson" data-id="${mission.id}">→</button>`}</section>
   <div class="stats"><div class="stat"><strong>${done}/${LESSONS.length}</strong><span>${esc(u("lessonsAtt"))}</span></div><div class="stat"><strong>${avg}%</strong><span>${esc(u("avgScore"))}</span></div><div class="stat"><strong>${readCount()}</strong><span>${esc(u("practiceDone"))}</span></div></div>
   <h2 class="section-title" id="lessons">${esc(u("learnTitle"))}</h2><p class="muted">${esc(u("learnSub"))}</p>
   <div class="lgrid">${LESSONS.map(l => `<button class="lcard" style="${cv(l.id)}" data-act="lesson" data-id="${l.id}"><span class="lc-ic" aria-hidden="true">${LICON[l.id]}</span><span class="lc-t">${esc(lt(l))}</span>${ring(sc[l.id])}</button>`).join("")}</div>
   <h2 class="section-title">${esc(u("toolsTitle"))}</h2>
   <div class="tgrid">
    <button class="tcard t-chat" data-act="chat"><span class="t-ic">🤖</span><b>${esc(tr("helper"))}</b><small>${esc(u("toolHelperSub"))}</small></button>
    <button class="tcard t-scam" data-act="scam"><span class="t-ic">🛡️</span><b>${esc(tr("scam"))}</b><small>${esc(u("toolScamSub"))}</small></button>
    <button class="tcard t-prac" data-act="practiceMenu"><span class="t-ic">📱</span><b>${esc(tr("practice"))}</b><small>${esc(u("toolPracticeSub"))}</small></button>
    <button class="tcard t-sos" data-act="sos"><span class="t-ic">🆘</span><b>${esc(tr("sos"))}</b><small>${esc(u("toolSosSub"))}</small></button></div>`,
   { nav:"home", speak: u("homeSpeak"), title: tr("tagline") });
}

// ---------- lessons and quiz ----------
function lesson(id){
  const l = LESSONS.find(x => x.id === id), steps = ls(l);
  show(`<button class="btn ghost" data-act="home">⬅ ${esc(tr("home"))}</button>
   <section class="page-head" style="${cv(id)}"><span class="big-ic" aria-hidden="true">${LICON[id]}</span><h2>${esc(lt(l))}</h2></section>
   <ol class="steps" style="${cv(id)}">${steps.map((s,i) => `<li><button type="button" class="step" data-act="tick" aria-pressed="false"><span class="num">${i+1}</span><span>${esc(s)}</span><span class="tickmark" aria-hidden="true">✓</span></button></li>`).join("")}</ol>
   <p class="hint">${esc(u("lessonTick"))}</p>
   <div class="btn-row"><button class="btn" data-act="playPage">🔊 ${esc(tr("read"))}</button><button class="btn cta" data-act="quiz" data-id="${id}">📝 ${esc(tr("quiz"))}</button></div>`,
   { nav:"learn", speak: steps.join(" "), title: lt(l) });
}
function shuffle(a){ for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function lq(l){ const t = I18N[lang].quiz && I18N[lang].quiz[l.id]; return t ? t.map(([q,o]) => ({q,o})) : l.quiz; }
function quiz(id){
  const l = LESSONS.find(x => x.id === id);
  show(`<button class="btn ghost" data-act="lesson" data-id="${id}">⬅ ${esc(tr("back"))}</button><h2>📝 ${esc(tr("quizT"))}</h2>
   ${lq(l).map((q,i) => `<fieldset class="card qcard"><legend>${i+1}. ${esc(q.q)}</legend>${shuffle(q.o.map((o,j)=>[o,j])).map(([o,j]) => `<label class="opt"><input type="radio" name="q${i}" value="${j}"><span>${esc(o)}</span></label>`).join("")}</fieldset>`).join("")}
   <p id="quizMsg" class="pmsg bad" role="alert"></p><button class="btn cta" data-act="submitQuiz" data-id="${id}">${esc(tr("submit"))}</button>`,
   { nav:"learn", speak: u("quizSpeak"), title: tr("quizT") });
}
function submitQuiz(id){
  const l = LESSONS.find(x => x.id === id); let right = 0, answered = 0;
  l.quiz.forEach((q,i) => { const c = document.querySelector(`input[name=q${i}]:checked`); if (c) { answered++; if (+c.value === q.a) right++; } });
  if (answered < l.quiz.length) { $("quizMsg").textContent = u("quizAnswerAll"); return; }
  const p = Math.round(right / l.quiz.length * 100); saveScore(id, p); syncProgress("Quiz completed: " + id + " (" + p + "%)");
  const n = p >= 100 ? 3 : p >= 50 ? 2 : p > 0 ? 1 : 0, msg = p >= 80 ? tr("well") : tr("tryagain");
  show(`<div class="result">${ring(p, `<span id="rn">0%</span>`)}<div class="stars" aria-hidden="true">${[1,2,3].map(k => `<span class="${k<=n?"on":""}">⭐</span>`).join("")}</div>
   <h2>${esc(tr("score"))}: ${p}%</h2><p>${esc(msg)}</p>
   <div class="btn-row"><button class="btn" data-act="lesson" data-id="${id}">${esc(tr("back"))}</button><button class="btn cta" data-act="home">${esc(tr("home"))}</button></div></div>`,
   { speak: tr("score") + " " + p + " " + msg, title: tr("score") });
  countUp(p); if (p >= 80) confetti();
}
function countUp(to){
  const el = $("rn"); if (!el) return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) { el.textContent = to + "%"; return; }
  const t0 = performance.now(); (function f(t){ const k = Math.min(1,(t-t0)/1100); el.textContent = Math.round(to*k) + "%"; if (k<1) requestAnimationFrame(f); })(t0);
}

// ---------- dashboard, badges, account ----------
function badges(){
  const sc = scores(), n = LESSONS.filter(l => sc[l.id] !== undefined).length, pr = readCount();
  const b = [["🌱","bFirst",n>=1],["🌐","bNet",sc.net!==undefined],["💬","bWa",sc.wa!==undefined],["💳","bPay",sc.pay!==undefined],["🛡️","bSafe",sc.safe!==undefined],["🏆","bMaster",n===5&&pr>=3],["📲","bPractice",completedPractice().length===10]];
  return b.map(([i,k,on]) => `<div class="badge ${on?"earned":""}"><span aria-hidden="true">${i}</span><b>${esc(u(k))}</b><small>${esc(on ? u("earned") : u("notEarned"))}</small></div>`).join("");
}
function dashboard(){
  const s = scores(), done = LESSONS.filter(l => s[l.id] !== undefined).length, avg = done ? Math.round(LESSONS.reduce((a,l) => a + (s[l.id]||0), 0) / done) : 0;
  show(`<button class="btn ghost" data-act="home">⬅ ${esc(tr("home"))}</button><h2>📊 ${esc(u("dashTitle"))}</h2>
   <div class="stats"><div class="stat"><strong>${done}/${LESSONS.length}</strong><span>${esc(u("lessonsAtt"))}</span></div><div class="stat"><strong>${avg}%</strong><span>${esc(u("avgScore"))}</span></div><div class="stat"><strong>${readCount()}</strong><span>${esc(u("practiceDone"))}</span></div></div>
   <div class="card"><label for="profileName">${esc(u("yourName"))}</label><div class="inline"><input id="profileName" maxlength="40" value="${esc(userName())}"><button class="btn" data-act="saveProfile">${esc(u("saveProfile"))}</button></div>
    <button class="btn ghost" data-act="account">👤 ${esc(u("account"))}</button></div>
   <h3 class="section-title">${esc(u("lessonProgress"))}</h3>${LESSONS.map(l => { const v = s[l.id]; return `<div class="card prow" style="${cv(l.id)}"><span class="lc-ic">${LICON[l.id]}</span><div><b>${esc(lt(l))}</b><div class="meter"><i style="width:${v||0}%"></i></div><small>${v===undefined ? esc(u("notAttempted")) : v + "% " + esc(u("latestScore"))}</small></div></div>`; }).join("")}
   <h3 class="section-title">🏅 ${esc(u("badgesT"))}</h3><div class="badges">${badges()}</div>
   <h3 class="section-title">${esc(u("recent"))}</h3><ul class="recent">${recentHistory.slice(-5).reverse().map(x => `<li>${esc(x)}</li>`).join("") || `<li>${esc(u("noActivity"))}</li>`}</ul>
   <p class="hint">${esc(currentUser ? u("synced") : u("localOnly"))}</p>`,
   { nav:"home", speak: u("dashTitle"), title: u("dashTitle") });
}
function account(){
  show(`<button class="btn ghost" data-act="home">⬅ ${esc(tr("home"))}</button><h2>👤 ${esc(u("accTitle"))}</h2>
   ${currentUser ? `<div class="card"><b>${esc(u("signedAs"))} ${esc(currentUser.display_name)}</b><p>@${esc(currentUser.username)}</p><div class="btn-row"><button class="btn" data-act="exportData">⬇ ${esc(u("exportData"))}</button><button class="btn" data-act="logout">${esc(u("signOut"))}</button></div></div><div class="card danger-zone"><h3>⚠️ ${esc(u("deleteAccount"))}</h3><p>${esc(u("deleteWarning"))}</p><label>${esc(u("deletePassword"))}<input id="deletePass" type="password" autocomplete="current-password" maxlength="128"></label><button class="btn danger" data-act="deleteAccount">${esc(u("deleteAccount"))}</button></div>` :
   `<div class="card"><h3>${esc(u("createAcc"))}</h3><p class="muted">${esc(u("accHint"))}</p>
     <label>${esc(u("nameL"))}<input id="regName" maxlength="40" autocomplete="name"></label><label>${esc(u("userL"))}<input id="regUser" maxlength="30" autocomplete="username"></label>
     <label>${esc(u("passL"))}<input id="regPass" type="password" minlength="8" maxlength="128" autocomplete="new-password"></label><button class="btn cta" data-act="register">${esc(u("createBtn"))}</button></div>
    <div class="card"><h3>${esc(u("haveAcc"))}</h3><label>${esc(u("userL"))}<input id="loginUser" autocomplete="username"></label><label>${esc(u("passL"))}<input id="loginPass" type="password" autocomplete="current-password"></label><button class="btn" data-act="login">${esc(u("signIn"))}</button></div>`}
   <p id="accountMsg" class="pmsg bad" role="status"></p>`, { nav:"home", title: u("accTitle") });
}

// ---------- helper chat ----------
function chat(){
  show(`<section class="page-head grad-chat"><span class="big-ic" aria-hidden="true">🤖</span><h2>${esc(tr("helper"))}</h2><p>${esc(u("chatIntro"))}</p></section>
   <div class="chips">${[1,2,3].map(i => `<button class="chip" data-act="suggest" data-q="${esc(u("q"+i))}">${["📶","🖼️","🕵️"][i-1]} ${esc(u("chip"+i))}</button>`).join("")}<button class="chip alt" data-act="translator">🌐 ${esc(TR_UI[lang].open)}</button></div>
   <div class="chat-modes" role="group" aria-label="Answer style"><button class="chip ${chatMode==='simple'?'active':''}" data-act="chatMode" data-mode="simple">✨ ${esc(u("explainSimple"))}</button><button class="chip ${chatMode==='steps'?'active':''}" data-act="chatMode" data-mode="steps">🪜 ${esc(u("stepByStep"))}</button><button class="chip" data-act="chatMode" data-mode="normal">↺ ${esc(u("normal"))}</button></div>
   <div id="log" class="chat-panel" role="log" aria-live="polite"><div class="msg bot"><span class="avatar" aria-hidden="true">🤖</span><div class="bubble">${esc(u("chatEx"))}</div></div></div>
   <div class="composer"><input id="q" maxlength="500" aria-label="${esc(u("chatPh"))}" placeholder="${esc(u("chatPh"))}" autocomplete="off"><button class="btn mic" data-act="listen" aria-label="${esc(u("voiceIn"))}">🎙️</button><button class="btn cta" data-act="ask">${esc(u("send"))} ➤</button></div>`,
   { nav:"chat", speak: u("chatIntro"), title: tr("helper") });
  $("q").addEventListener("keydown", e => { if (e.key === "Enter") ask(); });
}
function micStart(onText, langCode){
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return alert(u("micNo"));
  Speech.stop();
  const r = new R(); r.lang = langCode; r.continuous = false; r.interimResults = false;
  r.onresult = e => onText(e.results[0][0].transcript);
  r.onerror = e => alert(e.error === "not-allowed" ? u("micDenied") : u("micFail"));
  try { r.start(); } catch(e){ alert(u("micFail")); }
}
async function ask(){
  const box = $("q"), q = box.value.trim(); if (!q) return;
  const log = $("log"); Speech.stop();
  log.insertAdjacentHTML("beforeend", `<div class="msg me"><div class="bubble">${esc(q)}</div></div>`); box.value = "";
  log.insertAdjacentHTML("beforeend", `<div class="msg bot" id="typing"><span class="avatar" aria-hidden="true">🤖</span><div class="bubble dots" aria-label="${esc(u("thinking"))}"><i></i><i></i><i></i></div></div>`);
  log.scrollTop = log.scrollHeight;
  try {
    const r = await fetch(API_BASE + "/api/chat", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ question:q, lang, history:chatHistory.slice(-8), mode:chatMode }) });
    const d = await r.json(); const tp = $("typing"); if (tp) tp.remove();
    if (!r.ok) throw new Error(r.status === 503 ? "" : (d.error || ""));
    const answer = String(d.answer || "");
    chatHistory.push({role:"user",content:q},{role:"assistant",content:answer}); chatHistory = chatHistory.slice(-8);
    ANSWERS.push(answer); const i = ANSWERS.length - 1;
    log.insertAdjacentHTML("beforeend", `<div class="msg bot"><span class="avatar" aria-hidden="true">🤖</span><div class="bubble">${md(answer)}<div class="btn-row tight"><button class="btn small" data-act="listenAns" data-i="${i}">🔊 ${esc(u("listenAns"))}</button><button class="btn small ghost" data-act="report">⚑ ${esc(u("report"))}</button></div></div></div>`);
    Speech.setPage(answer); log.scrollTop = log.scrollHeight;
    if (Speech.auto) Speech.speak(answer);
  } catch(e){
    const tp = $("typing"); if (tp) tp.remove();
    log.insertAdjacentHTML("beforeend", `<div class="msg bot err"><span class="avatar" aria-hidden="true">⚠️</span><div class="bubble">${esc(e.message || u("helperOffline"))}</div></div>`);
  }
}
async function reportScamResult(){
  const feedback = prompt(u("scamFeedbackAsk")); if (!feedback) return;
  try { const r = await accountRequest("/api/feedback","POST",{feedback:"Scam checker review: "+feedback.slice(0,400)}); if(!r.ok) throw Error(); alert(u("reportThanks")); } catch(e){ alert(u("reportFail")); }
}
async function reportAnswer(){
  const feedback = prompt(u("reportAsk")); if (!feedback) return;
  try { const r = await accountRequest("/api/feedback","POST",{ feedback }); if (!r.ok) throw Error(); alert(u("reportThanks")); } catch(e){ alert(u("reportFail")); }
}

// ---------- translator ----------
function translator(){
  const t = TR_UI[lang] || TR_UI.en;
  show(`<button class="btn ghost" data-act="chat">← ${esc(t.back)}</button><h2>🌐 ${esc(t.title)}</h2>
   <div class="card"><label>${esc(t.source)}<select id="srcLang"><option value="auto">Auto</option><option value="en">English</option><option value="kn">ಕನ್ನಡ</option><option value="ta">தமிழ்</option><option value="hi">हिन्दी</option></select></label>
   <p><b>${esc(t.target)}: ${esc(LANG_NATIVE[lang])}</b></p><textarea id="sourceText" rows="5" maxlength="1500" placeholder="${esc(t.placeholder)}"></textarea>
   <div class="btn-row"><button class="btn" data-act="listenT">${esc(t.listen)}</button><button class="btn cta" data-act="translateNow">${esc(t.translate)}</button></div></div>
   <p class="hint">${esc(t.voiceHelp)}</p><div id="translationResult" aria-live="polite"></div>`, { nav:"chat", title: t.title, speak: t.title });
}
async function translateNow(){
  const el = $("sourceText"), val = el.value.trim(); if (!val) return;
  const out = $("translationResult"), t = TR_UI[lang] || TR_UI.en; out.textContent = t.busy;
  try {
    const r = await fetch(API_BASE + "/api/translate", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ text: val, source_lang: $("srcLang").value, target_lang: lang }) });
    const d = await r.json(); if (!r.ok) throw Error(d.error || t.error);
    const text = String(d.text || ""); Speech.setPage(text);
    out.innerHTML = `<div class="card"><b>${esc(t.result)}</b><p class="trtext">${md(text)}</p><button class="btn" data-act="playPage">${esc(t.repeat)}</button></div>`;
  } catch(e){ out.textContent = e.message || t.error; }
}

// ---------- scam checker ----------
function scam(){
  const x = SC[lang] || SC.en;
  show(`<section class="page-head grad-scam"><span class="big-ic" aria-hidden="true">🛡️</span><h2>${esc(u("scamTitle"))}</h2><p>${esc(u("scamHero"))}</p></section>
   <p class="muted">${esc(x.prompt)}</p>
   <div class="chips"><span class="chips-l">${esc(u("exTry"))}:</span><button class="chip" data-act="example" data-k="exKycText">📩 ${esc(u("exKyc"))}</button><button class="chip" data-act="example" data-k="exPrizeText">🎁 ${esc(u("exPrize"))}</button><button class="chip" data-act="example" data-k="exSafeText">🏦 ${esc(u("exSafe"))}</button></div>
   <label class="sr-only" for="m">${esc(x.input)}</label><textarea id="m" rows="5" maxlength="1000" placeholder="${esc(x.placeholder)}"></textarea>
   <div class="btn-row"><button class="btn cta big" data-act="check">🔍 ${esc(x.scan)}</button><button class="btn ghost" data-act="paste">📋 ${esc(u("paste"))}</button><button class="btn ghost" data-act="clearScam">✖ ${esc(u("clear"))}</button></div>
   <div id="res" aria-live="polite"></div><p class="hint">${esc(x.disclaimer)}</p>`, { nav:"scam", speak: x.prompt, title: u("scamTitle") });
}
async function check(){
  const m = $("m").value.trim(); if (!m) return; const x = SC[lang] || SC.en, res = $("res"); res.innerHTML = `<div class="card scanning"><span class="spin" aria-hidden="true"></span> ${esc(x.checking)}</div>`;
  try {
    const r = await fetch(API_BASE + "/api/scam", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ message:m, lang }) });
    const d = await r.json(); if (!r.ok) throw new Error(d.error || "Scan failed");
    const why = [...new Set([...(d.codes||[]), ...(d.urls||[]).flatMap(u2 => u2.reason_codes||[])].map(c => (RS[lang] && RS[lang][c]) || RS.en[c] || "").filter(Boolean))];
    const risk = Math.max(0, Math.min(100, Number(d.risk_score||0))), level = d.risk_level || "unknown";
    const icon = {low:"✅",medium:"⚠️",high:"🚨",critical:"⛔",unknown:"❓"}[level] || "❓";
    const levelText = x[level] || x.unknown, cat = (SCAM_CATEGORIES[lang]||SCAM_CATEGORIES.en)[d.category_code] || x.review;
    const urlRows = (d.urls||[]).map(v => `<li><b>${esc(v.host||"URL")}</b> — ${esc(x.urlScore)}: ${Number(v.score||0)}/100 — ${v.reputation && v.reputation.checked && v.reputation.checked.length ? esc(v.reputation.checked.join(", ")) : esc(x.noProvider)}${v.reputation && v.reputation.findings && v.reputation.findings.length ? ` · <strong>${esc(v.reputation.findings.map(f=>f.provider+": "+f.threat).join("; "))}</strong>` : ""}${v.reputation && v.reputation.errors && v.reputation.errors.length ? ` · ${esc(v.reputation.errors.join("; "))}` : ""}${v.reputation && v.reputation.feed_updated ? ` · feed updated ${esc(v.reputation.feed_updated)}` : ""}</li>`).join("");
    const tip = level === "unknown" ? x.unknownNote : ["medium","high","critical"].includes(level) ? x.tips : x.ok;
    res.innerHTML = `<div class="result-card lvl-${level}"><div class="rc-top"><div class="gauge lvl-${level}" style="--p:${risk}" role="img" aria-label="${risk}/100"><b>${risk}</b><small>/100</small></div>
      <div><div class="rc-level"><span aria-hidden="true">${icon}</span> ${esc(levelText)}</div><div class="rc-cat">${esc(x.category)}: <b>${esc(cat)}</b></div></div></div>
      ${d.suspicious_url ? `<p class="rc-link">🔗 ${esc(x.linkFound)}</p>` : ""}${why.length ? `<ul class="why">${why.map(v => `<li>${esc(v)}</li>`).join("")}</ul>` : ""}
      ${urlRows ? `<p><b>${esc(u("liveChecks"))}</b></p><ul>${urlRows}</ul>` : `<p class="hint">${esc(u("noLive"))}: this message was checked for text patterns, but no URL reputation lookup was possible because no link was present.</p>`}${d.phone_signals&&d.phone_signals.length?`<p><b>Contact-number warning</b></p><ul>${d.phone_signals.map(v=>`<li>${esc(v.masked)} — ${esc(v.reason)}</li>`).join("")}</ul>`:""}<p class="hint">${esc(d.analysis_scope||"")}</p><p class="hint">${esc(u("checkedAt"))}: ${esc(d.checked_at||"")}</p><p class="hint">${esc(d.training_note||"")}</p><p class="rc-tip">${esc(tip)}</p>
      <div class="btn-row tight"><button class="btn small" data-act="playPage">🔊 ${esc(tr("read"))}</button><button class="btn small ghost" data-act="reportScam">⚑ ${esc(u("scamFeedback"))}</button></div></div>`;
    Speech.setPage(levelText + ". " + (why.join(". ")) + ". " + tip);
    res.scrollIntoView({ behavior:"smooth", block:"nearest" });
  } catch(e){ res.innerHTML = `<div class="card err">${esc(e.message && e.message !== "Scan failed" ? e.message : sc("offline"))}</div>`; }
}

// ---------- emergency help ----------
function sos(){
  const steps = [1,2,3,4,5].map(i => xt("s"+i));
  show(`<section class="page-head grad-sos"><span class="big-ic" aria-hidden="true">🆘</span><h2>${esc(xt("sosTitle"))}</h2></section>
   <a class="btn call big" href="tel:1930">${esc(xt("callBtn"))}</a>
   <ol class="steps sos-steps" style="--c:#dc2626;--c2:#991b1b">${steps.map((s,i) => `<li><button type="button" class="step" data-act="tick" aria-pressed="false"><span class="num">${i+1}</span><span>${esc(s)}</span><span class="tickmark" aria-hidden="true">✓</span></button></li>`).join("")}</ol>
   <a class="btn web" href="https://cybercrime.gov.in" target="_blank" rel="noopener">${esc(xt("webBtn"))}</a><p class="hint">${esc(xt("sosNote"))}</p>
   <div class="btn-row"><button class="btn" data-act="playPage">🔊 ${esc(tr("read"))}</button></div>`, { nav:"sos", speak: steps.join(" "), title: xt("sosTitle") });
}

// ---------- accessibility ----------
function changeSize(n){ size = Math.min(32, Math.max(16, size + n)); document.body.style.fontSize = Math.max(size, seniorMode ? 22 : 16) + "px"; }
function toggleContrast(){ const on = document.body.classList.toggle("contrast"); $("contrastBtn").setAttribute("aria-pressed", String(on)); }
function toggleSenior(){ seniorMode = !seniorMode; document.body.classList.toggle("senior-mode", seniorMode); document.body.style.fontSize = Math.max(size, seniorMode ? 22 : 16) + "px"; buildNav(); try{localStorage.setItem("sc_senior", seniorMode?"1":"0");}catch(e){} const b=$("seniorBtn"); if(b){b.setAttribute("aria-pressed",String(seniorMode));b.title=seniorMode?u("seniorOn"):u("seniorOff");} }
function setChatMode(mode){ chatMode = ["normal","simple","steps"].includes(mode)?mode:"normal"; if(current.fn===chat) go(chat); }
function setLang(v){
  lang = v; try { localStorage.setItem("lang", v); } catch(e){}
  Speech.stop(); document.documentElement.lang = v;
  Speech.initDock(); buildNav(); $("foot").textContent = "SilverClick · " + tr("sub");
  if (current.fn) current.fn(...current.args);
}

// ---------- event delegation ----------
const ACTIONS = {
  home: () => go(home), nav: d => ({ home: () => go(home), learn: () => { go(home); const el = $("lessons"); if (el) el.scrollIntoView({behavior:"smooth"}); }, practice: () => go(practiceMenu), scam: () => go(scam), chat: () => go(chat), sos: () => go(sos) })[d.id](),
  learn: () => { if (current.fn !== home) go(home); const el = $("lessons"); if (el) el.scrollIntoView({ behavior:"smooth" }); },
  lesson: d => go(lesson, d.id), quiz: d => go(quiz, d.id), submitQuiz: d => submitQuiz(d.id),
  tick: (d, el) => { const on = el.getAttribute("aria-pressed") !== "true"; el.setAttribute("aria-pressed", String(on)); el.classList.toggle("done", on); },
  dashboard: () => go(dashboard), account: () => go(account), exportData: exportAccountData, deleteAccount, saveProfile: () => { setUserName($("profileName").value.trim()); go(dashboard); },
  register: () => accountSubmit("/api/register", { display_name: $("regName").value.trim(), username: $("regUser").value.trim(), password: $("regPass").value }),
  login: () => accountSubmit("/api/login", { username: $("loginUser").value.trim(), password: $("loginPass").value }),
  logout: async () => { try { await accountRequest("/api/logout","POST",{}); } catch(e){} currentUser = null; go(home); },
  chat: () => go(chat), ask, suggest: d => { $("q").value = d.q; ask(); }, listen: () => micStart(t => { const b = $("q"); if (b) b.value = t; }, SPEECH[lang] || "en-IN"),
  listenAns: d => Speech.speak(ANSWERS[+d.i]), report: reportAnswer, translator: () => go(translator), translateNow,
  listenT: () => micStart(t => { const b = $("sourceText"); if (b) b.value = t; }, ($("srcLang").value === "auto" ? SPEECH[lang] : SPEECH[$("srcLang").value]) || "en-IN"),
  scam: () => go(scam), check, reportScam: reportScamResult, example: d => { $("m").value = u(d.k); $("m").focus(); }, clearScam: () => { $("m").value = ""; $("res").innerHTML = ""; },
  paste: async () => { try { const t = await navigator.clipboard.readText(); $("m").value = t.slice(0,1000); } catch(e){ $("m").focus(); } },
  sos: () => go(sos), playPage: () => Speech.playPage(),
  practiceMenu: () => go(practiceMenu),
  pstart: d => { window.scrollTo({ top: 0 }); practiceStart(d.id); current = { fn: practiceDraw, args: [false] }; },
  pexit: () => go(practiceMenu), pback: practiceBack, pnext: () => { practiceNext(); if (!PS.id) return; }, prestart: () => { if (!PS.id) return; practiceRestart(); current = { fn: practiceDraw, args: [false] }; },
  plisten: () => Speech.speak($("pInstr").textContent), phint: practiceHint,
  size: d => changeSize(+d.n), contrast: toggleContrast, senior: toggleSenior, chatMode: d => setChatMode(d.mode)
};
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t || t.disabled) return;
  const fn = ACTIONS[t.dataset.act]; if (fn) { if (t.tagName === "A" && t.getAttribute("href") && t.dataset.act === "home") e.preventDefault(); fn(t.dataset, t, e); }
});
document.getElementById("lang").addEventListener("change", e => setLang(e.target.value));
document.addEventListener("change", e => { if (e.target && e.target.id === "practiceLevel") { practiceLevel = e.target.value; if (current.fn === practiceMenu) go(practiceMenu); } });
document.addEventListener("keydown", e => { if (e.key === "Escape") Speech.stop(); });
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".btn,.lcard,.tcard,.act-card,.chip"); if (!b || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const r = b.getBoundingClientRect(), d = document.createElement("span"); d.className = "rip"; d.style.left = (e.clientX-r.left)+"px"; d.style.top = (e.clientY-r.top)+"px"; b.appendChild(d); setTimeout(() => d.remove(), 600);
});
function confetti(){
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const c = ["#f59e0b","#ec4899","#22c55e","#3b82f6","#a855f7","#ffd43b"];
  for (let i=0;i<46;i++){ const e = document.createElement("i"); e.className = "cf"; e.style.cssText = `left:${Math.random()*100}vw;background:${c[i%6]};animation-delay:${Math.random()*.6}s;animation-duration:${2+Math.random()*1.4}s`; document.body.appendChild(e); setTimeout(() => e.remove(), 4200); }
}

// ---------- start ----------
document.getElementById("lang").value = lang; document.documentElement.lang = lang;
fetch(API_BASE + "/api/status").then(r => r.json()).then(j => { STATUS = j; }).catch(() => {});
Speech.initDock(); buildNav();
try { seniorMode = localStorage.getItem("sc_senior")==="1"; } catch(e) {}
if (seniorMode) { document.body.classList.add("senior-mode"); document.body.style.fontSize = Math.max(size,22)+"px"; $("seniorBtn").setAttribute("aria-pressed","true"); }
buildNav();
refreshAccount().finally(() => go(home));
