/* Sarr Studios browser demo — 100% client-side, canned replies, nothing leaves the browser. */
(() => {
  const canvas = document.getElementById('demoStage');
  const talkBtn = document.getElementById('demoTalk');
  const sendBtn = document.getElementById('demoSend');
  const input = document.getElementById('demoInput');
  const chat = document.getElementById('demoChat');
  const statusEl = document.getElementById('demoStatus');
  if (!canvas || !talkBtn) return;

  const ctx = canvas.getContext('2d');
  const TEAL = '#3ee9d0';
  const AMBER = '#facc15';
  const RED = '#ff5252';
  const GREEN = '#52e09b';
  const WHITE = '#f2fffd';
  const INK = '#e8fffb';
  const DIM = '#8db8b3';

  let state = 'idle';
  let phase = 0;
  let lastTs = 0;
  let dpr = 1;
  let w = 0, h = 0;

  let recognition = null;
  let thinkingTimer = null;
  let speechTimer = null;
  let brainPattern = null;
  let patternSeed = 0;

  const STATUS = {
    idle: 'Tap TALK and speak — sample replies only',
    listening: 'Listening… speak now, or tap STOP',
    thinking: 'Sarr is thinking…',
    speaking: 'Sarr is speaking… tap STOP to hush',
  };

  function setState(next) {
    state = next;
    statusEl.textContent = STATUS[next] || '';
    talkBtn.classList.toggle('listening', next === 'listening');
    talkBtn.classList.toggle('speaking', next === 'speaking');
    talkBtn.classList.toggle('thinking', next === 'thinking');
    const label = talkBtn.querySelector('span');
    if (label) label.textContent = (next === 'idle' || next === 'thinking') ? 'TALK' : 'STOP';
    if (next === 'thinking') brainPattern = makeBrainPattern();
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, Math.round(rect.width * 0.42));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function addBubble(text, who) {
    const div = document.createElement('div');
    div.className = 'demo-bubble ' + who;
    div.textContent = text;
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
  }

  function replyFor(inputText) {
    const q = (inputText || '').toLowerCase();
    if (q.includes('who are you') || q.includes('what are you') || q.includes('your name'))
      return "I'm Sarr — See, Analyze, React, Report. This is a browser demo with sample replies; the real app runs on your own PC with OpenCode.";
    if (q.includes('need') || q.includes('require') || q.includes('setup') || q.includes('install') || q.includes('work'))
      return 'The full app needs a Windows or Linux PC running OpenCode plus the Sarr Voice bridge on the same Wi-Fi, with the bridge address set in Settings.';
    if (q.includes('voice') || q.includes('setting'))
      return 'In the real app, Settings lets you pick from twelve voices, change the silence pause, turn on open mic, and switch to Demo mode with no PC.';
    if (q.includes('icon') || q.includes('shield') || q.includes('brain'))
      return 'The white shield, teal eye and amber voice bars are the Sarr mark — and the red dot traces around the shield like a security scanner.';
    if (q.includes('privacy') || q.includes('data'))
      return 'In full mode your recordings stay on your PC and transcribe locally with Whisper; only reply text goes to Microsoft Edge TTS for speech.';
    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('good morning') || q.includes('good evening'))
      return "Hello. I'm Sarr. Demo mode is working — ask me about the app, my voice, privacy, or the shield and brain.";
    if (q.includes('time'))
      return "It's " + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.';
    if (q.includes('demo') || q.includes('test'))
      return 'This is the browser demo: sample replies spoken by your browser, with the mic wave, thinking brain and speaking wave all drawn here locally.';
    if (q.includes('book'))
      return 'The S.A.R.R novel is in development — a quiet science-fiction story about a security intelligence that watches over a house.';
    return 'Demo mode heard: "' + inputText + '". In the real app that would go to the OpenCode bridge on your PC for a real answer.';
  }

  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = speechSynthesis.getVoices();
    const preferred = ['Google US English', 'Samantha', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Zira'];
    for (const name of preferred) {
      const found = voices.find(v => v.name.includes(name));
      if (found) return found;
    }
    return voices.find(v => (v.lang || '').toLowerCase().startsWith('en-us')) || voices.find(v => (v.lang || '').toLowerCase().startsWith('en')) || null;
  }

  function finishSpeaking() {
    if (speechTimer) { clearTimeout(speechTimer); speechTimer = null; }
    if (state === 'speaking') setState('idle');
  }

  function speak(text, onDone) {
    setState('speaking');
    const finish = () => {
      finishSpeaking();
      if (typeof onDone === 'function') onDone();
    };
    if (!('speechSynthesis' in window)) {
      statusEl.textContent = 'Speech synthesis is not available in this browser — reply shown above.';
      speechTimer = setTimeout(finish, 1400);
      return;
    }
    try {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 1.04;
      utterance.pitch = 1.0;
      const voice = pickVoice();
      if (voice) utterance.voice = voice;
      utterance.onend = finish;
      utterance.onerror = finish;
      speechSynthesis.speak(utterance);
      const estimated = Math.max(2500, text.length * 62);
      speechTimer = setTimeout(finish, estimated + 4000);
    } catch (err) {
      speechTimer = setTimeout(finish, 1600);
    }
  }

  const NAV_ROUTES = [
    { name: 'the book', target: 'book.html', aliases: ['book', 'novel', 'manuscript', 'read the book', 'sarr book'] },
    { name: 'the dashboards', target: 'index.html#home', aliases: ['dashboards', 'dashboard', 'home assistant', 'security dashboards', 'sarr dashboards'] },
    { name: 'the S.A.R.R Console', target: 'index.html#console', aliases: ['console', 'sarr console'] },
    { name: 'S.A.R.R Voice', target: 'index.html#voice', aliases: ['voice', 'sarr voice', 'voice app'] },
    { name: 'the live dashboard demo', target: 'demo/', aliases: ['live demo', 'dashboard demo', 'hud demo', 'interactive demo'] },
    { name: 'the progress page', target: 'progress.html', aliases: ['progress', 'updates', 'roadmap'] },
    { name: 'the privacy policy', target: 'privacy.html', aliases: ['privacy', 'privacy policy'] },
    { name: 'the contact section', target: 'index.html#contact', aliases: ['contact', 'contact page', 'get in touch', 'email'] },
    { name: 'the home page', target: 'index.html', aliases: ['home', 'home page', 'start', 'top', 'main page'] },
  ];

  function navIntentFor(inputText) {
    const raw = (inputText || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const hasTrigger = /\b(take me|go to|open|show me|navigate|bring me|switch to|jump to)\b/.test(raw);
    const cleaned = raw
      .replace(/\b(please|can you|could you|take me|go to|open|show me|navigate|bring me|switch to|jump to|to|the|a|an|page|section|on this site|site|tab)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    for (const route of NAV_ROUTES) {
      for (const alias of route.aliases) {
        if (cleaned === alias) return route;
        if (hasTrigger && alias.length > 3 && raw.includes(alias)) return route;
      }
      if (hasTrigger && cleaned === route.aliases[0]) return route;
    }
    return null;
  }

  function goToRoute(route) {
    const line = 'Opening ' + route.name + '.';
    addBubble(line, 'sarr');
    speak(line, () => {
      window.location.href = route.target;
    });
  }

  function handleUserText(text) {
    const t = (text || '').trim();
    if (!t || state === 'thinking') return;
    stopVoiceInput();
    addBubble(t, 'user');
    const route = navIntentFor(t);
    if (route) {
      goToRoute(route);
      return;
    }
    setState('thinking');
    const delay = 900 + Math.random() * 500;
    thinkingTimer = setTimeout(() => {
      thinkingTimer = null;
      if (state !== 'thinking') return;
      const reply = replyFor(t);
      addBubble(reply, 'sarr');
      speak(reply);
    }, delay);
  }

  function stopVoiceInput() {
    if (recognition) {
      try { recognition.onend = null; recognition.onerror = null; recognition.onresult = null; recognition.abort(); } catch (_) {}
      recognition = null;
    }
  }

  function startVoiceInput() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      statusEl.textContent = 'Voice recognition is not available in this browser — type a message below instead.';
      setState('idle');
      return;
    }
    setState('listening');
    try {
      recognition = new SR();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        let finalText = '';
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) finalText += res[0].transcript;
          else interim += res[0].transcript;
        }
        if (interim) statusEl.textContent = 'Listening… ' + interim.trim();
        if (finalText.trim()) handleUserText(finalText);
      };
      recognition.onerror = (event) => {
        recognition = null;
        if (state !== 'listening') return;
        setState('idle');
        const msg = event && event.error === 'not-allowed' ? 'Microphone permission is needed for voice input — type below instead.'
          : event && event.error === 'no-speech' ? "Didn't catch that. Tap TALK and try again, or type below."
          : 'Demo voice input is not available here — type a message below instead.';
        statusEl.textContent = msg;
      };
      recognition.onend = () => {
        recognition = null;
        if (state === 'listening') {
          setState('idle');
          statusEl.textContent = "Didn't catch that. Tap TALK and try again, or type below.";
        }
      };
      recognition.start();
    } catch (_) {
      recognition = null;
      setState('idle');
      statusEl.textContent = 'Demo voice input could not start — type a message below instead.';
    }
  }

  talkBtn.addEventListener('click', () => {
    if (state === 'idle') {
      startVoiceInput();
    } else if (state === 'listening') {
      stopVoiceInput();
      setState('idle');
    } else if (state === 'speaking') {
      try { speechSynthesis.cancel(); } catch (_) {}
      finishSpeaking();
    }
  });

  function sendTyped() {
    const text = input.value;
    input.value = '';
    if (!text.trim()) return;
    if (state === 'listening') { stopVoiceInput(); setState('idle'); }
    if (state === 'speaking') { try { speechSynthesis.cancel(); } catch (_) {} finishSpeaking(); }
    handleUserText(text);
  }
  sendBtn.addEventListener('click', sendTyped);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendTyped(); });
  document.querySelectorAll('[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd') || '';
      if (!cmd) return;
      if (state === 'listening') { stopVoiceInput(); setState('idle'); }
      if (state === 'speaking') { try { speechSynthesis.cancel(); } catch (_) {} finishSpeaking(); }
      handleUserText(cmd);
    });
  });

  /* ---------------- canvas drawing ---------------- */

  function lerpColor(a, b, t) {
    const pa = hexToRgb(a), pb = hexToRgb(b);
    const r = Math.round(pa[0] + (pb[0] - pa[0]) * t);
    const g = Math.round(pa[1] + (pb[1] - pa[1]) * t);
    const bl = Math.round(pa[2] + (pb[2] - pa[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }
  function hexToRgb(hex) {
    const v = hex.replace('#', '');
    return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
  }
  function rgba(hex, alpha) {
    const c = hexToRgb(hex);
    return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
  }

  function drawBars(phase, opts) {
    const { bars, level, palette, taper } = opts;
    const cy = h / 2;
    const padX = Math.max(16, w * 0.05);
    const usable = w - padX * 2;
    const step = usable / bars;
    const maxH = h * 0.72;
    const center = (bars - 1) / 2;
    for (let i = 0; i < bars; i++) {
      const d = Math.abs(i - center);
      const dist = center === 0 ? 0 : d / center;
      const env = Math.pow(Math.max(0, 1 - dist), taper || 1.5);
      const wobble = 0.5 + 0.5 * Math.sin(Math.PI * 2 * (phase * opts.speed - d * (opts.ripple || 0.17)));
      let amp;
      if (opts.kind === 'idle') {
        amp = env * (0.06 + 0.16 * wobble);
      } else if (opts.kind === 'mic') {
        amp = level * (0.30 + 0.70 * wobble) * env;
      } else {
        const moving = 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * 2 * (phase * 1.5 + d * 0.17)));
        const swell = 0.5 + 0.5 * Math.sin(Math.PI * 2 * (phase * 0.8 + d * 0.24));
        amp = env * moving * (0.45 + 0.55 * swell);
      }
      const base = opts.kind === 'idle' ? 0.0 : 0.04;
      const barH = Math.max(2, h * base + maxH * amp);
      const x = padX + step * (i + 0.5);
      const heat = opts.kind === 'mic' ? Math.min(1, level * (0.62 + 0.38 * wobble)) : 1;
      const col = opts.palette === 'amber' ? AMBER : lerpColor(TEAL, AMBER, heat);
      const outerA = opts.kind === 'mic' ? 0.20 + 0.22 * level : (opts.kind === 'amber' ? 0.18 : 0.22);
      const mainA = opts.kind === 'mic' ? 0.64 + 0.36 * level : 0.95;
      ctx.lineCap = 'round';
      ctx.strokeStyle = opts.palette === 'amber' ? rgba(AMBER, outerA) : rgba(TEAL, 0.16 + 0.2 * heat);
      if (opts.palette === 'mic') {
        const rgb = col.match(/\d+/g);
        ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${outerA})`;
      }
      ctx.lineWidth = Math.max(2, step * (opts.kind === 'mic' ? 0.70 + 0.28 * heat : 0.62));
      ctx.beginPath();
      ctx.moveTo(x, cy - barH / 2);
      ctx.lineTo(x, cy + barH / 2);
      ctx.stroke();
      ctx.strokeStyle = opts.palette === 'amber' ? rgba(AMBER, mainA) : (opts.palette === 'mic' ? col : rgba(TEAL, 0.80));
      ctx.lineWidth = Math.max(1.2, step * 0.34);
      ctx.beginPath();
      ctx.moveTo(x, cy - barH / 2);
      ctx.lineTo(x, cy + barH / 2);
      ctx.stroke();
      if (opts.kind === 'mic' && level > 0.35) {
        const hot = Math.min(1, (level - 0.35) / 0.65);
        ctx.strokeStyle = `rgba(255,255,255,${0.9 * hot})`;
        ctx.lineWidth = Math.max(0.8, step * 0.20);
        ctx.beginPath();
        ctx.moveTo(x, cy - barH / 2);
        ctx.lineTo(x, cy + barH / 2);
        ctx.stroke();
      }
    }
  }

  const BRAIN_NODES = [
    [0.28, 0.26], [0.17, 0.40], [0.25, 0.56], [0.39, 0.32],
    [0.36, 0.72], [0.21, 0.72], [0.41, 0.50],
    [0.72, 0.26], [0.83, 0.40], [0.75, 0.56], [0.61, 0.32],
    [0.64, 0.72], [0.79, 0.72], [0.59, 0.50],
    [0.50, 0.34], [0.50, 0.68],
  ];
  const BRAIN_CANDIDATES = (() => {
    const out = [];
    for (let i = 0; i < BRAIN_NODES.length; i++) {
      for (let j = i + 1; j < BRAIN_NODES.length; j++) {
        const dx = BRAIN_NODES[i][0] - BRAIN_NODES[j][0];
        const dy = BRAIN_NODES[i][1] - BRAIN_NODES[j][1];
        if (dx * dx + dy * dy < 0.085) out.push([i, j]);
      }
    }
    return out;
  })();

  function makeBrainPattern() {
    const nodes = BRAIN_NODES.map(([x, y]) => [
      Math.min(0.93, Math.max(0.07, x + (Math.random() - 0.5) * 0.045)),
      Math.min(0.93, Math.max(0.07, y + (Math.random() - 0.5) * 0.05)),
    ]);
    const shuffled = BRAIN_CANDIDATES.slice().sort(() => Math.random() - 0.5);
    const links = shuffled.slice(0, Math.min(shuffled.length, 18 + Math.floor(Math.random() * 10)));
    return {
      nodes,
      links,
      signalOffset: links.map(() => Math.random()),
      signalReverse: links.map(() => Math.random() < 0.5),
      nodeOffset: nodes.map(() => Math.random()),
    };
  }

  function drawBrain(phase) {
    if (!brainPattern) brainPattern = makeBrainPattern();
    const p = brainPattern;
    const bh = Math.min(h * 0.90, w / 2.4);
    const bw = bh * 1.7;
    const cx = w / 2, cy = h / 2;
    const S = bh * 1.25; // normalized 108-ish scale for line widths
    const pt = (x, y) => [cx + (x - 0.5) * bw, cy + (y - 0.5) * bh * 1.0];

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // shield-free brain outline (two halves)
    function lobePath(mirror) {
      const fx = (x) => (mirror ? 1 - x : x);
      ctx.beginPath();
      let q = pt(fx(0.50), 0.17);
      ctx.moveTo(q[0], q[1]);
      const cubic = (c1x, c1y, c2x, c2y, ex, ey) => {
        const a = pt(fx(c1x), c1y), b = pt(fx(c2x), c2y), c = pt(fx(ex), ey);
        ctx.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]);
      };
      cubic(0.42, 0.02, 0.20, 0.04, 0.15, 0.20);
      cubic(0.04, 0.25, 0.02, 0.42, 0.10, 0.50);
      cubic(0.03, 0.60, 0.10, 0.82, 0.27, 0.83);
      cubic(0.33, 0.94, 0.45, 0.92, 0.50, 0.85);
      ctx.stroke();
    }

    // glow
    ctx.save();
    ctx.shadowColor = rgba(GREEN, 0.85);
    ctx.shadowBlur = S * 0.05;
    ctx.strokeStyle = rgba(GREEN, 0.22);
    ctx.lineWidth = Math.max(5, S * 0.055);
    lobePath(false); lobePath(true);
    ctx.restore();
    ctx.strokeStyle = rgba(GREEN, 0.95);
    ctx.lineWidth = Math.max(1.4, S * 0.032);
    lobePath(false); lobePath(true);

    // folds
    const folds = [
      [0.50, 0.18, 0.49, 0.34, 0.51, 0.46, 0.50, 0.52, 0.49, 0.60, 0.51, 0.70, 0.50, 0.84],
      [0.42, 0.20, 0.37, 0.28, 0.31, 0.31, 0.24, 0.29],
      [0.15, 0.42, 0.22, 0.40, 0.28, 0.44, 0.31, 0.52],
      [0.14, 0.64, 0.21, 0.62, 0.27, 0.68, 0.30, 0.76],
      [0.35, 0.60, 0.39, 0.67, 0.44, 0.70, 0.49, 0.70],
      [0.58, 0.20, 0.63, 0.28, 0.69, 0.31, 0.76, 0.29],
      [0.85, 0.42, 0.78, 0.40, 0.72, 0.44, 0.69, 0.52],
      [0.86, 0.64, 0.79, 0.62, 0.73, 0.68, 0.70, 0.76],
      [0.65, 0.60, 0.61, 0.67, 0.56, 0.70, 0.51, 0.70],
    ];
    ctx.strokeStyle = rgba(GREEN, 0.38);
    ctx.lineWidth = Math.max(1, S * 0.022);
    for (const f of folds) {
      ctx.beginPath();
      let start = pt(f[0], f[1]);
      ctx.moveTo(start[0], start[1]);
      for (let k = 2; k + 5 < f.length; k += 6) {
        const c1 = pt(f[k], f[k + 1]), c2 = pt(f[k + 2], f[k + 3]), e = pt(f[k + 4], f[k + 5]);
        ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]);
      }
      ctx.stroke();
    }

    const pts = p.nodes.map(([x, y]) => pt(x, y));
    // links
    ctx.strokeStyle = rgba(AMBER, 0.30);
    ctx.lineWidth = Math.max(0.8, S * 0.012);
    for (const [a, b] of p.links) {
      ctx.beginPath();
      ctx.moveTo(pts[a][0], pts[a][1]);
      ctx.lineTo(pts[b][0], pts[b][1]);
      ctx.stroke();
    }
    // signals
    for (let j = 0; j < p.links.length; j++) {
      const [a, b] = p.links[j];
      const u = (phase * 2 + p.signalOffset[j]) % 1;
      if (u < 0.58) {
        const k = u / 0.58;
        const from = p.signalReverse[j] ? pts[b] : pts[a];
        const to = p.signalReverse[j] ? pts[a] : pts[b];
        const px = from[0] + (to[0] - from[0]) * k;
        const py = from[1] + (to[1] - from[1]) * k;
        const fade = Math.sin(Math.PI * k);
        ctx.fillStyle = rgba(AMBER, 0.38 * fade);
        ctx.beginPath(); ctx.arc(px, py, Math.max(2.5, S * 0.060), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${0.40 * fade})`;
        ctx.beginPath(); ctx.arc(px, py, Math.max(1.8, S * 0.042), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${0.98 * fade})`;
        ctx.beginPath(); ctx.arc(px, py, Math.max(1.1, S * 0.024), 0, Math.PI * 2); ctx.fill();
      }
    }
    // nodes
    for (let i = 0; i < pts.length; i++) {
      const pulse = 0.5 + 0.5 * Math.sin(Math.PI * 2 * (phase * 1.5 + p.nodeOffset[i]));
      ctx.fillStyle = rgba(AMBER, 0.10 + 0.16 * pulse);
      ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], Math.max(3.5, S * (0.042 + 0.016 * pulse)), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgba(AMBER, 0.65 + 0.35 * pulse);
      ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], Math.max(1.5, S * 0.020), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.45 + 0.5 * pulse})`;
      ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], Math.max(0.8, S * 0.011), 0, Math.PI * 2); ctx.fill();
    }
  }

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    phase += dt / (state === 'thinking' ? 1.7 : 1.0);

    ctx.clearRect(0, 0, w, h);
    // soft background glow
    const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.65);
    bg.addColorStop(0, 'rgba(15,48,58,0.55)');
    bg.addColorStop(0.6, 'rgba(6,23,29,0.35)');
    bg.addColorStop(1, 'rgba(3,10,13,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (state === 'thinking') {
      drawBrain(phase);
    } else if (state === 'speaking') {
      drawBars(phase, { kind: 'speak', bars: 31, level: 1, palette: 'amber', taper: 1.45, speed: 1.6, ripple: 0.17 });
    } else if (state === 'listening') {
      // synthetic lively level since browser speech APIs don't expose mic RMS here
      const level = 0.58 + 0.28 * Math.sin(phase * 3.1) + 0.12 * Math.sin(phase * 7.3 + 1.2);
      drawBars(phase, { kind: 'mic', bars: 35, level: Math.max(0.22, Math.min(1, level)), palette: 'mic', taper: 1.5, speed: 2.2, ripple: -0.17 });
    } else {
      drawBars(phase, { kind: 'idle', bars: 29, level: 0, palette: 'teal', taper: 1.6, speed: 0.7, ripple: 0.24 });
    }
  }
  requestAnimationFrame(frame);

  // warm up speech voices
  if ('speechSynthesis' in window) {
    try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; } catch (_) {}
  }
})();
