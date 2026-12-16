// SilverClick Practice Phone: ten interactive pretend-phone activities.
// Step TEXT and HINTS come from PRACTICE_I18N (same step counts in all four languages);
// the pretend-phone SCREENS below are language-neutral and use labels from PL (ui_i18n.js).
// Nothing here talks to a real app, number or payment system.
const PRACTICE_IDS = ["wifi","contact","call","whatsapp","photo","video","maps","search","upi","sms"];
const PRACTICE_ICONS = {wifi:"📶",contact:"👤",call:"📞",whatsapp:"💬",photo:"🖼️",video:"🎥",maps:"🗺️",search:"🌐",upi:"💳",sms:"✉️"};
const PS = { id:null, step:0, done:[] };           // current activity state (done[i] = step i completed)
const PRACTICE_LEVELS = {wifi:"beginner",contact:"beginner",call:"beginner",whatsapp:"intermediate",photo:"beginner",video:"intermediate",maps:"intermediate",search:"intermediate",upi:"advanced",sms:"intermediate"};
let practiceLevel = "all";

const px = () => PRACTICE_I18N[lang] || PRACTICE_I18N.en;
function completedPractice(){ try { return JSON.parse(localStorage.getItem("silverclick_practice_done") || "[]"); } catch(e){ return []; } }
const norm = s => String(s||"").toLowerCase().replace(/[^\p{L}\p{N} ]/gu,"").replace(/\s+/g," ").trim();

// ---------- tiny screen builders ----------
const tap = (inner, ok, cls="", extra="") => `<button type="button" class="pt ${cls}" data-pt="${ok?1:0}" ${extra}>${inner}</button>`;
const bar = (title, back=true) => `<div class="p-bar">${back?'<span aria-hidden="true">‹</span>':""}<b>${esc(title)}</b></div>`;
const toast = msg => `<div class="p-toast">${esc(msg)}</div>`;
const APPS = [["settings","⚙️","settings"],["contacts","👥","contacts"],["phone","📞","phone"],["whatsapp","💬","whatsapp"],
              ["maps","🗺️","maps"],["browser","🌐","browser"],["messages","✉️","messages"],["pay","💳","pay"],["camera","📷","camera"],["clock","⏰","clock"]];
function homeScreen(target, done){
  return `<div class="p-home-grid">${APPS.map(([id,ic,key])=>tap(`<span class="app-ic app-${id}">${ic}</span><small>${esc(pl(key))}</small>`, id===target, "app")).join("")}</div>${done?toast("✓"):""}`;
}
const row = (txt, ok, icon="", extra="") => tap(`<span>${icon}</span><span>${esc(txt)}</span><span class="chev" aria-hidden="true">›</span>`, ok, "row", extra);
function typeBox(expect, placeholder, shown, chip){
  return `<div class="typebox"><input class="pinput" data-expect="${esc(expect)}" value="${esc(shown||"")}" placeholder="${esc(placeholder)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(placeholder)}">
  <button type="button" class="chip-type" data-fill="${esc(chip)}">${esc(chip)}</button></div><p class="tip">${esc(pl("pTypeTip"))}</p>`;
}
const chatHeader = (who, icons) => `<div class="p-bar chat"><span aria-hidden="true">‹</span><span class="av">${esc(who[0])}</span><b>${esc(who)}</b><span class="icons">${icons||""}</span></div>`;

