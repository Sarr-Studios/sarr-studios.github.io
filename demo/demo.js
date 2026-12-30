/* S.A.R.R Live Demo — standalone Home Assistant simulator for the HUD card.
 * Everything is fake: no Home Assistant, no network, no real cameras.
 */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const nowIso = () => new Date().toISOString();
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pad2 = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rgba = (hex, a) => { const h = hex.replace('#', ''); const n = parseInt(h, 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };

  // -------------------------------------------------------------------------
  // Fake entity states
  // -------------------------------------------------------------------------
  const states = {};
  let entityOpenId = null;
  const bootIso = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
  function addState(id, state, attrs = {}) {
    states[id] = { entity_id: id, state: String(state), attributes: { ...attrs }, last_changed: bootIso, last_updated: bootIso };
  }
  function setState(id, state, attrs) {
    const s = states[id];
    if (!s) return;
    if (s.state !== String(state)) { s.state = String(state); s.last_changed = nowIso(); }
    if (attrs) s.attributes = { ...s.attributes, ...attrs };
    s.last_updated = nowIso();
  }

  const CONTACTS = [
    ['binary_sensor.front_door_contact', 'Front Door', 'door'],
    ['binary_sensor.back_door_contact', 'Back Door', 'door'],
    ['binary_sensor.office_window_1', 'Office Window 1', 'window'],
    ['binary_sensor.office_window_2', 'Office Window 2', 'window'],
    ['binary_sensor.living_window_1', 'Living Window 1', 'window'],
    ['binary_sensor.living_window_2', 'Living Window 2', 'window'],
    ['binary_sensor.living_window_3', 'Living Window 3', 'window'],
    ['binary_sensor.kitchen_window_1', 'Kitchen Window 1', 'window'],
    ['binary_sensor.kitchen_window_2', 'Kitchen Window 2', 'window'],
    ['binary_sensor.bath_window', 'Bath Window', 'window'],
    ['binary_sensor.laundry_window', 'Laundry Window', 'window'],
    ['binary_sensor.bedroom_1_window_1', 'Bedroom 1 Window 1', 'window'],
    ['binary_sensor.bedroom_1_window_2', 'Bedroom 1 Window 2', 'window'],
    ['binary_sensor.bedroom_1_window_3', 'Bedroom 1 Window 3', 'window'],
    ['binary_sensor.bedroom_2_window_1', 'Bedroom 2 Window 1', 'window'],
    ['binary_sensor.bedroom_2_window_2', 'Bedroom 2 Window 2', 'window'],
    ['binary_sensor.hall_window', 'Hall Window', 'window'],
    ['binary_sensor.bath_window_2', 'Upstairs Bath Window', 'window'],
  ];
  CONTACTS.forEach(([id, name, cls]) => addState(id, 'off', { friendly_name: name, device_class: cls }));
  CONTACTS.forEach(([id]) => addState(id.replace('binary_sensor.', 'input_boolean.bypass_'), 'off', { friendly_name: 'Bypass ' + id }));

  const DETECTORS = [
    ['binary_sensor.living_smoke', 'Living Room Smoke', 'smoke'],
    ['binary_sensor.kitchen_heat', 'Kitchen Heat', 'heat'],
    ['binary_sensor.kitchen_co', 'Kitchen CO', 'carbon_monoxide'],
    ['binary_sensor.kitchen_smoke', 'Kitchen Smoke', 'smoke'],
    ['binary_sensor.laundry_smoke', 'Laundry Room Smoke', 'smoke'],
    ['binary_sensor.laundry_co', 'Laundry Room CO', 'carbon_monoxide'],
    ['binary_sensor.hall_smoke', 'Upstairs Hall Smoke', 'smoke'],
    ['binary_sensor.attic_smoke', 'Attic Smoke', 'smoke'],
    ['binary_sensor.basement_smoke', 'Basement Smoke', 'smoke'],
    ['binary_sensor.basement_co', 'Basement CO', 'carbon_monoxide'],
    ['binary_sensor.basement_motion', 'Basement Motion', 'motion'],
  ];
  DETECTORS.forEach(([id, name, cls]) => addState(id, 'off', { friendly_name: name, device_class: cls }));

  const LOCKS = [
    ['lock.front_door', 'Front Door Lock'],
    ['lock.back_door', 'Back Door Lock'],
  ];
  LOCKS.forEach(([id, name]) => addState(id, 'locked', { friendly_name: name }));

  const ROOMS = [
    ['binary_sensor.living_room_occupancy', 'Living Room', 'on'],
    ['binary_sensor.office_occupancy', 'Office', 'on'],
    ['binary_sensor.kitchen_occupancy', 'Kitchen', 'off'],
    ['binary_sensor.dining_room_occupancy', 'Dining Room', 'off'],
    ['binary_sensor.hallway_occupancy', 'Hallway', 'off'],
  ];
  ROOMS.forEach(([id, name, st]) => addState(id, st, { friendly_name: name, device_class: 'occupancy' }));

  addState('climate.main_floor', 'heat', { friendly_name: 'Main Floor Thermostat', current_temperature: 72.0, temperature: 70, hvac_action: 'idle' });
  addState('climate.upstairs_hallway', 'heat', { friendly_name: 'Upstairs Thermostat', current_temperature: 70.5, temperature: 68, hvac_action: 'idle' });
  addState('weather.home', 'sunny', { friendly_name: 'Local Weather', temperature: 54, humidity: 48 });

  const CAMERAS = [
    ['camera.front_door', 'Front Door'],
    ['camera.driveway', 'Driveway'],
    ['camera.back_yard', 'Back Yard'],
    ['camera.side_yard', 'Side Yard'],
    ['camera.garage', 'Garage'],
  ];
  CAMERAS.forEach(([id, name]) => addState(id, 'recording', { friendly_name: name }));

  const LIGHTS = [
    ['light.living_room_main', 'Living Room Light', 'on'],
    ['light.office_main', 'Office Light', 'on'],
    ['light.kitchen_main', 'Kitchen Light', 'on'],
    ['light.bath_main', 'Bath Light', 'off'],
    ['light.laundry_main', 'Laundry Light', 'off'],
    ['light.bedroom_1_main', 'Bedroom 1 Light', 'off'],
    ['light.bedroom_2_main', 'Bedroom 2 Light', 'off'],
    ['light.hall_main', 'Upstairs Hall Light', 'on'],
    ['light.attic_main', 'Attic Light', 'off'],
    ['light.basement_main', 'Basement Light', 'off'],
  ];
  LIGHTS.forEach(([id, name, st]) => addState(id, st, { friendly_name: name }));
  addState('light.front_porch', 'off', { friendly_name: 'Front Porch Lights' });
  addState('switch.living_room_living_room_fan_switch', 'off', { friendly_name: 'Living Room Fan' });

  // PC vitals (fake)
  const V = { cpu: 23, gpu: 8, vram: 41, net: 1.8, disk: 12, npuActive: false, npuPct: 0, uptimeMin: 4 * 1440 + 6 * 60 + 12 };
  ['cpu', 'gpu', 'npu', 'vram', 'net', 'disk'].forEach((k) => addState('sensor.sarr_vitals_sr_' + (k === 'net' ? 'network' : k), '0', { friendly_name: 'PC ' + k.toUpperCase() }));

  function applyVitals() {
    const upD = Math.floor(V.uptimeMin / 1440), upH = Math.floor((V.uptimeMin % 1440) / 60), upM = Math.floor(V.uptimeMin % 60);
    const up = `${upD}D ${pad2(upH)}H ${pad2(upM)}M`;
    Object.assign(states['sensor.sarr_vitals_sr_cpu'].attributes, { display: String(Math.round(V.cpu)), unit: '%', detail: `TEMP ${Math.round(52 + V.cpu * 0.25)}°C · RAM 42%`, pct: V.cpu, uptime: up });
    states['sensor.sarr_vitals_sr_cpu'].state = String(Math.round(V.cpu));
    Object.assign(states['sensor.sarr_vitals_sr_gpu'].attributes, { display: String(Math.round(V.gpu)), unit: '%', detail: `EDGE ${Math.round(38 + V.gpu * 0.5)}°C · ${Math.round(4 + V.gpu * 0.4)}W`, pct: V.gpu });
    states['sensor.sarr_vitals_sr_gpu'].state = String(Math.round(V.gpu));
    Object.assign(states['sensor.sarr_vitals_sr_npu'].attributes, V.npuActive
      ? { display: String(V.npuPct), unit: '%', detail: 'STATE ACTIVE · INFERENCE', pct: V.npuPct, active: true }
      : { display: 'IDLE', unit: '', detail: 'STATE IDLE · SYNC OK', pct: 0, active: false });
    states['sensor.sarr_vitals_sr_npu'].state = V.npuActive ? String(V.npuPct) : 'idle';
    Object.assign(states['sensor.sarr_vitals_sr_vram'].attributes, { display: String(Math.round(V.vram)), unit: '%', detail: `${(V.vram * 0.05).toFixed(2)} / 5 GB · SHARED`, pct: V.vram });
    states['sensor.sarr_vitals_sr_vram'].state = String(Math.round(V.vram));
    const rx = V.net * 0.88, tx = V.net * 0.12;
    Object.assign(states['sensor.sarr_vitals_sr_network'].attributes, { display: V.net.toFixed(1), unit: 'MB/s', detail: `↓ ${rx.toFixed(1)} MB/s · ↑ ${tx.toFixed(1)} MB/s`, pct: clamp(V.net * 9, 4, 42), rx_ratio: 0.88 });
    states['sensor.sarr_vitals_sr_network'].state = V.net.toFixed(1);
    Object.assign(states['sensor.sarr_vitals_sr_disk'].attributes, { display: String(Math.round(V.disk)), unit: '%', detail: `R ${(V.disk * 0.2).toFixed(1)} MB/s · W ${(V.disk * 0.05).toFixed(1)} MB/s`, pct: V.disk });
    states['sensor.sarr_vitals_sr_disk'].state = String(Math.round(V.disk));
  }

  // -------------------------------------------------------------------------
  // Card + fake hass plumbing
  // -------------------------------------------------------------------------
  const desktopCard = $('#hud');
  const mobileCard = $('#hud-mobile');
  const stageEl = $('#demo-stage');
  const mobileQuery = window.matchMedia('(max-width: 820px)');
  let activeCard = desktopCard;

  function fitCard() {
    const sr = desktopCard.shadowRoot;
    if (!sr || !stageEl) return;
    const vp = sr.getElementById('viewport');
    if (vp) vp.style.height = Math.max(360, stageEl.clientHeight) + 'px';
    if (desktopCard._layout) desktopCard._layout();
  }

  function callService(domain, service, data = {}) {
    let ids = data.entity_id;
    if (ids != null) {
      if (!Array.isArray(ids)) ids = [ids];
      for (const id of ids) {
        const s = states[id];
        if (!s) continue;
        if (service === 'toggle') setState(id, s.state === 'on' ? 'off' : 'on');
        else if (service === 'turn_on') setState(id, 'on');
        else if (service === 'turn_off') setState(id, 'off');
      }
    }
    push();
    return Promise.resolve();
  }
  const hass = { states, callService };
  desktopCard.setConfig({});
  desktopCard.hass = hass;
  mobileCard.setConfig({ subtitle: 'SARR-DEMO' });
  mobileCard.hass = hass;

  function push() {
    activeCard.hass = hass;
    if (entityOpenId) renderEntityDialog(entityOpenId);
  }

  function applyView() {
    const mobile = mobileQuery.matches;
    document.body.classList.toggle('view-mobile', mobile);
    activeCard = mobile ? mobileCard : desktopCard;
    if (mobile) {
      if (mobileCard._resizeCanvas) mobileCard._resizeCanvas();
    } else {
      fitCard();
      requestAnimationFrame(fitCard);
      setTimeout(fitCard, 80);
    }
    push();
  }
  requestAnimationFrame(() => { fitCard(); applyView(); });
  setTimeout(fitCard, 120);
  window.addEventListener('resize', () => { if (!mobileQuery.matches) fitCard(); });
  if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', applyView);
  else if (mobileQuery.addListener) mobileQuery.addListener(applyView);

  // -------------------------------------------------------------------------
  // Toast
  // -------------------------------------------------------------------------
  let toastTimer = 0;
  function toast(text) {
    const el = $('#demoToast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }

  // -------------------------------------------------------------------------
  // Simulated activity loop (makes the dashboard feel alive)
  // -------------------------------------------------------------------------
  const now0 = Date.now();
  let contactEvent = null, detectorEvent = null, lockEvent = null, motionUntil = 0;
  let nextContactAt = now0 + 14000, nextDetectorAt = now0 + 36000, nextLockAt = now0 + 26000, nextMotionAt = now0 + 9000;
  let nextOccAt = now0 + 7000, nextNpuAt = now0 + 10000, npuUntil = 0, nextClimateAt = now0 + 12000, heatUntil = 0, nextWeatherAt = now0 + 16000;

  function tick() {
    const now = Date.now();
    V.uptimeMin += 2 / 60;

    // PC vitals wander
    V.cpu = clamp(V.cpu + rnd(-5, 5), 12, 46);
    V.gpu = clamp(V.gpu + rnd(-2.5, 2.5), 4, 30);
    V.vram = clamp(V.vram + rnd(-0.8, 0.8), 36, 48);
    V.net = clamp(V.net + rnd(-0.5, 0.5), 0.5, 3.8);
    V.disk = clamp(V.disk + rnd(-0.7, 0.7), 8, 18);
    if (V.npuActive && now > npuUntil) { V.npuActive = false; nextNpuAt = now + rnd(15000, 28000); }
    else if (!V.npuActive && now > nextNpuAt) { V.npuActive = true; V.npuPct = Math.round(rnd(18, 44)); npuUntil = now + rnd(5000, 8000); }
    applyVitals();

    // Thermostats: small drift + occasional heating / cooling bursts
    const c1 = states['climate.main_floor'].attributes, c2 = states['climate.upstairs_hallway'].attributes;
    c1.current_temperature = Math.round(clamp(c1.current_temperature + rnd(-0.08, 0.08), 69.5, 74) * 10) / 10;
    c2.current_temperature = Math.round(clamp(c2.current_temperature + rnd(-0.08, 0.08), 67.5, 72) * 10) / 10;
    if (heatUntil && now > heatUntil) {
      c1.hvac_action = 'idle'; c2.hvac_action = 'idle'; heatUntil = 0; nextClimateAt = now + rnd(16000, 26000);
    } else if (!heatUntil && now > nextClimateAt) {
      const act = pick(['heating', 'heating', 'cooling']);
      c1.hvac_action = act; c2.hvac_action = 'idle'; heatUntil = now + rnd(7000, 11000);
    }

    // Weather
    if (now > nextWeatherAt) {
      setState('weather.home', pick(['sunny', 'sunny', 'cloudy', 'partlycloudy']));
      states['weather.home'].attributes.humidity = clamp(states['weather.home'].attributes.humidity + Math.round(rnd(-2, 2)), 42, 58);
      nextWeatherAt = now + rnd(18000, 32000);
    }

    // Room occupancy
    if (now > nextOccAt) {
      const r = pick(ROOMS);
      setState(r[0], states[r[0]].state === 'on' ? 'off' : 'on');
      nextOccAt = now + rnd(11000, 20000);
    }

    // A door or window opens briefly
    if (contactEvent && now >= contactEvent.until) {
      setState(contactEvent.id, 'off');
      toast(`${contactEvent.name} closed`);
      contactEvent = null;
      nextContactAt = now + rnd(18000, 32000);
    } else if (!contactEvent && !detectorEvent && now >= nextContactAt) {
      const c = pick(CONTACTS);
      setState(c[0], 'on');
      contactEvent = { id: c[0], name: c[1], until: now + rnd(7000, 11000) };
      toast(`Simulated event: ${c[1]} opened`);
    }

    // Detector test
    if (detectorEvent && now >= detectorEvent.until) {
      setState(detectorEvent.id, 'off');
      toast(`Test complete: ${detectorEvent.name}`);
      detectorEvent = null;
      nextDetectorAt = now + rnd(45000, 75000);
    } else if (!detectorEvent && !contactEvent && now >= nextDetectorAt) {
      const d = pick(DETECTORS.filter((x) => ['living_smoke', 'kitchen_heat', 'kitchen_co', 'kitchen_smoke', 'laundry_smoke', 'laundry_co'].includes(x[0].replace('binary_sensor.', ''))));
      setState(d[0], 'on');
      detectorEvent = { id: d[0], name: d[1], until: now + 6000 };
      toast(`Simulated detector test: ${d[1]}`);
    }

    // Basement motion
    if (motionUntil && now > motionUntil) { setState('binary_sensor.basement_motion', 'off'); motionUntil = 0; nextMotionAt = now + rnd(18000, 32000); }
    else if (!motionUntil && now > nextMotionAt) { setState('binary_sensor.basement_motion', 'on'); motionUntil = now + 5000; }

    // Door lock briefly unlocks
    if (lockEvent && now >= lockEvent.until) {
      setState(lockEvent.id, 'locked');
      toast(`${lockEvent.name} locked`);
      lockEvent = null;
      nextLockAt = now + rnd(28000, 50000);
    } else if (!lockEvent && !contactEvent && now >= nextLockAt) {
      const l = pick(LOCKS);
      setState(l[0], 'unlocked');
      lockEvent = { id: l[0], name: l[1], until: now + rnd(6000, 9000) };
      toast(`Simulated: ${l[1]} unlocked`);
    }

    push();
  }
  applyVitals();
  push();
  setInterval(tick, 2000);

  // -------------------------------------------------------------------------
  // Entity details dialog (non-camera entities)
  // -------------------------------------------------------------------------
  const entityModal = $('#entityModal');

  function domainOf(id) { return id.split('.')[0]; }
  function domainLabel(id) { return domainOf(id).replace(/_/g, ' ').toUpperCase(); }

  function formatState(id, s) {
    const st = s.state, a = s.attributes || {}, dc = a.device_class;
    const dom = domainOf(id);
    if (dom === 'lock') return st === 'locked' ? 'Locked' : st === 'unlocked' ? 'Unlocked' : st;
    if (dom === 'climate') return `${String(a.hvac_action || st).toUpperCase()} · ${Number(a.current_temperature).toFixed(1)}°F → target ${a.temperature}°F`;
    if (dom === 'weather') return `${String(st).toUpperCase()} · ${a.temperature}°F · ${a.humidity}% humidity`;
    if (dom === 'camera') return st === 'recording' ? 'Recording' : st;
    if (dom === 'light' || dom === 'switch' || dom === 'input_boolean') return st === 'on' ? 'On' : st === 'off' ? 'Off' : st;
    if (dom === 'binary_sensor') {
      if (dc === 'door' || dc === 'window') return st === 'on' ? 'Open' : st === 'off' ? 'Closed' : st;
      if (dc === 'smoke') return st === 'on' ? 'SMOKE ALARM' : st === 'off' ? 'OK' : st;
      if (dc === 'carbon_monoxide') return st === 'on' ? 'CO ALARM' : st === 'off' ? 'OK' : st;
      if (dc === 'heat') return st === 'on' ? 'HEAT ALARM' : st === 'off' ? 'OK' : st;
      if (dc === 'motion') return st === 'on' ? 'Motion detected' : st === 'off' ? 'Clear' : st;
      if (dc === 'occupancy') return st === 'on' ? 'Occupied' : st === 'off' ? 'Clear' : st;
    }
    return st;
  }

  function openEntity(id) {
    if (!states[id]) return;
    entityOpenId = id;
    entityModal.hidden = false;
    renderEntityDialog(id);
    const closeBtn = entityModal.querySelector('[data-close]');
    if (closeBtn) closeBtn.focus();
  }
  function renderEntityDialog(id) {
    const s = states[id];
    if (!s) return;
    const a = s.attributes || {};
    $('#entityDomain').textContent = domainLabel(id) + ' · DEMO ENTITY';
    $('#entityName').textContent = a.friendly_name || id;
    $('#entityState').textContent = formatState(id, s);
    const rows = [['entity_id', id], ['state', s.state]];
    for (const [k, v] of Object.entries(a)) {
      if (k === 'friendly_name') continue;
      rows.push([k, typeof v === 'object' ? JSON.stringify(v) : String(v)]);
    }
    $('#entityAttrs').innerHTML = rows.map(([k, v]) => `<div class="attr-row"><span class="attr-k">${esc(k)}</span><span class="attr-v">${esc(v)}</span></div>`).join('');
  }
  function closeEntity() {
    entityOpenId = null;
    entityModal.hidden = true;
  }

  [desktopCard, mobileCard].forEach((el) => el.addEventListener('hass-more-info', (ev) => {
    const id = ev.detail && ev.detail.entityId;
    if (!id || !states[id]) return;
    if (id.indexOf('camera.') === 0) openFeed(id);
    else openEntity(id);
  }));

  // -------------------------------------------------------------------------
  // Dummy camera feeds (procedurally drawn — not real cameras)
  // -------------------------------------------------------------------------
  const feedModal = $('#feedModal');
  const feedCanvas = $('#feedCanvas');
  const feedCtx = feedCanvas.getContext('2d');
  let feedId = 'camera.front_door';
  let feedRaf = 0;

  function feedName(id) { const c = CAMERAS.find((x) => x[0] === id); return c ? c[1] : id; }

  function buildFeedTabs() {
    $('#feedTabs').innerHTML = CAMERAS.map(([id, name], i) =>
      `<button type="button" class="feed-tab${id === feedId ? ' active' : ''}" data-cam="${id}"><span>0${i + 1}</span>${esc(name)}</button>`
    ).join('');
  }
  function setFeedHeader(id) {
    const idx = Math.max(0, CAMERAS.findIndex((c) => c[0] === id));
    $('#feedTitle').textContent = feedName(id);
    $('#feedTag').textContent = 'CAM ' + pad2(idx + 1);
    $('#feedEntity').textContent = id + ' · ' + formatState(id, states[id]);
  }
  function openFeed(id) {
    if (!states[id]) return;
    feedId = id;
    feedModal.hidden = false;
    buildFeedTabs();
    setFeedHeader(id);
    if (!feedRaf) feedRaf = requestAnimationFrame(feedLoop);
  }
  function closeFeed() {
    feedModal.hidden = true;
    if (feedRaf) { cancelAnimationFrame(feedRaf); feedRaf = 0; }
    if (/^#feed=/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  }
  feedModal.addEventListener('click', (ev) => {
    const tab = ev.target.closest('[data-cam]');
    if (tab) {
      feedId = tab.dataset.cam;
      buildFeedTabs();
      setFeedHeader(feedId);
      try { history.replaceState(null, '', '#feed=' + feedId.split('.')[1]); } catch (e) {}
    }
  });

  function feedLoop(ts) {
    if (feedModal.hidden) { feedRaf = 0; return; }
    const t = ts / 1000;
    drawScene(feedCtx, 1280, 720, t, feedId);
    const d = new Date();
    let hr = d.getHours() % 12; if (hr === 0) hr = 12;
    const stamp = `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}/${d.getFullYear()} ${pad2(hr)}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())} ${d.getHours() >= 12 ? 'PM' : 'AM'}`;
    const tsEl = $('#feedStamp');
    if (tsEl) tsEl.textContent = stamp;
    feedRaf = requestAnimationFrame(feedLoop);
  }

  // ---- canvas scene helpers ----
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }
  function fillRR(ctx, x, y, w, h, r, fill) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
  function glow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function glowEllipse(ctx, x, y, rx, ry, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    glow(ctx, 0, 0, rx, color); ctx.restore();
  }
  function poly(ctx, pts, fill) {
    ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function line(ctx, x1, y1, x2, y2, color, w) {
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  function seeded(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  const STARS = (() => { const r = seeded(211), a = []; for (let i = 0; i < 120; i++) a.push([r(), r() * 0.48, 0.5 + r() * 1.5, 0.25 + r() * 0.6, r() * 6.28]); return a; })();
  const grainCv = document.createElement('canvas'); grainCv.width = 256; grainCv.height = 144;
  (() => {
    const c = grainCv.getContext('2d'); const im = c.createImageData(256, 144);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v; im.data[i + 3] = 20;
    }
    c.putImageData(im, 0, 0);
  })();
  const grainPatterns = new WeakMap();
  function grain(ctx, W, H) {
    let pat = grainPatterns.get(ctx);
    if (!pat) { pat = ctx.createPattern(grainCv, 'repeat'); grainPatterns.set(ctx, pat); }
    const ox = (Math.random() * 256) | 0, oy = (Math.random() * 144) | 0;
    ctx.save(); ctx.translate(-ox, -oy); ctx.fillStyle = pat; ctx.fillRect(ox, oy, W, H); ctx.restore();
  }
  function vignette(ctx, W, H) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, W * 0.64);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.72, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,.6)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function skyGrad(ctx, W, H, stops, h) {
    const hh = H * (h || 0.6);
    const g = ctx.createLinearGradient(0, 0, 0, hh);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, hh);
  }
  function drawStars(ctx, W, H, t, maxY) {
    for (const [fx, fy, r, a, ph] of STARS) {
      if (fy > maxY) continue;
      const tw = a * (0.62 + 0.38 * Math.sin(t * 1.6 + ph));
      ctx.fillStyle = `rgba(208,244,244,${tw})`;
      ctx.beginPath(); ctx.arc(fx * W, fy * H, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawMoon(ctx, x, y, r) {
    glow(ctx, x, y, r * 6, 'rgba(170,235,235,.15)');
    glow(ctx, x, y, r * 2.4, 'rgba(210,248,248,.22)');
    ctx.fillStyle = 'rgba(224,248,246,.92)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(158,205,204,.45)';
    ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 0.2, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.12, r * 0.16, 0, Math.PI * 2); ctx.fill();
  }
  function drawClouds(ctx, W, H, t, yBand, alpha) {
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 0.31 + t * 0.006 * (1 + i * 0.3)) % 1.3 - 0.15) * W;
      const cy = H * (yBand + i * 0.035);
      ctx.fillStyle = `rgba(150,215,215,${alpha * (0.6 + 0.4 * Math.sin(i * 2.1 + 1))})`;
      ctx.beginPath(); ctx.ellipse(cx, cy, W * (0.14 + i * 0.03), H * 0.018, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + W * 0.06, cy - H * 0.012, W * (0.09 + i * 0.015), H * 0.014, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  function treeLine(ctx, W, H, baseY, color, seed, amp) {
    const r = seeded(seed);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, baseY * H);
    let x = 0;
    while (x < W) {
      const w = W * (0.02 + r() * 0.035);
      const h = H * (0.03 + r() * 0.09) * (amp || 1);
      ctx.quadraticCurveTo(x + w * 0.5, baseY * H - h, x + w, baseY * H - h * 0.25);
      x += w;
    }
    ctx.lineTo(W, baseY * H); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }
  function drawCat(ctx, x, y, s, color, t, face, eye) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((face || 1) * s, s);
    const gait = Math.sin(t * 7) * 3.2;
    ctx.fillStyle = color; ctx.strokeStyle = color;
    // tail
    ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, -26); ctx.bezierCurveTo(-40, -30, -48, -50 + Math.sin(t * 3) * 6, -36, -60 + Math.sin(t * 3) * 5); ctx.stroke();
    // legs
    ctx.fillRect(-18, -14, 5.5, 14 + gait * 0.5);
    ctx.fillRect(-8, -14, 5.5, 14 - gait * 0.5);
    ctx.fillRect(8, -14, 5.5, 14 - gait * 0.5);
    ctx.fillRect(16, -14, 5.5, 14 + gait * 0.5);
    // body, haunch, chest, head
    ctx.beginPath(); ctx.ellipse(-2, -24, 25, 11.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-15, -24, 12, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(17, -26, 10, 11.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(25, -38, 9, 0, Math.PI * 2); ctx.fill();
    // ears
    ctx.beginPath(); ctx.moveTo(19, -44); ctx.lineTo(20, -54); ctx.lineTo(28, -46); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(27, -46); ctx.lineTo(33, -53); ctx.lineTo(34, -42); ctx.closePath(); ctx.fill();
    if (eye) {
      ctx.fillStyle = eye;
      ctx.beginPath(); ctx.arc(23, -39, 1.5, 0, Math.PI * 2); ctx.arc(29, -38.5, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }


  // Top-down cat silhouette for the overhead cameras
  function drawCatTop(ctx, x, y, s, color, t, face, eye) {
    ctx.save(); ctx.translate(x, y); ctx.scale((face || 1) * s, s);
    const gait = Math.sin(t * 8) * 2.4;
    ctx.fillStyle = color; ctx.strokeStyle = color;
    // tail
    ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -1); ctx.bezierCurveTo(-34, -5 + Math.sin(t * 3) * 2, -45, 3 + Math.sin(t * 3) * 3, -41, 15 + Math.sin(t * 3) * 4); ctx.stroke();
    // paws peeking from under the body, alternating as it walks
    for (const [lx, side, lag] of [[-15, 1, 1], [-7, 1, -1], [8, 1, -1], [15, 1, 1], [-15, -1, -1], [-7, -1, 1], [8, -1, 1], [15, -1, -1]]) {
      ctx.beginPath(); ctx.ellipse(lx + gait * lag * 0.55, side * 8.4, 4.8, 2.7, 0, 0, Math.PI * 2); ctx.fill();
    }
    // back, haunch, shoulders, head
    ctx.beginPath(); ctx.ellipse(-3, 0, 22, 8.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-14, 0, 12, 8.9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, 0, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(21, 0, 8.2, 0, Math.PI * 2); ctx.fill();
    // ears pointing forward
    ctx.beginPath(); ctx.moveTo(21, -6); ctx.lineTo(27, -12); ctx.lineTo(29, -3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(21, 6); ctx.lineTo(27, 12); ctx.lineTo(29, 3); ctx.closePath(); ctx.fill();
    // eyes catching the light
    if (eye) {
      ctx.fillStyle = eye;
      ctx.beginPath(); ctx.arc(25, -2.7, 1.3, 0, Math.PI * 2); ctx.arc(25, 2.7, 1.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---- Front Door: mounted high on the porch ceiling corner, looking steeply down ----
  function sceneFrontDoor(ctx, W, H, t) {
    const baseY = (x) => H * (0.40 + 0.14 * (x / W)); // wall meets deck; closer/lower on the right
    const flick = 0.92 + 0.06 * Math.sin(t * 5.3) + (Math.sin(t * 31) > 0.985 ? -0.25 : 0);

    // wall fills the top of frame — no sky or horizon, because the camera is pitched down
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, baseY(W)); ctx.lineTo(0, baseY(0)); ctx.closePath(); ctx.clip();
    const wg = ctx.createLinearGradient(0, 0, W * 0.7, H * 0.55);
    wg.addColorStop(0, '#0d2a30'); wg.addColorStop(0.55, '#0b2429'); wg.addColorStop(1, '#071a1e');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H * 0.62);
    // siding lines parallel to the wall base
    for (let i = -1; i < 9; i++) {
      const yL = baseY(0) - H * 0.045 - i * H * 0.045;
      line(ctx, 0, yL, W, yL + (baseY(W) - baseY(0)), 'rgba(0,0,0,.30)', 2.5);
      line(ctx, 0, yL + 3, W, yL + (baseY(W) - baseY(0)) + 3, 'rgba(170,235,225,.05)', 1.5);
    }
    glowEllipse(ctx, W * 0.50, H * 0.26, W * 0.22, H * 0.34, `rgba(255,196,110,${0.26 * flick})`);
    ctx.restore();
    // base trim along the bottom of the wall
    poly(ctx, [[0, baseY(0) - H * 0.022], [W, baseY(W) - H * 0.022], [W, baseY(W)], [0, baseY(0)]], '#11262b');
    line(ctx, 0, baseY(0) - H * 0.022, W, baseY(W) - H * 0.022, 'rgba(190,240,230,.12)', 2);

    // door: wide at the top near the high camera, tapering toward the floor
    const dTL = [W * 0.545, H * 0.045], dTR = [W * 0.835, H * 0.030];
    const dBR = [W * 0.775, baseY(W * 0.775) - H * 0.004], dBL = [W * 0.598, baseY(W * 0.598) - H * 0.004];
    const qp = (u, v) => {
      const tx = dTL[0] + (dTR[0] - dTL[0]) * u, ty = dTL[1] + (dTR[1] - dTL[1]) * u;
      const bx = dBL[0] + (dBR[0] - dBL[0]) * u, by = dBL[1] + (dBR[1] - dBL[1]) * u;
      return [tx + (bx - tx) * v, ty + (by - ty) * v];
    };
    const qquad = (u0, v0, u1, v1, fill, stroke, lw) => {
      const pts = [qp(u0, v0), qp(u1, v0), qp(u1, v1), qp(u0, v1)];
      if (fill) poly(ctx, pts, fill);
      if (stroke) {
        ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.beginPath();
        pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke();
      }
    };
    // door frame + slab
    qquad(-0.08, -0.04, 1.08, 1.03, '#1a3b40', 'rgba(190,240,230,.15)', 2.5);
    const dgr = ctx.createLinearGradient(dTL[0], dTL[1], dBR[0], dBR[1]);
    dgr.addColorStop(0, '#1e464d'); dgr.addColorStop(0.5, '#163b41'); dgr.addColorStop(1, '#0f2b30');
    qquad(0, 0, 1, 1, dgr);
    // recessed panels, foreshortened toward the floor
    for (const [v0, v1] of [[0.055, 0.36], [0.45, 0.58], [0.645, 0.955]]) {
      qquad(0.14, v0, 0.86, v1, 'rgba(0,0,0,.11)', 'rgba(0,0,0,.40)', 3);
      qquad(0.17, v0 + 0.018, 0.83, v1 - 0.018, null, 'rgba(170,235,225,.14)', 2);
    }
    qquad(0, 0, 0.65, 0.5, 'rgba(255,214,150,.07)');
    // hardware
    const hp = qp(0.86, 0.56), lp = qp(0.86, 0.545), db = qp(0.86, 0.47);
    fillRR(ctx, lp[0] - W * 0.013, lp[1] - H * 0.006, W * 0.026, H * 0.011, 3, '#d9b768');
    ctx.fillStyle = '#e8c372'; ctx.beginPath(); ctx.arc(hp[0], hp[1], W * 0.011, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8934a'; ctx.beginPath(); ctx.arc(hp[0], hp[1], W * 0.005, 0, Math.PI * 2); ctx.fill();
    glow(ctx, hp[0], hp[1], W * 0.05, 'rgba(255,205,120,.18)');
    fillRR(ctx, db[0] - W * 0.010, db[1] - H * 0.008, W * 0.020, H * 0.018, 3, '#c9a75c');
    // threshold strip under the door
    const tb0 = qp(0, 1), tb1 = qp(1, 1);
    fillRR(ctx, tb0[0] - 4, tb0[1] + 1, (tb1[0] - tb0[0]) + 8, H * 0.016, 3, '#1c3336');

    // house number + sconce on the wall to the left
    ctx.fillStyle = 'rgba(215,245,240,.82)'; ctx.font = `700 ${Math.round(H * 0.042)}px ui-monospace, 'DejaVu Sans Mono', monospace`;
    ctx.textAlign = 'center'; ctx.fillText('14', W * 0.495, H * 0.185); ctx.textAlign = 'start';
    const sx = W * 0.455, sy = H * 0.285;
    glow(ctx, sx, sy, H * 0.20 * flick, `rgba(255,200,120,${0.38 * flick})`);
    fillRR(ctx, sx - W * 0.012, sy - H * 0.035, W * 0.024, H * 0.10, 5, '#09191b');
    fillRR(ctx, sx - W * 0.009, sy - H * 0.015, W * 0.018, H * 0.065, 4, `rgba(255,226,160,${0.92 * flick})`);

    // porch deck fills the lower part of the frame
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, baseY(0)); ctx.lineTo(W, baseY(W)); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
    const dg = ctx.createLinearGradient(W * 0.2, baseY(0), W * 0.7, H);
    dg.addColorStop(0, '#0c2327'); dg.addColorStop(0.55, '#10292d'); dg.addColorStop(1, '#0a1a1d');
    ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H);
    // deck boards get wider toward the bottom (closer to the camera)
    const nB = 10;
    for (let k = 1; k <= nB; k++) {
      const f = Math.pow(k / (nB + 1), 1.5);
      const yl = baseY(0) + f * (H - baseY(0));
      const yr = baseY(W) + f * (H - baseY(W));
      line(ctx, 0, yl, W, yr, 'rgba(0,0,0,.34)', 2 + f * 2.5);
      line(ctx, 0, yl + 2.5, W, yr + 2.5, 'rgba(170,235,225,.05)', 1.5);
    }
    for (let k = 0; k < 4; k++) {
      const x = W * (0.12 + k * 0.25);
      line(ctx, x, baseY(x) + H * 0.01, x + (x - W * 0.5) * 0.08, H, 'rgba(0,0,0,.22)', 3);
    }
    // warm sconce pool on the deck around the mat
    glowEllipse(ctx, W * 0.66, H * 0.62, W * 0.30, H * 0.20, `rgba(255,196,110,${0.20 * flick})`);
    // soft shadow along the wall
    const shg = ctx.createLinearGradient(0, baseY(0), 0, baseY(0) + H * 0.10);
    shg.addColorStop(0, 'rgba(0,0,0,.45)'); shg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shg; ctx.fillRect(0, baseY(0) - 4, W, H * 0.12);
    ctx.restore();

    // doormat right in front of the door (seen from above)
    const matPts = [[W * 0.585, H * 0.545], [W * 0.80, H * 0.56], [W * 0.845, H * 0.655], [W * 0.555, H * 0.64]];
    poly(ctx, matPts, '#152724');
    ctx.strokeStyle = 'rgba(190,235,220,.18)'; ctx.lineWidth = 2.5;
    const inner = [[W * 0.602, H * 0.556], [W * 0.785, H * 0.569], [W * 0.826, H * 0.645], [W * 0.575, H * 0.632]];
    ctx.beginPath(); inner.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const u = i / 8;
      line(ctx, matPts[0][0] + (matPts[1][0] - matPts[0][0]) * u, matPts[0][1] + (matPts[1][1] - matPts[0][1]) * u, matPts[3][0] + (matPts[2][0] - matPts[3][0]) * u, matPts[3][1] + (matPts[2][1] - matPts[3][1]) * u, 'rgba(0,0,0,.26)', 2.5);
    }

    // delivery box on the mat — mostly the top face
    const bx = W * 0.645, by = H * 0.555, bw = W * 0.075, bd = H * 0.068, bh = H * 0.022;
    glowEllipse(ctx, bx + bw * 0.55, by + bd + bh * 0.9, bw * 0.85, bd * 0.35, 'rgba(0,0,0,.5)');
    poly(ctx, [[bx, by], [bx + bw, by - bd * 0.12], [bx + bw, by + bd * 0.90], [bx, by + bd]], '#5a4a33');
    poly(ctx, [[bx, by + bd * 0.98], [bx + bw, by + bd * 0.88], [bx + bw, by + bd * 0.88 + bh], [bx, by + bd * 0.98 + bh]], '#2a2117');
    ctx.strokeStyle = 'rgba(222,190,130,.65)'; ctx.lineWidth = W * 0.006;
    ctx.beginPath(); ctx.moveTo(bx + bw * 0.46, by - bd * 0.06); ctx.lineTo(bx + bw * 0.46, by + bd * 0.94); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by + bd * 0.48); ctx.lineTo(bx + bw, by + bd * 0.37); ctx.stroke();
    fillRR(ctx, bx + bw * 0.10, by + bd * 0.12, bw * 0.28, bd * 0.30, 3, 'rgba(232,238,228,.78)');
    line(ctx, bx + bw * 0.14, by + bd * 0.21, bx + bw * 0.33, by + bd * 0.185, 'rgba(30,40,40,.7)', 2);
    line(ctx, bx + bw * 0.14, by + bd * 0.30, bx + bw * 0.30, by + bd * 0.28, 'rgba(30,40,40,.55)', 2);

    // potted plant, seen from above (bottom-left foreground)
    const ppx = W * 0.13, ppy = H * 0.79;
    glowEllipse(ctx, ppx + W * 0.015, ppy + H * 0.025, W * 0.09, H * 0.07, 'rgba(0,0,0,.5)');
    const sway = Math.sin(t * 1.3) * 4;
    for (let i = 0; i < 11; i++) {
      const ang = (i / 11) * Math.PI * 2 + 0.2 + sway * 0.008;
      const len = (W * 0.075) * (0.8 + 0.3 * ((i * 7) % 3) / 2);
      ctx.save(); ctx.translate(ppx, ppy); ctx.rotate(ang);
      ctx.fillStyle = i % 2 ? '#173d34' : '#103029';
      ctx.beginPath(); ctx.ellipse(len, 0, len * 0.9, len * 0.21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(170,235,205,.14)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(len * 0.2, 0); ctx.lineTo(len * 1.75, 0); ctx.stroke();
      ctx.restore();
    }
    const prx = W * 0.062, pry = H * 0.060;
    ctx.fillStyle = '#214346'; ctx.beginPath(); ctx.ellipse(ppx, ppy, prx * 1.12, pry * 1.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2d585a'; ctx.beginPath(); ctx.ellipse(ppx, ppy, prx, pry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1815'; ctx.beginPath(); ctx.ellipse(ppx, ppy, prx * 0.82, pry * 0.82, 0, 0, Math.PI * 2); ctx.fill();

    // cat crossing the porch, seen from above
    const period = 16, ph = (t % period) / period;
    if (ph > 0.10 && ph < 0.64) {
      const u = (ph - 0.10) / 0.54;
      const cx = W * (-0.06 + u * 1.12);
      const cy = H * (0.745 + 0.035 * Math.sin(u * Math.PI));
      glowEllipse(ctx, cx + W * 0.012, cy + H * 0.022, W * 0.052, H * 0.022, 'rgba(0,0,0,.48)');
      drawCatTop(ctx, cx, cy, H / 540 * 1.75, '#020a0c', t, 1, 'rgba(120,255,220,.9)');
    }

    grain(ctx, W, H);
    vignette(ctx, W, H);
  }

  // ---- Driveway helpers ----
  function drawCar(ctx, cx, cy, s, dir) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(dir * s, s);
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.ellipse(0, 4, 120, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#071317';
    ctx.beginPath();
    ctx.moveTo(-108, -18); ctx.lineTo(-104, -44); ctx.quadraticCurveTo(-98, -58, -74, -60);
    ctx.lineTo(-48, -62); ctx.lineTo(-26, -94); ctx.quadraticCurveTo(-18, -102, -2, -102); ctx.lineTo(40, -102);
    ctx.quadraticCurveTo(56, -100, 66, -84); ctx.lineTo(82, -62); ctx.lineTo(104, -56);
    ctx.quadraticCurveTo(116, -50, 114, -34); ctx.lineTo(112, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(90,170,180,.16)';
    ctx.beginPath(); ctx.moveTo(-42, -64); ctx.lineTo(-24, -92); ctx.lineTo(-4, -94); ctx.lineTo(-4, -64); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, -64); ctx.lineTo(4, -94); ctx.lineTo(38, -94); ctx.quadraticCurveTo(52, -92, 60, -80); ctx.lineTo(70, -64); ctx.closePath(); ctx.fill();
    for (const wx of [-66, 70]) {
      ctx.fillStyle = '#020708'; ctx.beginPath(); ctx.arc(wx, -10, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(150,210,205,.22)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(wx, -10, 14, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,244,200,.95)'; ctx.beginPath(); ctx.ellipse(112, -46, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,70,60,.9)'; ctx.beginPath(); ctx.ellipse(-108, -44, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Driveway: street, road, foreground driveway and lawn — no house or garage in frame
  function sceneDriveway(ctx, W, H, t) {
    skyGrad(ctx, W, H, [[0, '#04101a'], [0.55, '#0a2027'], [1, '#0f2b2e']], 0.54);
    drawStars(ctx, W, H, t, 0.44);
    drawMoon(ctx, W * 0.78, H * 0.13, H * 0.038);
    drawClouds(ctx, W, H, t, 0.11, 0.08);
    treeLine(ctx, W, H, 0.52, '#051417', 21, 0.9);

    // neighbour houses across the street
    const houses = [[0.03, 0.30, 0.24, 0.20, '#081a1d'], [0.34, 0.34, 0.20, 0.16, '#07171a'], [0.57, 0.32, 0.16, 0.18, '#091b1e'], [0.78, 0.35, 0.19, 0.15, '#081a1d']];
    for (const [hx, hy, hw, hh, hc] of houses) {
      ctx.fillStyle = hc; ctx.fillRect(W * hx, H * hy, W * hw, H * hh);
      poly(ctx, [[W * (hx - 0.02), H * hy], [W * (hx + hw / 2), H * (hy - 0.085)], [W * (hx + hw + 0.02), H * hy]], '#041114');
      for (let i = 0; i < 2; i++) {
        const wx = W * (hx + 0.035 + i * hw * 0.42), wy = H * (hy + 0.05), ww = W * hw * 0.2, wh = H * 0.042;
        glow(ctx, wx + ww / 2, wy + wh / 2, W * 0.035, 'rgba(255,190,100,.20)');
        ctx.fillStyle = 'rgba(255,206,128,.72)'; ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(60,30,10,.6)'; ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
      }
    }

    // far sidewalk + road
    ctx.fillStyle = '#0a1c1e'; ctx.fillRect(0, H * 0.50, W, H * 0.03);
    const rg = ctx.createLinearGradient(0, H * 0.53, 0, H * 0.68);
    rg.addColorStop(0, '#10262a'); rg.addColorStop(0.5, '#0d2125'); rg.addColorStop(1, '#081619');
    ctx.fillStyle = rg; ctx.fillRect(0, H * 0.53, W, H * 0.15);
    line(ctx, 0, H * 0.53, W, H * 0.53, 'rgba(170,230,225,.18)', 2);
    line(ctx, 0, H * 0.68, W, H * 0.68, 'rgba(170,230,225,.18)', 2);
    ctx.strokeStyle = 'rgba(220,240,220,.20)'; ctx.lineWidth = 3; ctx.setLineDash([W * 0.03, W * 0.03]);
    ctx.beginPath(); ctx.moveTo(0, H * 0.605); ctx.lineTo(W, H * 0.605); ctx.stroke(); ctx.setLineDash([]);

    // streetlight across the street
    const lx = W * 0.26, ly = H * 0.27;
    line(ctx, lx, H * 0.52, lx, ly, '#0a1a1c', 7);
    ctx.strokeStyle = '#0a1a1c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + W * 0.02, ly - H * 0.04, lx + W * 0.055, ly - H * 0.015); ctx.stroke();
    glow(ctx, lx + W * 0.06, ly, H * 0.18, 'rgba(255,214,140,.34)');
    ctx.fillStyle = 'rgba(255,232,175,.95)'; ctx.beginPath(); ctx.ellipse(lx + W * 0.06, ly, W * 0.012, H * 0.008, 0, 0, Math.PI * 2); ctx.fill();
    glowEllipse(ctx, lx + W * 0.06, H * 0.605, W * 0.21, H * 0.075, 'rgba(255,206,120,.20)');
    const cone = ctx.createLinearGradient(lx, ly, lx + W * 0.06, H * 0.61);
    cone.addColorStop(0, 'rgba(255,214,140,.16)'); cone.addColorStop(1, 'rgba(255,214,140,0)');
    poly(ctx, [[lx + W * 0.05, ly], [lx + W * 0.075, ly], [lx + W * 0.28, H * 0.635], [lx - W * 0.16, H * 0.635]], cone);

    // passing car on the road
    const cp = (t % 12) / 12;
    if (cp < 0.42) {
      const u = cp / 0.42;
      const cx = W * (-0.12 + u * 1.24), cy = H * 0.625, cs = H / 540 * 0.82;
      const bg = ctx.createLinearGradient(cx + 80, cy, cx + 320, cy + 20);
      bg.addColorStop(0, 'rgba(255,240,190,.30)'); bg.addColorStop(1, 'rgba(255,240,190,0)');
      poly(ctx, [[cx + 78, cy - 18], [cx + 78, cy + 2], [cx + 330, cy + 34], [cx + 330, cy - 6]], bg);
      glowEllipse(ctx, cx + 20, cy + 22, 180, 16, 'rgba(255,230,170,.16)');
      drawCar(ctx, cx, cy, cs, 1);
      glow(ctx, cx + 110 * cs, cy - 46 * cs, 46, 'rgba(255,244,200,.5)');
      glow(ctx, cx - 108 * cs, cy - 44 * cs, 34, 'rgba(255,70,60,.36)');
    }

    // near kerb + grass verge
    let g = ctx.createLinearGradient(0, H * 0.68, 0, H * 0.76);
    g.addColorStop(0, '#0b211c'); g.addColorStop(1, '#071612');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.68, W, H * 0.08);
    line(ctx, 0, H * 0.685, W, H * 0.685, 'rgba(170,230,225,.14)', 2);

    // foreground driveway coming toward the bottom of frame
    const dg = ctx.createLinearGradient(W * 0.5, H * 0.70, W * 0.5, H);
    dg.addColorStop(0, '#10262a'); dg.addColorStop(0.55, '#0c1f22'); dg.addColorStop(1, '#0a1a1d');
    poly(ctx, [[W * 0.34, H * 0.71], [W * 0.66, H * 0.71], [W * 0.94, H], [W * 0.06, H]], dg);
    // expansion joints converging toward the road
    const vpx = W * 0.50;
    for (const bx of [0.16, 0.31, 0.46, 0.60, 0.74, 0.88]) line(ctx, vpx + (W * bx - vpx) * 0.44, H * 0.715, W * bx, H, 'rgba(0,0,0,.34)', 3.5);
    for (const [yy, th] of [[0.80, 2.5], [0.90, 3.5]]) {
      const half = 0.34 + ((yy - 0.71) / 0.29) * 0.44;
      line(ctx, W * (0.5 - half), H * yy, W * (0.5 + half), H * yy, 'rgba(0,0,0,.30)', th);
    }
    // wet sheen on the driveway catching the streetlight
    glowEllipse(ctx, W * 0.42, H * 0.88, W * 0.20, H * 0.09, 'rgba(255,206,120,.10)');
    glowEllipse(ctx, W * 0.60, H * 0.78, W * 0.12, H * 0.035, 'rgba(170,225,220,.07)');

    // lawn wedges either side
    const lg = ctx.createLinearGradient(0, H * 0.74, 0, H);
    lg.addColorStop(0, '#0a1f19'); lg.addColorStop(1, '#05110d');
    poly(ctx, [[0, H * 0.72], [W * 0.345, H * 0.715], [W * 0.06, H], [0, H]], lg);
    poly(ctx, [[W, H * 0.72], [W * 0.655, H * 0.715], [W * 0.94, H], [W, H]], lg);
    // low shrubs on the right lawn
    const sw = Math.sin(t * 1.0) * 5;
    ctx.fillStyle = '#07150f';
    for (const [bx, by, r] of [[0.965, 0.78, 0.055], [0.905, 0.82, 0.045], [0.985, 0.90, 0.06]]) {
      ctx.beginPath(); ctx.ellipse(W * bx + sw, H * by, W * r, H * r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
    }

    // big tree on the left, foreground
    const sway = Math.sin(t * 0.8) * 7;
    ctx.strokeStyle = '#04100f'; ctx.lineCap = 'round';
    ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(W * 0.09, H * 0.74); ctx.quadraticCurveTo(W * 0.115, H * 0.5, W * 0.105 + sway * 0.4, H * 0.24); ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(W * 0.108, H * 0.40); ctx.lineTo(W * 0.23 + sway, H * 0.27); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.108, H * 0.34); ctx.lineTo(W * 0.01 + sway, H * 0.22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.108, H * 0.28); ctx.lineTo(W * 0.18 + sway, H * 0.10); ctx.stroke();
    ctx.fillStyle = '#041210';
    for (const [ox, oy, rx, ry] of [[0.05, 0.16, 0.095, 0.11], [0.16, 0.14, 0.085, 0.10], [0.22, 0.25, 0.07, 0.07], [0.02, 0.30, 0.075, 0.06], [0.12, 0.06, 0.07, 0.06]]) {
      ctx.beginPath(); ctx.ellipse(W * ox + sway * (1 - oy), H * oy, W * rx, H * ry, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineCap = 'butt';

    // mailbox on the right lawn
    ctx.fillStyle = '#071316'; ctx.fillRect(W * 0.795, H * 0.74, W * 0.012, H * 0.17);
    fillRR(ctx, W * 0.765, H * 0.705, W * 0.072, H * 0.058, 12, '#0c2023');
    ctx.fillStyle = '#0a1a1c'; ctx.fillRect(W * 0.765, H * 0.755, W * 0.006, H * 0.04);
    ctx.strokeStyle = 'rgba(180,235,225,.14)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * 0.78, H * 0.724); ctx.lineTo(W * 0.828, H * 0.724); ctx.stroke();
    ctx.fillStyle = 'rgba(220,90,70,.75)'; ctx.fillRect(W * 0.833, H * 0.695, W * 0.004, H * 0.03);

    // cat sitting on the lawn by the mailbox, watching the road
    glowEllipse(ctx, W * 0.735, H * 0.845, W * 0.042, H * 0.012, 'rgba(0,0,0,.4)');
    ctx.save(); ctx.translate(W * 0.735, H * 0.845); ctx.scale(H / 540 * 0.95, H / 540 * 0.95);
    ctx.fillStyle = '#020a0c';
    ctx.beginPath(); ctx.ellipse(0, -18, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -42, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -49); ctx.lineTo(1, -60); ctx.lineTo(8, -52); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(9, -51); ctx.lineTo(16, -59); ctx.lineTo(16, -47); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#020a0c'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(-30, -2, -28 + Math.sin(t * 2) * 5, -14); ctx.stroke();
    ctx.fillStyle = 'rgba(130,255,225,.85)';
    ctx.beginPath(); ctx.arc(4, -43, 1.4, 0, Math.PI * 2); ctx.arc(10, -43, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.lineCap = 'butt';

    grain(ctx, W, H);
    vignette(ctx, W, H);
  }

  // ---- Back Yard: fence, string lights, patio, fox crossing the lawn ----
  function sceneBackYard(ctx, W, H, t) {
    skyGrad(ctx, W, H, [[0, '#04101a'], [0.5, '#0a2228'], [1, '#0e2a29']], 0.58);
    drawStars(ctx, W, H, t, 0.44);
    drawMoon(ctx, W * 0.80, H * 0.12, H * 0.036);
    drawClouds(ctx, W, H, t, 0.09, 0.07);
    treeLine(ctx, W, H, 0.52, '#05141a', 33, 0.9);

    // lawn
    let g = ctx.createLinearGradient(0, H * 0.60, 0, H);
    g.addColorStop(0, '#0e2a22'); g.addColorStop(1, '#061310');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.60, W, H * 0.40);
    // mowing stripes perspective
    const vpx = W * 0.5;
    for (let i = 0; i < 8; i++) {
      const x0 = W * (i / 8), x1 = W * ((i + 1) / 8);
      ctx.fillStyle = i % 2 ? 'rgba(160,240,200,.032)' : 'rgba(0,0,0,.06)';
      ctx.beginPath(); ctx.moveTo(vpx + (x0 - vpx) * 0.62, H * 0.64); ctx.lineTo(vpx + (x1 - vpx) * 0.62, H * 0.64); ctx.lineTo(x1, H); ctx.lineTo(x0, H); ctx.closePath(); ctx.fill();
    }

    // back fence
    const fy0 = H * 0.44, fy1 = H * 0.63;
    ctx.fillStyle = '#0a1e20'; ctx.fillRect(0, fy0, W, fy1 - fy0);
    for (let x = -8; x < W; x += W * 0.030) {
      const shade = 0.86 + 0.14 * Math.sin(x * 0.13);
      ctx.fillStyle = `rgba(12,36,38,${shade})`;
      ctx.fillRect(x, fy0 - H * 0.012, W * 0.024, (fy1 - fy0) + H * 0.012);
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x + W * 0.024, fy0 - H * 0.012, 3, (fy1 - fy0) + H * 0.012);
      ctx.fillStyle = 'rgba(170,230,220,.05)'; ctx.fillRect(x, fy0 - H * 0.012, W * 0.024, 2);
    }
    ctx.fillStyle = 'rgba(164,226,218,.10)'; ctx.fillRect(0, fy0 + H * 0.035, W, 7); ctx.fillRect(0, H * 0.565, W, 7);
    // gate right
    ctx.fillStyle = '#0b2022'; ctx.fillRect(W * 0.72, fy0 - H * 0.01, W * 0.11, fy1 - fy0 + H * 0.01);
    for (let i = 1; i < 5; i++) line(ctx, W * 0.72 + i * W * 0.022, fy0, W * 0.72 + i * W * 0.022, fy1, 'rgba(0,0,0,.38)', 3);
    line(ctx, W * 0.73, H * 0.565, W * 0.82, fy0 + H * 0.02, 'rgba(150,220,210,.12)', 4);
    ctx.strokeStyle = 'rgba(170,230,220,.14)'; ctx.lineWidth = 3; ctx.strokeRect(W * 0.72, fy0 - H * 0.01, W * 0.11, fy1 - fy0 + H * 0.01);

    // flower bed + bushes along fence
    ctx.fillStyle = '#0a1913'; ctx.fillRect(0, fy1 - H * 0.01, W, H * 0.045);
    const sway = Math.sin(t * 1.1) * 5;
    for (const [bx, br, by] of [[0.04, 0.07, 0.635], [0.16, 0.055, 0.645], [0.30, 0.045, 0.635], [0.47, 0.06, 0.642], [0.60, 0.04, 0.635], [0.90, 0.065, 0.645]]) {
      ctx.fillStyle = '#08160f';
      ctx.beginPath(); ctx.ellipse(W * bx + sway * (bx > 0.5 ? -1 : 1), H * by, W * br, H * br * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(120,200,150,.05)';
      ctx.beginPath(); ctx.ellipse(W * (bx - 0.01) + sway, H * (by - 0.015), W * br * 0.6, H * br * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    }

    // big tree on the right
    ctx.strokeStyle = '#040f10'; ctx.lineCap = 'round';
    ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(W * 0.95, H * 0.76); ctx.quadraticCurveTo(W * 0.93, H * 0.5, W * 0.94 + sway * 0.5, H * 0.22); ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(W * 0.94, H * 0.36); ctx.lineTo(W * 0.83 + sway, H * 0.23); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.94, H * 0.30); ctx.lineTo(W + sway, H * 0.16); ctx.stroke();
    ctx.fillStyle = '#041110';
    for (const [ox, oy, rx, ry] of [[0.90, 0.14, 0.09, 0.10], [0.99, 0.11, 0.08, 0.09], [0.84, 0.24, 0.06, 0.06], [0.97, 0.25, 0.07, 0.07], [0.925, 0.05, 0.07, 0.06]]) {
      ctx.beginPath(); ctx.ellipse(W * ox + sway * (1 - oy), H * oy, W * rx, H * ry, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineCap = 'butt';

    // string lights
    const x0 = 0, y0 = H * 0.16, x1 = W * 0.93, y1 = H * 0.22, qx = W * 0.47, qy = H * 0.44;
    ctx.strokeStyle = 'rgba(190,230,225,.22)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(qx, qy, x1, y1); ctx.stroke();
    for (let i = 1; i < 16; i++) {
      const u = i / 16, iu = 1 - u;
      const bx = iu * iu * x0 + 2 * iu * u * qx + u * u * x1;
      const by = iu * iu * y0 + 2 * iu * u * qy + u * u * y1;
      const tw = 0.72 + 0.28 * Math.abs(Math.sin(t * 1.1 + i * 2.3));
      glow(ctx, bx, by + 6, W * 0.026 * tw, `rgba(255,200,110,${0.34 * tw})`);
      ctx.fillStyle = `rgba(255,222,150,${0.95 * tw})`;
      ctx.beginPath(); ctx.ellipse(bx, by + 8, W * 0.0034, H * 0.008, 0, 0, Math.PI * 2); ctx.fill();
    }

    // patio bottom-left: pavers, table, chairs, grill
    poly(ctx, [[0, H * 0.80], [W * 0.36, H * 0.80], [W * 0.44, H], [0, H]], '#0b1c1e');
    for (let i = 1; i < 5; i++) line(ctx, W * 0.36 * i / 5, H * 0.80, W * 0.44 * i / 5, H, 'rgba(0,0,0,.3)', 2);
    for (let i = 1; i < 4; i++) line(ctx, 0, H * (0.80 + i * 0.05), W * (0.36 + i * 0.02), H * (0.80 + i * 0.05), 'rgba(0,0,0,.3)', 2);
    const tx = W * 0.20, ty = H * 0.82;
    glowEllipse(ctx, tx, ty + H * 0.06, W * 0.12, H * 0.02, 'rgba(0,0,0,.5)');
    ctx.strokeStyle = '#061214'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, H * 0.94); ctx.moveTo(tx - W * 0.03, H * 0.96); ctx.lineTo(tx, H * 0.92); ctx.lineTo(tx + W * 0.03, H * 0.96); ctx.stroke();
    ctx.lineCap = 'butt';
    fillRR(ctx, tx - W * 0.10, ty - H * 0.015, W * 0.20, H * 0.022, 11, '#0d2224');
    ctx.fillStyle = 'rgba(180,235,225,.10)'; ctx.fillRect(tx - W * 0.09, ty - H * 0.012, W * 0.18, 3);
    for (const cx of [tx - W * 0.13, tx + W * 0.13]) {
      fillRR(ctx, cx - W * 0.035, ty - H * 0.06, W * 0.07, H * 0.085, 6, '#071417');
      ctx.fillStyle = '#0a1b1d'; ctx.fillRect(cx - W * 0.038, ty + H * 0.015, W * 0.076, H * 0.012);
      ctx.fillStyle = '#061214'; ctx.fillRect(cx - W * 0.032, ty + H * 0.02, 5, H * 0.055); ctx.fillRect(cx + W * 0.028, ty + H * 0.02, 5, H * 0.055);
    }
    // grill
    const gx = W * 0.50;
    glowEllipse(ctx, gx, H * 0.945, W * 0.06, H * 0.018, 'rgba(0,0,0,.45)');
    fillRR(ctx, gx - W * 0.035, H * 0.80, W * 0.07, H * 0.10, 10, '#08161a');
    poly(ctx, [[gx - W * 0.045, H * 0.80], [gx, H * 0.765], [gx + W * 0.045, H * 0.80]], '#0c2024');
    ctx.fillStyle = '#051214'; ctx.fillRect(gx - W * 0.03, H * 0.90, 6, H * 0.07); ctx.fillRect(gx + W * 0.024, H * 0.90, 6, H * 0.07);
    glow(ctx, gx, H * 0.865, W * 0.02, 'rgba(255,120,60,.25)');
    ctx.fillStyle = 'rgba(255,140,70,.6)'; ctx.beginPath(); ctx.arc(gx + W * 0.018, H * 0.85, 3, 0, Math.PI * 2); ctx.fill();

    // fox/cat crossing the lawn
    const period = 19, ph = (t % period) / period;
    if (ph > 0.12 && ph < 0.70) {
      const u = (ph - 0.12) / 0.58;
      const cx = W * (1.02 - u * 0.95);
      glowEllipse(ctx, cx, H * 0.885, W * 0.045, H * 0.012, 'rgba(0,0,0,.45)');
      drawCat(ctx, cx, H * 0.88, H / 540 * 1.05, '#030c0e', t, -1, 'rgba(160,255,200,.8)');
    }

    // fireflies
    for (let i = 0; i < 8; i++) {
      const fx = W * (0.08 + 0.84 * ((i * 0.37 + Math.sin(t * 0.26 + i * 1.7) * 0.05 + 1) % 1));
      const fy = H * (0.70 + 0.22 * ((i * 0.53 + Math.sin(t * 0.43 + i * 2.3) * 0.09 + 1) % 1));
      const a = Math.max(0, Math.sin(t * 1.7 + i * 1.9));
      if (a > 0.05) {
        glow(ctx, fx, fy, 14, `rgba(210,255,150,${0.35 * a})`);
        ctx.fillStyle = `rgba(225,255,170,${0.85 * a})`; ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
      }
    }

    grain(ctx, W, H);
    vignette(ctx, W, H);
  }

  // ---- Side Yard: alley perspective, AC unit, fence, gate lamp, drifting leaves ----
  function sceneSideYard(ctx, W, H, t) {
    const vpx = W * 0.51, vpy = H * 0.42;
    skyGrad(ctx, W, H, [[0, '#05131c'], [1, '#0b2429']], 0.62);
    drawStars(ctx, W, H, t, 0.34);
    drawMoon(ctx, W * 0.52, H * 0.12, H * 0.03);
    treeLine(ctx, W, H, 0.34, '#05151a', 44, 0.5);

    // ground / concrete path
    let g = ctx.createLinearGradient(0, H * 0.56, 0, H);
    g.addColorStop(0, '#0e2427'); g.addColorStop(0.5, '#0b1f22'); g.addColorStop(1, '#081618');
    poly(ctx, [[W * 0.45, H * 0.56], [W * 0.57, H * 0.56], [W * 0.98, H], [W * 0.02, H]], g);
    // grass shoulders
    poly(ctx, [[0, H * 0.56], [W * 0.45, H * 0.56], [W * 0.02, H], [0, H]], '#081812');
    poly(ctx, [[W, H * 0.56], [W * 0.57, H * 0.56], [W * 0.98, H], [W, H]], '#081812');
    // expansion joints
    for (const u of [0.16, 0.36, 0.62, 0.9]) {
      const y = H * (0.56 + 0.44 * u * u), half = W * (0.06 + 0.44 * u * u);
      line(ctx, vpx - half, y, vpx + half, y, 'rgba(0,0,0,.34)', 3);
      line(ctx, vpx - half, y + 3, vpx + half, y + 3, 'rgba(180,235,225,.05)', 1.5);
    }
    line(ctx, vpx, H * 0.56, vpx, H, 'rgba(0,0,0,.25)', 3);
    // puddles reflecting the gate lamp
    for (const [px, py, prx, pry] of [[0.50, 0.70, 0.07, 0.016], [0.44, 0.83, 0.11, 0.024], [0.60, 0.93, 0.10, 0.022]]) {
      glowEllipse(ctx, W * px, H * py, W * prx, H * pry, 'rgba(255,205,130,.16)');
      ctx.fillStyle = 'rgba(180,235,235,.06)'; ctx.beginPath(); ctx.ellipse(W * px, H * py, W * prx, H * pry, 0, 0, Math.PI * 2); ctx.fill();
    }

    // LEFT: house wall in perspective
    const wallX = W * 0.45;
    const wall = ctx.createLinearGradient(0, 0, wallX, H * 0.7);
    wall.addColorStop(0, '#0a2025'); wall.addColorStop(1, '#0c262a');
    poly(ctx, [[0, 0], [wallX, H * 0.30], [wallX, H * 0.56], [0, H]], wall);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(wallX, H * 0.30); ctx.lineTo(wallX, H * 0.56); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
    for (let i = 0; i <= 14; i++) {
      const yL = H * (i / 14) * 1.15;
      line(ctx, 0, yL, wallX, vpy + (yL - vpy) * (1 - wallX / vpx), 'rgba(0,0,0,.3)', 2.5);
    }
    // lit window on the wall
    const wx0 = W * 0.10, wx1 = W * 0.27;
    const yAt = (x, yL) => vpy + (yL - vpy) * (1 - x / vpx);
    poly(ctx, [[wx0, yAt(wx0, H * 0.20)], [wx1, yAt(wx1, H * 0.20)], [wx1, yAt(wx1, H * 0.66)], [wx0, yAt(wx0, H * 0.66)]], '#1b3a3d');
    poly(ctx, [[wx0 + 8, yAt(wx0, H * 0.225)], [wx1 - 8, yAt(wx1, H * 0.225)], [wx1 - 8, yAt(wx1, H * 0.635)], [wx0 + 8, yAt(wx0, H * 0.635)]], 'rgba(255,203,120,.72)');
    poly(ctx, [[wx0 + 8, yAt(wx0, H * 0.225)], [wx1 - 8, yAt(wx1, H * 0.225)], [wx1 - 8, yAt(wx1, H * 0.635)], [wx0 + 8, yAt(wx0, H * 0.635)]], 'rgba(255,214,140,.25)');
    const midX = (wx0 + wx1) / 2;
    line(ctx, midX, yAt(midX, H * 0.225), midX, yAt(midX, H * 0.635), 'rgba(15,35,35,.85)', 5);
    line(ctx, wx0 + 8, yAt((wx0 + wx1) / 2, H * 0.43), wx1 - 8, yAt((wx0 + wx1) / 2, H * 0.43), 'rgba(15,35,35,.85)', 5);
    glowEllipse(ctx, W * 0.20, H * 0.76, W * 0.26, H * 0.14, 'rgba(255,200,120,.14)');
    ctx.restore();

    // downspout on the wall near the gate
    line(ctx, wallX - W * 0.025, H * 0.30, wallX - W * 0.025, H * 0.60, '#0a1c1e', 9);
    line(ctx, wallX - W * 0.029, H * 0.30, wallX - W * 0.029, H * 0.60, 'rgba(170,230,220,.14)', 2);

    // RIGHT: wooden fence in perspective
    const fxWall = W * 0.57;
    poly(ctx, [[W, H * 0.04], [fxWall, H * 0.30], [fxWall, H * 0.56], [W, H * 0.94]], '#0b1e20');
    const nBoards = 26;
    for (let i = 0; i < nBoards; i++) {
      const u0 = i / nBoards, u1 = (i + 1) / nBoards;
      const xa = fxWall + (W - fxWall) * (u0 * u0 * 0.35 + u0 * 0.65);
      const xb = fxWall + (W - fxWall) * (u1 * u1 * 0.35 + u1 * 0.65);
      const topA = H * (0.30 - 0.26 * Math.pow(u0, 1.6)), botA = H * (0.56 + 0.38 * Math.pow(u0, 1.5));
      const topB = H * (0.30 - 0.26 * Math.pow(u1, 1.6)), botB = H * (0.56 + 0.38 * Math.pow(u1, 1.5));
      const shade = 0.84 + 0.16 * Math.sin(i * 1.7);
      poly(ctx, [[xa, topA], [xb, topB], [xb, botB], [xa, botA]], `rgb(${Math.round(13 + 4 * shade)},${Math.round(38 + 6 * shade)},${Math.round(41 + 6 * shade)})`);
      line(ctx, xb, topB, xb, botB, 'rgba(0,0,0,.32)', 2);
    }
    // fence rails
    for (const ry of [0.40, 0.68, 0.86]) {
      const yNear = H * ry, yFar = vpy + (yNear - vpy) * (1 - fxWall / vpx) * 0.98;
      line(ctx, fxWall, yFar, W, yNear, 'rgba(10,28,30,.9)', 7);
      line(ctx, fxWall, yFar - 2, W, yNear - 2, 'rgba(170,230,220,.08)', 2);
    }

    // GATE at the end
    const gx0 = W * 0.44, gx1 = W * 0.58, gy0 = H * 0.285, gy1 = H * 0.565;
    poly(ctx, [[gx0, gy0], [gx1, gy0], [gx1, gy1], [gx0, gy1]], '#081a1d');
    for (let i = 1; i < 8; i++) line(ctx, gx0 + i * (gx1 - gx0) / 8, gy0, gx0 + i * (gx1 - gx0) / 8, gy1, 'rgba(0,0,0,.45)', 2.5);
    for (const ry of [0.33, 0.50]) line(ctx, gx0, H * ry, gx1, H * ry, 'rgba(150,220,212,.12)', 3);
    ctx.strokeStyle = 'rgba(170,230,220,.2)'; ctx.lineWidth = 3; ctx.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
    // light leaking under the gate
    glowEllipse(ctx, W * 0.51, H * 0.585, W * 0.11, H * 0.03, 'rgba(255,205,130,.28)');
    ctx.fillStyle = 'rgba(255,214,145,.28)'; ctx.fillRect(gx0, gy1 - 4, gx1 - gx0, 5);

    // gate lamp
    const lf = 0.88 + 0.08 * Math.sin(t * 5.1) + (Math.sin(t * 23) > 0.97 ? -0.2 : 0);
    glow(ctx, W * 0.51, H * 0.255, W * 0.14 * lf, `rgba(255,200,110,${0.4 * lf})`);
    ctx.fillStyle = '#0a1c1e'; ctx.fillRect(W * 0.503, H * 0.22, W * 0.014, H * 0.025);
    ctx.fillStyle = `rgba(255,228,165,${0.95 * lf})`; ctx.beginPath(); ctx.ellipse(W * 0.51, H * 0.252, W * 0.009, H * 0.012, 0, 0, Math.PI * 2); ctx.fill();

    // AC condenser unit on the left
    const acx = W * 0.035, acy = H * 0.60, acw = W * 0.17, ach = H * 0.27;
    glowEllipse(ctx, acx + acw / 2, acy + ach + 8, acw * 0.8, H * 0.03, 'rgba(0,0,0,.5)');
    fillRR(ctx, acx, acy, acw, ach, 6, '#0e2629');
    ctx.strokeStyle = 'rgba(170,230,225,.14)'; ctx.lineWidth = 2; ctx.strokeRect(acx + 6, acy + 6, acw - 12, ach - 12);
    const fanx = acx + acw * 0.5, fany = acy + ach * 0.45, fanr = Math.min(acw, ach) * 0.34;
    ctx.fillStyle = '#061417'; ctx.beginPath(); ctx.arc(fanx, fany, fanr, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(fanx, fany); ctx.rotate(t * 5.5);
    ctx.strokeStyle = 'rgba(140,200,195,.28)'; ctx.lineWidth = fanr * 0.28; ctx.lineCap = 'butt';
    for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.arc(0, 0, fanr * 0.6, 0, Math.PI * 0.55); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(160,225,220,.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(fanx, fany, fanr, 0, Math.PI * 2); ctx.stroke();
    line(ctx, acx + 10, acy + ach * 0.84, acx + acw - 10, acy + ach * 0.84, 'rgba(0,0,0,.4)', 3);
    line(ctx, acx + acw, acy + ach * 0.75, wallX, acy + ach * 0.55, '#0b1c1e', 6);
    line(ctx, acx + acw, acy + ach * 0.82, wallX, acy + ach * 0.62, '#0b1c1e', 5);

    // trash bin on the right
    const tx = W * 0.76, tby = H * 0.88;
    glowEllipse(ctx, tx + W * 0.06, tby + 4, W * 0.09, H * 0.02, 'rgba(0,0,0,.45)');
    poly(ctx, [[tx, H * 0.60], [tx + W * 0.13, H * 0.585], [tx + W * 0.115, tby], [tx + W * 0.012, tby]], '#0c2225');
    poly(ctx, [[tx - W * 0.01, H * 0.60], [tx + W * 0.065, H * 0.56], [tx + W * 0.14, H * 0.585], [tx + W * 0.13, H * 0.602]], '#0f2a2d');
    ctx.fillStyle = 'rgba(170,230,225,.10)'; ctx.fillRect(tx + W * 0.016, H * 0.66, W * 0.012, H * 0.18);
    line(ctx, tx + W * 0.125, H * 0.63, tx + W * 0.15, H * 0.63, '#08191b', 6);

    // potted shrub near the camera
    ctx.fillStyle = '#0b2022'; ctx.beginPath(); ctx.ellipse(W * 0.10, H * 0.93, W * 0.085, H * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    const sw = Math.sin(t * 1.4) * 4;
    ctx.fillStyle = '#0d2a24';
    for (const [ox, oy, rx, ry] of [[0.07, 0.885, 0.045, 0.035], [0.115, 0.875, 0.05, 0.04], [0.155, 0.895, 0.04, 0.03]]) {
      ctx.beginPath(); ctx.ellipse(W * ox + sw, H * oy, W * rx, H * ry, 0, 0, Math.PI * 2); ctx.fill();
    }

    // drifting leaves
    for (let i = 0; i < 11; i++) {
      const sp = 0.045 + (i % 4) * 0.018;
      const u = ((t * sp + i * 0.173) % 1.12) - 0.06;
      const x = W * u;
      const y = H * (0.42 + 0.50 * ((i * 0.31) % 1)) + Math.sin(t * 1.5 + i) * 20;
      const sz = 0.7 + 0.5 * ((i * 0.17) % 1);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (0.8 + (i % 3) * 0.25) + i);
      ctx.fillStyle = `rgba(${150 + (i % 3) * 20},${120 + (i % 2) * 30},70,${0.42 + 0.18 * Math.sin(t * 2 + i)})`;
      ctx.beginPath(); ctx.ellipse(0, 0, 12 * sz, 5 * sz, 0, 0, Math.PI * 2); ctx.fill();
      line(ctx, -11 * sz, 0, 11 * sz, 0, 'rgba(60,45,20,.5)', 1.5);
      ctx.restore();
    }

    grain(ctx, W, H);
    vignette(ctx, W, H);
  }

  // Garage: mounted high above the garage door, looking steeply down the apron
  function sceneGarage(ctx, W, H, t) {
    const topH = H * 0.125;
    // concrete apron fills the frame
    let g = ctx.createLinearGradient(0, topH, 0, H);
    g.addColorStop(0, '#10272b'); g.addColorStop(0.5, '#0d2024'); g.addColorStop(1, '#081619');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(150,220,215,.016)' : 'rgba(0,0,0,.035)';
      const y0 = topH + (H - topH) * (i / 6);
      ctx.fillRect(0, y0, W, (H - topH) / 12);
    }
    // grass strips narrowing into the distance at the bottom
    let sg = ctx.createLinearGradient(0, topH, 0, H);
    sg.addColorStop(0, '#081a14'); sg.addColorStop(1, '#05110d');
    poly(ctx, [[0, topH], [W * 0.035, topH], [W * 0.012, H], [0, H]], sg);
    poly(ctx, [[W, topH], [W * 0.965, topH], [W * 0.988, H], [W, H]], sg);

    // lengthwise expansion joints converge toward the far end (bottom of frame)
    const vpx = W * 0.50;
    for (const xTop of [0.05, 0.275, 0.50, 0.725, 0.95]) {
      const xb = vpx + (W * xTop - vpx) * 0.72;
      line(ctx, W * xTop, topH, xb, H, 'rgba(0,0,0,.34)', 3.5);
      line(ctx, W * xTop + 2, topH, xb + 2, H, 'rgba(180,235,225,.04)', 1.5);
    }
    // cross joints get closer together toward the bottom
    for (const [yy, th] of [[0.25, 2], [0.40, 2.5], [0.53, 3], [0.64, 3], [0.73, 3.5], [0.80, 4]]) {
      line(ctx, 0, H * yy, W, H * yy, 'rgba(0,0,0,.30)', th);
      line(ctx, 0, H * yy + 3, W, H * yy + 3, 'rgba(180,235,225,.04)', 1.5);
    }
    // stains + puddle reflecting the wall lamp
    glowEllipse(ctx, W * 0.66, H * 0.30, W * 0.09, H * 0.045, 'rgba(0,0,0,.24)');
    glowEllipse(ctx, W * 0.75, H * 0.82, W * 0.10, H * 0.05, 'rgba(0,0,0,.22)');
    ctx.fillStyle = 'rgba(160,220,220,.05)'; ctx.beginPath(); ctx.ellipse(W * 0.66, H * 0.63, W * 0.08, H * 0.035, 0.12, 0, Math.PI * 2); ctx.fill();
    glowEllipse(ctx, W * 0.66, H * 0.63, W * 0.08, H * 0.035, 'rgba(255,205,130,.12)');

    // ---- top strip: wall and the foot of the garage door, right under the camera ----
    for (const [x0, x1] of [[0, W * 0.09], [W * 0.91, W]]) {
      ctx.fillStyle = '#081a1d'; ctx.fillRect(x0, 0, x1 - x0, topH);
      for (let y = 12; y < topH; y += 16) line(ctx, x0, y, x1, y, 'rgba(0,0,0,.3)', 2);
    }
    const dg = ctx.createLinearGradient(0, 0, 0, topH);
    dg.addColorStop(0, '#184047'); dg.addColorStop(1, '#0d282c');
    ctx.fillStyle = dg; ctx.fillRect(W * 0.09, 0, W * 0.82, topH);
    line(ctx, W * 0.09, topH * 0.36, W * 0.91, topH * 0.36, 'rgba(0,0,0,.45)', 3);
    line(ctx, W * 0.09, topH * 0.40, W * 0.91, topH * 0.40, 'rgba(180,235,225,.07)', 2);
    line(ctx, W * 0.09, topH * 0.72, W * 0.91, topH * 0.72, 'rgba(0,0,0,.45)', 3);
    ctx.fillStyle = '#051013'; ctx.fillRect(W * 0.09, topH - 8, W * 0.82, 10); // rubber seal
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, topH, W, H * 0.022);
    line(ctx, 0, topH, W, topH, 'rgba(170,230,225,.18)', 2.5);
    line(ctx, W * 0.09, 0, W * 0.09, topH, 'rgba(0,0,0,.45)', 3);
    line(ctx, W * 0.91, 0, W * 0.91, topH, 'rgba(0,0,0,.45)', 3);
    // exterior lamp on the right wall, spilling down the apron
    const lf = 0.92 + 0.06 * Math.sin(t * 4.2);
    const lx = W * 0.935, ly = H * 0.072;
    glow(ctx, lx, ly, W * 0.085 * lf, `rgba(255,205,125,${0.4 * lf})`);
    ctx.fillStyle = `rgba(255,232,170,${0.96 * lf})`; ctx.beginPath(); ctx.ellipse(lx, ly, W * 0.011, H * 0.016, 0, 0, Math.PI * 2); ctx.fill();
    glowEllipse(ctx, W * 0.80, H * 0.25, W * 0.30, H * 0.22, `rgba(255,200,120,${0.17 * lf})`);
    glow(ctx, W * 0.065, H * 0.072, W * 0.07, 'rgba(255,205,125,.22)');
    ctx.fillStyle = 'rgba(255,228,165,.8)'; ctx.beginPath(); ctx.ellipse(W * 0.065, H * 0.072, W * 0.008, H * 0.013, 0, 0, Math.PI * 2); ctx.fill();
    glowEllipse(ctx, W * 0.18, H * 0.25, W * 0.22, H * 0.16, 'rgba(255,200,120,.10)');

    // recycling bins by the left wall, seen from above
    for (const [bx, by, r] of [[0.062, 0.235, 0.054], [0.14, 0.29, 0.060]]) {
      const cx = W * bx, cy = H * by, rx = W * r, ry = rx * 0.82;
      glowEllipse(ctx, cx + W * 0.012, cy + H * 0.028, rx * 1.15, ry, 'rgba(0,0,0,.55)');
      ctx.fillStyle = '#0c2226'; ctx.beginPath(); ctx.ellipse(cx + W * 0.006, cy + H * 0.012, rx * 1.02, ry * 1.02, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#174348'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(190,240,235,.20)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(180,235,225,.10)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.78, ry * 0.78, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#0a1c1e'; ctx.beginPath(); ctx.ellipse(cx, cy - ry * 0.56, rx * 0.22, ry * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    }

    // parked car on the apron, seen from above
    const car = { x: W * 0.36, y: H * 0.50, w: W * 0.215, h: H * 0.47 };
    glowEllipse(ctx, car.x + W * 0.02, car.y + H * 0.03, car.w * 0.72, car.h * 0.60, 'rgba(0,0,0,.55)');
    for (const wy of [car.y - car.h * 0.30, car.y + car.h * 0.30]) {
      fillRR(ctx, car.x - car.w * 0.58, wy - car.h * 0.075, car.w * 0.14, car.h * 0.15, 5, '#030b0d');
      fillRR(ctx, car.x + car.w * 0.44, wy - car.h * 0.075, car.w * 0.14, car.h * 0.15, 5, '#030b0d');
    }
    const bg = ctx.createLinearGradient(car.x - car.w * 0.5, 0, car.x + car.w * 0.5, 0);
    bg.addColorStop(0, '#102b31'); bg.addColorStop(0.55, '#1a3f46'); bg.addColorStop(0.85, '#14343a'); bg.addColorStop(1, '#0c2024');
    fillRR(ctx, car.x - car.w * 0.5, car.y - car.h * 0.5, car.w, car.h, 28, bg);
    ctx.strokeStyle = 'rgba(190,240,235,.22)'; ctx.lineWidth = 2.5;
    rr(ctx, car.x - car.w * 0.5, car.y - car.h * 0.5, car.w, car.h, 28); ctx.stroke();
    fillRR(ctx, car.x - car.w * 0.28, car.y - car.h * 0.21, car.w * 0.56, car.h * 0.42, 15, '#0f292e');
    // windshields
    poly(ctx, [[car.x - car.w * 0.34, car.y - car.h * 0.25], [car.x + car.w * 0.34, car.y - car.h * 0.25], [car.x + car.w * 0.27, car.y - car.h * 0.38], [car.x - car.w * 0.27, car.y - car.h * 0.38]], '#08191e');
    poly(ctx, [[car.x - car.w * 0.32, car.y + car.h * 0.25], [car.x + car.w * 0.32, car.y + car.h * 0.25], [car.x + car.w * 0.26, car.y + car.h * 0.37], [car.x - car.w * 0.26, car.y + car.h * 0.37]], '#08191e');
    line(ctx, car.x - car.w * 0.22, car.y - car.h * 0.34, car.x + car.w * 0.02, car.y - car.h * 0.29, 'rgba(160,220,225,.18)', 4);
    line(ctx, car.x - car.w * 0.2, car.y + car.h * 0.29, car.x + car.w * 0.03, car.y + car.h * 0.34, 'rgba(160,220,225,.12)', 4);
    // mirrors, lights, and sheen from the lamp
    fillRR(ctx, car.x - car.w * 0.60, car.y - car.h * 0.16, car.w * 0.10, car.h * 0.05, 4, '#0d2428');
    fillRR(ctx, car.x + car.w * 0.50, car.y - car.h * 0.16, car.w * 0.10, car.h * 0.05, 4, '#0d2428');
    fillRR(ctx, car.x - car.w * 0.36, car.y - car.h * 0.47, car.w * 0.16, car.h * 0.022, 4, 'rgba(220,235,225,.32)');
    fillRR(ctx, car.x + car.w * 0.20, car.y - car.h * 0.47, car.w * 0.16, car.h * 0.022, 4, 'rgba(220,235,225,.32)');
    fillRR(ctx, car.x - car.w * 0.36, car.y + car.h * 0.448, car.w * 0.16, car.h * 0.018, 4, 'rgba(200,80,70,.45)');
    fillRR(ctx, car.x + car.w * 0.20, car.y + car.h * 0.448, car.w * 0.16, car.h * 0.018, 4, 'rgba(200,80,70,.45)');
    poly(ctx, [[car.x + car.w * 0.16, car.y - car.h * 0.48], [car.x + car.w * 0.42, car.y - car.h * 0.44], [car.x + car.w * 0.42, car.y + car.h * 0.28], [car.x + car.w * 0.30, car.y + car.h * 0.44]], `rgba(255,215,150,${0.07 * lf})`);

    // leaves blown onto the apron
    for (const [lx2, ly2, r, a] of [[0.72, 0.84, 0.5, 0.42], [0.86, 0.55, -0.7, 0.36], [0.60, 0.93, 0.2, 0.3], [0.78, 0.72, 1.1, 0.32], [0.93, 0.88, -0.3, 0.34]]) {
      ctx.save(); ctx.translate(W * lx2, H * ly2); ctx.rotate(r + Math.sin(t * 0.8 + lx2 * 10) * 0.15);
      ctx.fillStyle = `rgba(${150 + (a * 60) | 0},120,70,${a})`; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.012, W * 0.005, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // cat crossing the near apron, seen from above
    const period = 17, ph = (t % period) / period;
    if (ph > 0.12 && ph < 0.66) {
      const u = (ph - 0.12) / 0.54;
      const cx = W * (0.98 - u * 0.96);
      const cy = H * (0.86 + 0.02 * Math.sin(u * Math.PI));
      glowEllipse(ctx, cx + W * 0.012, cy + H * 0.02, W * 0.05, H * 0.022, 'rgba(0,0,0,.48)');
      drawCatTop(ctx, cx, cy, H / 540 * 1.55, '#020a0c', t, -1, 'rgba(160,255,210,.9)');
    }

    // drifting dust in the lamp light
    for (let i = 0; i < 10; i++) {
      const dx = W * (0.55 + 0.42 * ((i * 0.37 + Math.sin(t * 0.18 + i) * 0.05 + 1) % 1));
      const dy = H * (0.14 + 0.55 * ((i * 0.53 + Math.sin(t * 0.14 + i * 2) * 0.05 + 1) % 1));
      ctx.fillStyle = `rgba(215,250,240,${0.08 + 0.12 * Math.abs(Math.sin(t * 0.7 + i * 1.3)) * lf})`;
      ctx.beginPath(); ctx.arc(dx, dy, 1.3 + (i % 3) * 0.5, 0, Math.PI * 2); ctx.fill();
    }

    grain(ctx, W, H);
    vignette(ctx, W, H);
  }

  function drawScene(ctx, W, H, t, id) {
    ctx.clearRect(0, 0, W, H);
    if (id === 'camera.driveway') sceneDriveway(ctx, W, H, t);
    else if (id === 'camera.back_yard') sceneBackYard(ctx, W, H, t);
    else if (id === 'camera.side_yard') sceneSideYard(ctx, W, H, t);
    else if (id === 'camera.garage') sceneGarage(ctx, W, H, t);
    else sceneFrontDoor(ctx, W, H, t);
  }

  // -------------------------------------------------------------------------
  // Dialog close handlers
  // -------------------------------------------------------------------------
  document.addEventListener('click', (ev) => {
    const closer = ev.target.closest('[data-close]');
    if (closer) {
      const modal = closer.closest('.demo-modal');
      if (modal === entityModal) closeEntity();
      else if (modal === feedModal) closeFeed();
      return;
    }
    if (ev.target === entityModal) closeEntity();
    if (ev.target === feedModal) closeFeed();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    if (!feedModal.hidden) closeFeed();
    else if (!entityModal.hidden) closeEntity();
    else if (!$('#helpModal').hidden) $('#helpModal').hidden = true;
  });
  const helpModal = $('#helpModal');
  const helpBtn = $('#helpBtn');
  if (helpBtn) helpBtn.addEventListener('click', () => { helpModal.hidden = false; });
  if (helpModal) helpModal.addEventListener('click', (ev) => {
    if (ev.target === helpModal || ev.target.closest('[data-close]')) helpModal.hidden = true;
  });

  // Deep links, e.g. demo/#feed=front_door
  function openFeedFromHash() {
    const m = /^#feed=([a-z_]+)$/.exec(location.hash);
    if (!m) return;
    const id = 'camera.' + m[1];
    if (states[id]) openFeed(id);
  }
  window.addEventListener('hashchange', openFeedFromHash);
  openFeedFromHash();
})();
