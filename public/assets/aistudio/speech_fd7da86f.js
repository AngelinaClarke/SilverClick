// SilverClick voice manager.
// - One speech job at a time: starting anything new, changing page or changing language stops the old one.
// - Play / Pause / Resume / Stop work for both browser voices and the optional Sarvam server voice.
// - Voice choice ranks exact locale (kn-IN, ta-IN, hi-IN), then natural/online voices.
// - If the device has no voice for the language it says so clearly instead of reading in a wrong voice.
const Speech = (() => {
  const ss = window.speechSynthesis || null;
  const hasTTS = !!(ss && typeof SpeechSynthesisUtterance !== "undefined");
  let token = 0;            // bumped on every start/stop; stale callbacks compare against it
  let state = "idle";       // idle | loading | speaking | paused
  let chunks = [], idx = 0;
  let audio = null, audioUrl = null, abortCtl = null;
  let pageText = "", lastText = "", notice = "";
  let startTimer = null;
  let rate = 0.92, auto = true, selectedVoiceName = "";
  try { rate = parseFloat(localStorage.getItem("sc_rate")) || 0.92; auto = localStorage.getItem("sc_auto") !== "0"; selectedVoiceName = localStorage.getItem("sc_voice") || ""; } catch (e) {}

  // ---------- text preparation ----------
  function clean(t) {
    return String(t || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/[*_`#>]+/g, " ")
      .replace(/^\s*[-•]\s+/gm, "")
      .replace(/https?:\/\/\S+/g, " link ")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}️‍]/gu, " ")
      .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
      .replace(/\s+/g, " ").trim();
  }
  function split(text, max = 170) {
    const sentences = text.match(/[^.!?।\n]+[.!?।]*/g) || [text];
    const out = []; let cur = "";
    for (const raw of sentences) {
      const s = raw.trim(); if (!s) continue;
      if (s.length > max) {                         // very long sentence: cut at spaces
        if (cur) { out.push(cur); cur = ""; }
        let rest = s;
        while (rest.length > max) { let cut = rest.lastIndexOf(" ", max); if (cut < 40) cut = max; out.push(rest.slice(0, cut)); rest = rest.slice(cut).trim(); }
        cur = rest; continue;
      }
      if ((cur + " " + s).trim().length > max && cur) { out.push(cur); cur = s; } else cur = (cur + " " + s).trim();
    }
    if (cur) out.push(cur);
    return out.length ? out : [text];
  }

  // ---------- voices ----------
  function loadVoices() {
    return new Promise(resolve => {
      if (!hasTTS) return resolve([]);
      const have = ss.getVoices(); if (have && have.length) return resolve(have);
      let done = false;
      const finish = () => { if (done) return; done = true; ss.removeEventListener && ss.removeEventListener("voiceschanged", finish); resolve(ss.getVoices() || []); };
      ss.addEventListener && ss.addEventListener("voiceschanged", finish);
      setTimeout(finish, 1200);                     // some browsers never fire the event
    });
  }
  function pickVoice(voices, code) {
    const want = code.toLowerCase(), base = want.split("-")[0];
    const selected = voices.find(v => v.name === selectedVoiceName && String(v.lang||"").toLowerCase().startsWith(base));
    if (selected) return selected;
    let best = null, bestScore = -1;
    for (const v of voices) {
      const l = String(v.lang || "").replace("_", "-").toLowerCase();
      if (l.split("-")[0] !== base) continue;
      let s = 10;
      if (l === want) s += 50; else if (l.endsWith("-in")) s += 30;
      if (/natural|neural|online|enhanced|premium/i.test(v.name)) s += 25;
      if (/google/i.test(v.name)) s += 15;
      if (!v.localService) s += 5;
      if (v.default) s += 2;
      if (s > bestScore) { bestScore = s; best = v; }
    }
    return best;
  }

  // ---------- UI (the voice dock) ----------
  const $ = id => document.getElementById(id);
  const safeText = value => String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render() {
    const dock = $("voiceDock"); if (!dock) return;
    const busy = state !== "idle";
    $("vPlay").disabled = false;
    $("vPause").disabled = state !== "speaking";
    $("vResume").disabled = state !== "paused";
    $("vStop").disabled = !busy;
    dock.dataset.state = state;
    const msg = notice || (state === "speaking" ? u("vSpeaking") : state === "paused" ? u("vPaused") : state === "loading" ? u("vLoading") : "");
    const el = $("vStatus"); el.textContent = msg; el.classList.toggle("warn", !!notice);
  }
  function initDock() {
    const dock = $("voiceDock"); if (!dock) return;
    dock.innerHTML = `<div class="dock-row" role="group" aria-label="${u("vGroup")}">
      <button type="button" id="vPlay" class="vbtn play" data-v="play"><span aria-hidden="true">▶</span><b>${u("vPlay")}</b></button>
      <button type="button" id="vPause" class="vbtn" data-v="pause"><span aria-hidden="true">⏸</span><b>${u("vPause")}</b></button>
      <button type="button" id="vResume" class="vbtn" data-v="resume"><span aria-hidden="true">⏯</span><b>${u("vResume")}</b></button>
      <button type="button" id="vStop" class="vbtn stop" data-v="stop"><span aria-hidden="true">⏹</span><b>${u("vStop")}</b></button>
      <label class="vsel"><span>${u("vSpeed")}</span><select id="vRate" aria-label="${u("vSpeed")}">
        <option value="0.75">${u("vSlow")}</option><option value="0.92">${u("vNormal")}</option><option value="1.1">${u("vFast")}</option></select></label>
      <label class="vsel"><span>${u("vVoice")}</span><select id="vVoice" aria-label="${u("vVoice")}"><option value="">${u("vAutoVoice")}</option></select></label>
      <label class="vauto"><input type="checkbox" id="vAuto"><span>${u("vAuto")}</span></label>
    </div><p id="vStatus" class="vstatus" role="status" aria-live="polite"></p>`;
    const r = $("vRate"); r.value = String(rate); if (r.value !== String(rate)) r.value = "0.92";
    r.addEventListener("change", () => { rate = parseFloat(r.value) || 0.92; try { localStorage.setItem("sc_rate", String(rate)); } catch (e) {} if (state === "speaking") restartCurrent(); });
    loadVoices().then(voices => {
      const sel = $("vVoice"); if (!sel) return;
      const options = voices.filter(v => /^(en|kn|ta|hi)(-|$)/i.test(v.lang||""));
      sel.innerHTML = `<option value="">${u("vAutoVoice")}</option>` + options.map(v => `<option value="${safeText(v.name)}">${safeText(v.name)} · ${safeText(v.lang)}</option>`).join("");
      sel.value = selectedVoiceName;
      sel.addEventListener("change", () => { selectedVoiceName = sel.value; try { localStorage.setItem("sc_voice", selectedVoiceName); } catch(e) {} if (state === "speaking") restartCurrent(); });
    });
    const a = $("vAuto"); a.checked = auto;
    a.addEventListener("change", () => { auto = a.checked; try { localStorage.setItem("sc_auto", auto ? "1" : "0"); } catch (e) {} if (!auto) stop(); });
    dock.addEventListener("click", e => {
      const b = e.target.closest("[data-v]"); if (!b) return;
      ({ play: playPage, pause, resume, stop })[b.dataset.v]();
    });
    render();
  }

  // ---------- core ----------
  function clearTimers() { if (startTimer) { clearTimeout(startTimer); startTimer = null; } }
  function stop() {
    token++; clearTimers();
    if (abortCtl) { try { abortCtl.abort(); } catch (e) {} abortCtl = null; }
    if (audio) { try { audio.pause(); } catch (e) {} audio.onended = audio.onerror = null; audio = null; }
    if (audioUrl) { try { URL.revokeObjectURL(audioUrl); } catch (e) {} audioUrl = null; }
    if (hasTTS) { try { ss.cancel(); } catch (e) {} }
    chunks = []; idx = 0; state = "idle"; notice = ""; render();
  }
  function setNotice(msg) { notice = msg; state = "idle"; render(); }

  async function speak(text, opts = {}) {
    stop();                                         // always cancel the previous instruction first
    const t = clean(text);
    if (!t) { notice = u("vNothing"); render(); return false; }
    lastText = text;
    const my = token;
    state = "loading"; render();
    const code = (typeof SPEECH !== "undefined" && SPEECH[lang]) || "en-IN";

    // 1) optional Sarvam voice from the server
    if (typeof STATUS !== "undefined" && STATUS.sarvam_tts && !opts.browserOnly && !selectedVoiceName) {
      try {
        abortCtl = new AbortController();
        const r = await fetch(API_BASE + "/api/tts", { method: "POST", signal: abortCtl.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t.slice(0, 2500), lang }) });
        if (!r.ok) throw new Error("tts");
        const blob = await r.blob();
        if (my !== token) return false;
        audioUrl = URL.createObjectURL(blob); audio = new Audio(audioUrl); audio.playbackRate = rate / 0.92;
        audio.onended = () => { if (my === token) stop(); };
        audio.onerror = () => { if (my === token) { stop(); speak(text, { browserOnly: true }); } };
        await audio.play();
        if (my !== token) return false;
        state = "speaking"; render(); return true;
      } catch (e) { if (my !== token) return false; /* fall through to the browser voice */ }
    }

    // 2) browser / device voice
    if (!hasTTS) { setNotice(u("vNoSupport")); return false; }
    const voices = await loadVoices();
    if (my !== token) return false;
    const voice = pickVoice(voices, code);
    if (!voice && voices.length && lang !== "en") { setNotice(u("vNoVoice", { lang: LANG_NATIVE[lang] })); return false; }
    chunks = split(t); idx = 0; state = "speaking"; render();
    run(my, voice, code);
    return true;
  }

  function run(my, voice, code) {
    if (my !== token) return;
    if (idx >= chunks.length) { stop(); return; }
    const piece = chunks[idx];
    const ut = new SpeechSynthesisUtterance(piece);
    ut.lang = (voice && voice.lang) || code; if (voice) ut.voice = voice;
    ut.rate = rate; ut.pitch = 1;
    let started = false;
    ut.onstart = () => { started = true; clearTimers(); };
    ut.onend = () => { if (my !== token || state !== "speaking") return; idx++; run(my, voice, code); };
    ut.onerror = ev => {
      if (my !== token) return;
      if (ev.error === "canceled" || ev.error === "interrupted") return;
      if (/language|voice|synthesis/.test(ev.error || "")) setNotice(u("vNoVoice", { lang: LANG_NATIVE[lang] })); else stop();
    };
    clearTimers();
    startTimer = setTimeout(() => { if (my === token && !started && state === "speaking") { stop(); setNotice(u("vNoVoice", { lang: LANG_NATIVE[lang] })); } }, 6000);
    try { ss.speak(ut); } catch (e) { setNotice(u("vNoSupport")); }
  }
  function restartCurrent() { if (lastText) speak(lastText); }

  function pause() {
    if (state !== "speaking") return;
    if (audio) { audio.pause(); state = "paused"; render(); return; }
    token++; clearTimers();                         // invalidate callbacks, remember the chunk index
    try { ss.cancel(); } catch (e) {}
    state = "paused"; render();
  }
  async function resume() {
    if (state !== "paused") return;
    if (audio) { try { await audio.play(); state = "speaking"; render(); } catch (e) { stop(); } return; }
    const my = ++token; state = "speaking"; render();
    const voices = await loadVoices(); if (my !== token) return;
    const code = SPEECH[lang] || "en-IN";
    run(my, pickVoice(voices, code), code);
  }
  function playPage() { return speak(pageText || lastText); }
  function setPage(t) { pageText = t || ""; }

  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden && state === "speaking") pause(); });
  if (hasTTS && ss.addEventListener) ss.addEventListener("voiceschanged", () => {});

  return { speak, stop, pause, resume, playPage, setPage, initDock, render, get auto() { return auto; }, get state() { return state; }, clean, supported: hasTTS };
})();