// ---------- the ten activities: one function per step ----------
const SCREENS = {
 wifi: [
  d => homeScreen("settings", d),
  d => bar(pl("settings")) + ["wifi","bluetooth","display","sound"].map(k => row(pl(k), k==="wifi", {wifi:"📶",bluetooth:"🔷",display:"🔆",sound:"🔊"}[k])).join(""),
  d => bar(pl("wifi")) + row("HomeNet", true, "📶") + row("Neighbour_WiFi", false, "🔒") + row("CafeGuest", false, "📶"),
  d => bar("HomeNet") + `<div class="p-card center"><div class="big">📶</div><b>HomeNet</b></div>` + tap(esc(pl("connect")), true, "bigbtn green") + tap(esc(pl("cancel")), false, "bigbtn grey") + (d?toast(pl("connectedTo")):"")
 ],
 contact: [
  d => homeScreen("contacts", d),
  d => bar(pl("contacts")) + row("Daughter", false, "👩") + row("Rahul", false, "👨") + tap(`＋ ${esc(pl("addContact"))}`, true, "bigbtn blue") + tap("🔍", false, "round grey"),
  d => bar(pl("newContact")) + `<label class="flabel">${esc(pl("name"))}</label>` + typeBox("alex", pl("name"), d?"Alex":"", "Alex") + `<label class="flabel">${esc(pl("number"))}</label><div class="fake-input">98XXXXXXXX</div>`,
  d => bar(pl("newContact")) + `<div class="p-card"><b>${esc(pl("name"))}:</b> Alex</div>` + tap(esc(pl("save")), true, "bigbtn green") + tap(esc(pl("cancel")), false, "bigbtn grey") + (d?toast(pl("savedMsg")):"")
 ],
 call: [
  d => homeScreen("phone", d),
  d => bar(pl("phone")) + row("Daughter", true, "👩") + row("Dr. Rao", false, "🩺") + row("Rahul", false, "👨"),
  d => `<div class="p-card center callcard"><div class="big">👩</div><b>Daughter</b></div><div class="callrow">${tap("📞",true,"round green big",`aria-label="${esc(pl("call"))}"`)}${tap("✖",false,"round red big",`aria-label="${esc(pl("cancel"))}"`)}</div>` + (d?toast(pl("calling")):"")
 ],
 whatsapp: [
  d => homeScreen("whatsapp", d),
  d => bar(pl("whatsapp")) + row("Friend", false, "🧑") + row("Grandson", true, "👦") + row("Daughter", false, "👩"),
  d => chatHeader("Grandson") + `<div class="chatbody"></div>` + typeBox("hello", pl("typeMsg"), d?"Hello!":"", "Hello!"),
  d => chatHeader("Grandson") + `<div class="chatbody">${d?`<div class="bubble me">Hello! ✓✓</div>`:""}</div><div class="sendrow"><div class="fake-input grow">Hello!</div>${tap("➤",true,"round green",`aria-label="${esc(pl("send"))}"`)}${tap("🎤",false,"round grey",`aria-label="mic"`)}</div>` + (d?toast(pl("sentMsg")):"")
 ],
 photo: [
  d => homeScreen("whatsapp", d),
  d => bar(pl("whatsapp")) + row("Friend", true, "🧑") + row("Grandson", false, "👦") + row("Daughter", false, "👩"),
  d => chatHeader("Friend") + `<div class="chatbody"></div><div class="sendrow"><div class="fake-input grow">${esc(pl("typeMsg"))}</div>${tap("📎",true,"round blue",`aria-label="${esc(pl("attach"))}"`)}${tap("🎤",false,"round grey")}${tap("😊",false,"round grey")}</div>`,
  d => bar(pl("photos")) + `<div class="gallery">${["🌸","🏞️","🎂","👨‍👩‍👧","🐶","🍛"].map(e=>tap(e,true,"tile")).join("")}</div>`,
  d => bar(pl("photos")) + `<div class="p-card center"><div class="big huge">🌸</div></div>` + tap(`➤ ${esc(pl("send"))}`, true, "bigbtn green") + tap(esc(pl("cancel")), false, "bigbtn grey") + (d?toast(pl("photoSent")):"")
 ],
 video: [
  d => homeScreen("whatsapp", d),
  d => bar(pl("whatsapp")) + row("Friend", false, "🧑") + row("Grandson", false, "👦") + row("Daughter", true, "👩"),
  d => chatHeader("Daughter", tap("📞",false,"round tiny grey",`aria-label="${esc(pl("voiceCall"))}"`) + tap("🎥",true,"round tiny green",`aria-label="${esc(pl("videoCall"))}"`) + tap("⋮",false,"round tiny grey")) + `<div class="chatbody"></div>` + (d?toast(pl("videoCalling")):"")
 ],
 maps: [
  d => homeScreen("maps", d),
  d => `<div class="mapview">🗺️</div>` + tap(`🔍 ${esc(pl("searchHere"))}`, true, "searchbar") + `<div class="mapbtns">${tap("🧭",false,"round grey")}${tap("📚",false,"round grey")}</div>`,
  d => tap(`🔍 City`, false, "searchbar nohit") + row("City Library", true, "📚") + row("Bus Stand", false, "🚌") + row("Hospital", false, "🏥"),
  d => `<div class="mapview small">🗺️</div><div class="p-card"><b>City Library</b><br><small>1.2 km</small></div><div class="btnrow">${tap(`➜ ${esc(pl("directions"))}`,true,"bigbtn blue")}${tap(esc(pl("share")),false,"bigbtn grey")}${tap(esc(pl("saveP")),false,"bigbtn grey")}</div>` + (d?toast(pl("route")):"")
 ],
 search: [
  d => homeScreen("browser", d),
  d => bar(pl("browser"), false) + tap(`🔍 ${esc(pl("searchBar"))}`, true, "searchbar") + `<div class="p-card center muted"><div class="big">🌐</div></div>`,
  d => bar(pl("browser"), false) + typeBox("weather today", pl("searchBar"), d?"weather today":"", "weather today"),
  d => bar(pl("browser"), false) + `<div class="sendrow"><div class="fake-input grow">weather today</div>${tap("🎤",false,"round grey")}</div>` + tap(`🔍 ${esc(pl("search"))}`, true, "bigbtn blue") + (d?`<div class="p-card"><b>☀️ ${esc(pl("results"))}</b></div>`:"")
 ],
 upi: [
  d => homeScreen("pay", d),
  d => bar(pl("pay")) + `<p class="demo-tag">DEMO</p>` + row("Demo Shop", true, "🏪") + row("+91 98XXXXXXXX", false, "❓"),
  d => bar(pl("payTo") + " · Demo Shop") + `<div class="p-card center"><small>${esc(pl("amount"))}</small><div class="big amt">₹10</div></div>` + tap(esc(pl("review")), true, "bigbtn blue") + tap(esc(pl("enterPin")), false, "bigbtn grey", `data-msg="pinWarn"`),
  d => bar(pl("payDemo")) + `<div class="p-card center"><div class="big">✅</div><b>Demo Shop · ₹10</b><p>${esc(pl("noMoney"))}</p></div>` + tap(esc(pl("understand")), true, "bigbtn green") + tap(esc(pl("enterPin")), false, "bigbtn grey", `data-msg="pinWarn"`)
 ],
 sms: [
  d => homeScreen("messages", d),
  d => bar(pl("messages")) + tap(`<span>👩</span><span>${esc(pl("smsMom"))}</span>`, false, "row sms", `data-msg="safeMsg"`) + tap(`<span>🏦</span><span>${esc(pl("smsOtp"))}</span>`, false, "row sms", `data-msg="safeMsg"`) + tap(`<span>🎁</span><span>${esc(pl("smsPrize"))}</span>`, true, "row sms warnrow"),
  d => bar(pl("messages")) + `<div class="p-card sms-open">🎁 <b>${esc(pl("smsPrize"))}</b></div>` + tap(`🚩 ${esc(pl("report"))}`, true, "bigbtn red") + tap(`🔗 ${esc(pl("openLink"))}`, false, "bigbtn grey", `data-msg="linkWarn"`) + tap(`↩ ${esc(pl("replyOtp"))}`, false, "bigbtn grey", `data-msg="otpWarn"`) + (d?toast(pl("reported")):""),
  d => `<div class="p-card center remind"><div class="big">🛡️</div><h3>${esc(pl("reminderT"))}</h3><p>${esc(pl("reminderB"))}</p></div>` + tap(esc(pl("understand")), true, "bigbtn green")
 ]
};

// ---------- menu ----------
function practiceMenu(){
  PS.id = null;
  const x = px(), done = completedPractice();
  const visibleTasks = PRACTICE_IDS.map((k,i)=>({k,i})).filter(({k})=>practiceLevel==="all"||PRACTICE_LEVELS[k]===practiceLevel);
  show(`<button class="btn ghost" data-act="home">⬅ ${tr("home")}</button>
  <section class="page-head grad-practice"><h2>📱 ${esc(x.title)}</h2><p>${esc(x.choose)}</p>
   <div class="meter"><i style="width:${done.length*10}%"></i></div><small>${done.length}/10 ${esc(pl("pCount"))}</small></section>
  <label class="practice-level-label">${esc(pl("difficulty"))}<select id="practiceLevel"><option value="all">${esc(pl("levelAll"))}</option><option value="beginner" ${practiceLevel==="beginner"?"selected":""}>${esc(pl("levelBeginner"))}</option><option value="intermediate" ${practiceLevel==="intermediate"?"selected":""}>${esc(pl("levelIntermediate"))}</option><option value="advanced" ${practiceLevel==="advanced"?"selected":""}>${esc(pl("levelAdvanced"))}</option></select></label>
  <div class="act-grid">${visibleTasks.map(({k,i})=>`<button class="act-card ${done.includes(k)?"is-done":""}" data-act="pstart" data-id="${k}"><span class="act-ic">${PRACTICE_ICONS[k]}</span><span class="act-t">${esc(x.tasks[i][0])}</span><span class="act-n">${i+1}</span><small class="level-pill">${esc(pl("level"+PRACTICE_LEVELS[k][0].toUpperCase()+PRACTICE_LEVELS[k].slice(1)))}</small>${done.includes(k)?'<span class="act-ok" aria-label="done">✓</span>':""}</button>`).join("")}</div>
  <div class="card warn-card"><b>${esc(x.upiWarning)}</b></div>`,
  {speak: x.choose, title: x.title, nav: "practice"});
}

// ---------- one activity ----------
function practiceStart(id){ PS.id = id; PS.step = 0; PS.done = []; practiceDraw(true); }
function practiceDraw(speakIt){
  const x = px(), i = PRACTICE_IDS.indexOf(PS.id), task = x.tasks[i]; if (!task) return practiceMenu();
  const steps = task[1], n = steps.length, s = PS.step, isDone = !!PS.done[s], last = s === n-1;
  const text = steps[s];
  show(`<div class="pa">
   <div class="pa-top"><button class="btn ghost small" data-act="pexit">✕ ${esc(pl("pExit"))}</button><h2>${PRACTICE_ICONS[PS.id]} ${esc(task[0])}</h2></div>
   <div class="stepper" aria-label="${esc(x.step)} ${s+1} ${esc(x.of)} ${n}">${steps.map((_,k)=>`<i class="${PS.done[k]?"ok":k===s?"cur":""}"></i>`).join("")}</div>
   <div class="instr"><span class="instr-n">${esc(x.step)} ${s+1}/${n}</span><p id="pInstr">${esc(text)}</p>
     <div class="instr-btns"><button class="btn small" data-act="plisten">🔊 ${esc(pl("pListen"))}</button><button class="btn small ghost" data-act="phint">💡 ${esc(x.hint)}</button></div>
     <p id="pHint" class="hint-box" role="status"></p><p id="pMsg" class="pmsg ${isDone?"good":""}" role="status">${isDone?esc(pl("pStepDone")):esc(pl("pTapHint"))}</p></div>
   <div class="phone ${isDone?"is-done":""}"><div class="p-notch"></div><div class="p-status"><span>9:41</span><span>${esc(x.demo.split("·").pop().trim())}</span><span>📶 🔋</span></div>
     <div class="p-screen" id="pScreen">${SCREENS[PS.id][s](isDone)}</div><div class="p-homebar"></div></div>
   <div class="pa-nav"><button class="btn" data-act="pback" ${s===0?"disabled":""}>‹ ${esc(pl("pBack"))}</button>
     <button class="btn ghost" data-act="prestart">↻ ${esc(pl("pRestart"))}</button>
     <button class="btn primary" data-act="pnext" ${isDone?"":"disabled"}>${esc(last?pl("pFinish"):pl("pNext"))} ›</button></div></div>`,
   {speak: text, title: task[0], nav: "practice", noScroll: true});
  if (isDone) restoreTyped();
  if (speakIt && Speech.auto) Speech.speak(text);
}
function restoreTyped(){ document.querySelectorAll("#pScreen .pinput").forEach(el=>{ el.readOnly = true; }); }

function stepSuccess(){
  if (PS.done[PS.step]) return;
  PS.done[PS.step] = true;
  const keep = document.querySelector("#pScreen .pinput");
  const typed = keep ? keep.value : "";
  const scr = document.getElementById("pScreen"), i = PRACTICE_IDS.indexOf(PS.id);
  scr.innerHTML = SCREENS[PS.id][PS.step](true);
  const inp = scr.querySelector(".pinput"); if (inp) { inp.value = typed; inp.readOnly = true; }
  document.querySelector(".phone").classList.add("is-done");
  const m = document.getElementById("pMsg"); m.textContent = pl("pStepDone"); m.className = "pmsg good";
  document.querySelectorAll(".stepper i").forEach((el,k)=>{ el.className = PS.done[k] ? "ok" : k===PS.step ? "cur" : ""; });
  const nb = document.querySelector('[data-act="pnext"]'); if (nb) { nb.disabled = false; nb.classList.add("pulse"); }
  if (!(Speech.state === "speaking")) { /* keep it quiet: the toast + message are enough */ }
}
function stepWrong(btn){
  const m = document.getElementById("pMsg"), key = btn && btn.dataset.msg;
  m.textContent = key ? pl(key) : xt("wrong"); m.className = "pmsg bad";
  const ph = document.querySelector(".phone"); ph.classList.remove("shake"); void ph.offsetWidth; ph.classList.add("shake");
  if (key && Speech.auto) Speech.speak(pl(key));
}
function practiceHint(){
  const x = px(), i = PRACTICE_IDS.indexOf(PS.id), hint = x.tasks[i][2][PS.step];
  const box = document.getElementById("pHint"); if (box) box.textContent = x.hintPrefix + hint;
  document.querySelectorAll("#pScreen .pulse").forEach(el=>el.classList.remove("pulse"));
  const target = document.querySelector('#pScreen [data-pt="1"]') || document.querySelector("#pScreen .chip-type");
  if (target) { target.classList.add("pulse"); target.scrollIntoView({block:"nearest", behavior:"smooth"}); }
  Speech.speak(hint);
}
function practiceNext(){
  if (!PS.done[PS.step]) { const m = document.getElementById("pMsg"); if (m) { m.textContent = pl("pDoStep"); m.className = "pmsg bad"; } return; }
  const n = px().tasks[PRACTICE_IDS.indexOf(PS.id)][1].length;
  if (PS.step >= n-1) return practiceFinish();
  PS.step++; practiceDraw(true);
}
function practiceBack(){ if (PS.step > 0) { PS.step--; practiceDraw(true); } }
function practiceRestart(){ PS.step = 0; PS.done = []; practiceDraw(true); }

function practiceFinish(){
  const x = px(), i = PRACTICE_IDS.indexOf(PS.id), task = x.tasks[i], done = completedPractice();
  if (!done.includes(PS.id)) { done.push(PS.id); try { localStorage.setItem("silverclick_practice_done", JSON.stringify(done)); } catch(e){} }
  addPracticeCount("Practice Phone completed: " + PS.id);
  const all = done.length === PRACTICE_IDS.length, msg = x.done + " " + task[0] + ". " + (all ? pl("pAllDone") : "");
  show(`<div class="finish"><div class="trophy" aria-hidden="true">🏆</div><h2>${esc(x.doneTitle)}</h2>
   <p>${esc(x.done)} <b>${esc(task[0])}</b></p><div class="meter big"><i style="width:${done.length*10}%"></i></div><p><b>${done.length}/10</b> ${esc(pl("pCount"))}</p>
   ${all?`<p class="good-msg">🎉 ${esc(pl("pAllDone"))}</p>`:""}
   <div class="btn-row"><button class="btn primary" data-act="practiceMenu">${esc(x.again)}</button><button class="btn" data-act="prestart">↻ ${esc(pl("pRestart"))}</button><button class="btn ghost" data-act="home">${esc(x.home)}</button></div></div>`,
   {speak: msg, title: x.doneTitle, nav: "practice"});
  confetti();
  if (Speech.auto) Speech.speak(msg);
}

// ---------- events inside the phone ----------
document.addEventListener("click", e => {
  const phone = e.target.closest(".phone"); if (!phone || !PS.id) return;
  const fill = e.target.closest("[data-fill]");
  if (fill) { if (PS.done[PS.step]) return; const inp = phone.querySelector(".pinput"); inp.value = fill.dataset.fill; checkTyped(inp); return; }
  const b = e.target.closest("[data-pt]"); if (!b) return;
  if (PS.done[PS.step]) return;
  if (b.dataset.pt === "1") stepSuccess(); else stepWrong(b);
});
document.addEventListener("input", e => { if (e.target.classList && e.target.classList.contains("pinput") && PS.id) checkTyped(e.target); });
function checkTyped(inp){ if (PS.done[PS.step]) return; if (norm(inp.value) === norm(inp.dataset.expect)) stepSuccess(); }
