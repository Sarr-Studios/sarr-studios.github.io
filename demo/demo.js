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
  }
  feedModal.addEventListener('click', (ev) => {
    const tab = ev.target.closest('[data-cam]');
    if (tab) {
      feedId = tab.dataset.cam;
      buildFeedTabs();
      setFeedHeader(feedId);
    }
  });

  function feedLoop(ts) {
    if (feedModal.hidden) { feedRaf = 0; return; }
    const t = ts / 1000;
    drawScene(feedCtx, 960, 540, t, feedId);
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
  function vignette(ctx, W, H) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.66);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.58)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function grain(ctx, W, H, n, alpha) {
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = `rgba(200,255,245,${Math.random() * alpha})`;
      ctx.fillRect(Math.random() * W, Math.random() * H, 2, 1);
    }
  }
  function drawCat(ctx, x, y, s, color, t, face) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(face || 1, 1);
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, -16, 23, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(24, -27, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(19, -33); ctx.lineTo(21, -44); ctx.lineTo(27, -35); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(27, -34); ctx.lineTo(31, -43); ctx.lineTo(34, -30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, -18); ctx.quadraticCurveTo(-38, -25 + Math.sin(t * 4) * 7, -34, -41 + Math.sin(t * 4) * 6); ctx.stroke();
    for (const lx of [-14, -5, 9, 17]) ctx.fillRect(lx, -10, 4, 12);
    ctx.restore();
  }

  // ---- Front Door: porch at night, porch light, occasional cat ----
  function sceneFrontDoor(ctx, W, H, t) {
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b2226'); g.addColorStop(1, '#061114');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(140,220,210,.05)'; ctx.lineWidth = 2;
    for (let y = 30; y < H * 0.78; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const flick = 0.9 + 0.08 * Math.sin(t * 6.3) + (Math.random() < 0.03 ? -0.3 : 0);
    glow(ctx, W * 0.30, H * 0.15, 230 * flick, 'rgba(255,196,96,.30)');
    ctx.fillStyle = `rgba(255,214,138,${flick})`; ctx.beginPath(); ctx.arc(W * 0.30, H * 0.15, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0d262a'; ctx.fillRect(W * 0.30 - 16, H * 0.05, 32, H * 0.10);
    // porch floor
    const fy = H * 0.78;
    g = ctx.createLinearGradient(0, fy, 0, H); g.addColorStop(0, '#0c1e1f'); g.addColorStop(1, '#050e10');
    ctx.fillStyle = g; ctx.fillRect(0, fy, W, H - fy);
    ctx.strokeStyle = 'rgba(150,220,210,.06)';
    for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x - 30, H); ctx.stroke(); }
    // door
    const dx = W * 0.56, dy = H * 0.20, dw = W * 0.20, dh = H * 0.58;
    fillRR(ctx, dx - 12, dy - 12, dw + 24, dh + 12, 6, '#0b2024');
    fillRR(ctx, dx, dy, dw, dh, 4, '#143338');
    ctx.strokeStyle = 'rgba(160,230,220,.17)'; ctx.lineWidth = 2;
    ctx.strokeRect(dx + 18, dy + 22, dw - 36, dh * 0.32);
    ctx.strokeRect(dx + 18, dy + dh * 0.42, dw - 36, dh * 0.44);
    ctx.fillStyle = '#f2c46b'; ctx.beginPath(); ctx.arc(dx + dw - 20, dy + dh * 0.52, 6, 0, Math.PI * 2); ctx.fill();
    // steps + mat
    ctx.fillStyle = '#0a1a1c'; ctx.fillRect(W * 0.18, H * 0.86, W * 0.40, H * 0.05);
    ctx.fillStyle = '#081416'; ctx.fillRect(W * 0.14, H * 0.91, W * 0.48, H * 0.05);
    ctx.fillStyle = '#061012'; ctx.fillRect(W * 0.10, H * 0.96, W * 0.56, H * 0.04);
    fillRR(ctx, W * 0.26, H * 0.80, W * 0.22, H * 0.045, 4, '#1c2e2b');
    // plant
    const sway = Math.sin(t * 1.2) * 7;
    ctx.fillStyle = '#0f2320'; ctx.fillRect(W * 0.08, H * 0.68, W * 0.05, H * 0.16);
    ctx.fillStyle = '#12322a';
    for (let i = 0; i < 5; i++) {
      const ang = -1.2 + i * 0.32;
      ctx.beginPath(); ctx.ellipse(W * 0.105 + Math.cos(ang) * 46, H * 0.67 + Math.sin(ang) * 54, 34, 10, ang + sway * 0.02, 0, Math.PI * 2); ctx.fill();
    }
    // cat crossing the porch
    const period = 15, ph = (t % period) / period;
    if (ph > 0.08 && ph < 0.62) {
      const cx = W * (0.02 + ((ph - 0.08) / 0.54) * 0.82);
      drawCat(ctx, cx, H * 0.875, 0.95, '#02090b', t, 1);
    }
    grain(ctx, W, H, 18, 0.05);
    vignette(ctx, W, H);
  }

  // ---- Driveway: street, tree, passing car, garage light ----
  function sceneDriveway(ctx, W, H, t) {
    let g = ctx.createLinearGradient(0, 0, 0, H * 0.6);
    g.addColorStop(0, '#06161d'); g.addColorStop(1, '#0d2629');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    glow(ctx, W * 0.16, H * 0.16, 130, 'rgba(170,230,230,.14)');
    ctx.fillStyle = 'rgba(205,245,245,.75)'; ctx.beginPath(); ctx.arc(W * 0.16, H * 0.16, 16, 0, Math.PI * 2); ctx.fill();
    // tree
    const sway = Math.sin(t * 0.9) * 9;
    ctx.strokeStyle = '#040f12'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(W * 0.10, H * 0.62); ctx.lineTo(W * 0.12, H * 0.26); ctx.stroke();
    ctx.fillStyle = '#051316';
    for (const [ox, oy, r] of [[0.06, 0.22, 70], [0.14, 0.16, 80], [0.19, 0.27, 60], [0.10, 0.31, 64]]) {
      ctx.beginPath(); ctx.ellipse(W * ox + sway * (oy + 0.1), H * oy, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    // road
    ctx.fillStyle = '#0b1b1d'; ctx.fillRect(0, H * 0.60, W, H * 0.20);
    ctx.strokeStyle = 'rgba(180,235,230,.14)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, H * 0.60); ctx.lineTo(W, H * 0.60); ctx.moveTo(0, H * 0.80); ctx.lineTo(W, H * 0.80); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,240,220,.18)'; ctx.setLineDash([26, 26]);
    ctx.beginPath(); ctx.moveTo(0, H * 0.70); ctx.lineTo(W, H * 0.70); ctx.stroke(); ctx.setLineDash([]);
    // passing car
    const cp = (t % 10) / 10;
    if (cp < 0.45) {
      const cxp = W * (1.2 - (cp / 0.45) * 1.45), cy = H * 0.67;
      glow(ctx, cxp + 135, cy, 130, 'rgba(255,240,190,.30)');
      fillRR(ctx, cxp - 70, cy - 26, 150, 34, 10, '#040c0e');
      fillRR(ctx, cxp - 30, cy - 48, 78, 28, 10, '#040c0e');
      ctx.fillStyle = 'rgba(250,235,180,.95)'; ctx.beginPath(); ctx.arc(cxp + 70, cy - 8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,90,80,.8)'; ctx.beginPath(); ctx.arc(cxp - 70, cy - 8, 5, 0, Math.PI * 2); ctx.fill();
    }
    // driveway
    ctx.fillStyle = '#0a191b';
    ctx.beginPath(); ctx.moveTo(W * 0.38, H * 0.66); ctx.lineTo(W * 0.56, H * 0.66); ctx.lineTo(W * 0.64, H); ctx.lineTo(W * 0.12, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(170,230,225,.10)'; ctx.lineWidth = 2; ctx.stroke();
    // garage
    ctx.fillStyle = '#081719'; ctx.fillRect(W * 0.62, H * 0.34, W * 0.38, H * 0.50);
    fillRR(ctx, W * 0.68, H * 0.48, W * 0.26, H * 0.34, 3, '#0e2427');
    ctx.strokeStyle = 'rgba(160,225,220,.12)';
    for (let i = 1; i < 5; i++) { const y = H * 0.48 + i * H * 0.34 / 5; ctx.beginPath(); ctx.moveTo(W * 0.68, y); ctx.lineTo(W * 0.94, y); ctx.stroke(); }
    glow(ctx, W * 0.81, H * 0.385, 130, 'rgba(255,205,120,.20)');
    ctx.fillStyle = 'rgba(255,215,140,.8)'; ctx.beginPath(); ctx.arc(W * 0.81, H * 0.385, 6, 0, Math.PI * 2); ctx.fill();
    // mailbox
    ctx.fillStyle = '#071315'; ctx.fillRect(W * 0.058, H * 0.72, W * 0.008, H * 0.2);
    fillRR(ctx, W * 0.04, H * 0.70, W * 0.045, H * 0.045, 6, '#0b1b1d');
    grain(ctx, W, H, 18, 0.05);
    vignette(ctx, W, H);
  }

  // ---- Back Yard: fence, string lights, animal crossing the lawn ----
  function sceneBackYard(ctx, W, H, t) {
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#071a20'); g.addColorStop(0.52, '#0a2022'); g.addColorStop(0.55, '#07181a'); g.addColorStop(1, '#061214');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    glow(ctx, W * 0.80, H * 0.15, 140, 'rgba(180,235,235,.16)');
    ctx.fillStyle = 'rgba(210,245,245,.8)'; ctx.beginPath(); ctx.arc(W * 0.80, H * 0.15, 17, 0, Math.PI * 2); ctx.fill();
    for (const [sx, sy] of [[0.12, 0.1], [0.32, 0.07], [0.5, 0.14], [0.64, 0.08], [0.92, 0.22]]) {
      ctx.fillStyle = `rgba(210,245,245,${0.35 + 0.35 * Math.abs(Math.sin(t * 1.1 + sx * 20))})`;
      ctx.beginPath(); ctx.arc(W * sx, H * sy, 2, 0, Math.PI * 2); ctx.fill();
    }
    // fence
    ctx.fillStyle = '#0b1e20'; ctx.fillRect(0, H * 0.42, W, H * 0.20);
    ctx.fillStyle = 'rgba(160,225,220,.10)'; ctx.fillRect(0, H * 0.46, W, 6); ctx.fillRect(0, H * 0.56, W, 6);
    for (let x = 20; x < W; x += 46) { ctx.fillStyle = '#0c2225'; ctx.fillRect(x, H * 0.41, 26, H * 0.22); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 26, H * 0.41, 3, H * 0.22); }
    // lawn
    g = ctx.createLinearGradient(0, H * 0.62, 0, H); g.addColorStop(0, '#0a1d18'); g.addColorStop(1, '#06110f');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.62, W, H * 0.38);
    // string lights across the yard
    ctx.strokeStyle = 'rgba(200,240,235,.13)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, H * 0.08);
    for (let i = 1; i <= 24; i++) { const u = i / 24; ctx.lineTo(W * u, H * 0.08 + Math.sin(u * Math.PI) * H * 0.11); }
    ctx.stroke();
    for (let i = 1; i < 12; i++) {
      const u = i / 12, x = W * u, y = H * 0.08 + Math.sin(u * Math.PI) * H * 0.11;
      glow(ctx, x, y + 4, 26, 'rgba(255,205,110,.16)');
      ctx.fillStyle = `rgba(255,214,130,${0.45 + 0.5 * Math.abs(Math.sin(t * 1.4 + i * 1.7))})`;
      ctx.beginPath(); ctx.arc(x, y + 5, 5, 0, Math.PI * 2); ctx.fill();
    }
    // bushes
    const sway = Math.sin(t * 1.1) * 5;
    ctx.fillStyle = '#07140f';
    for (const [bx, by, r] of [[0.08, 0.80, 86], [0.24, 0.86, 68], [0.90, 0.82, 92], [0.74, 0.88, 62]]) {
      ctx.beginPath(); ctx.ellipse(W * bx + sway, H * by, r, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
    // fox/cat crossing lawn
    const period = 18, ph = (t % period) / period;
    if (ph > 0.1 && ph < 0.68) {
      const cx = W * (0.95 - ((ph - 0.1) / 0.58) * 0.85);
      drawCat(ctx, cx, H * 0.83, 1.05, '#030c0d', t, -1);
    }
    // fireflies
    for (let i = 0; i < 5; i++) {
      const x = W * (0.2 + 0.6 * ((i * 0.37 + Math.sin(t * 0.3 + i) * 0.06 + 1) % 1));
      const y = H * (0.68 + 0.14 * ((i * 0.53 + Math.sin(t * 0.5 + i * 2) * 0.3 + 1) % 1));
      ctx.fillStyle = `rgba(210,255,150,${0.25 + 0.35 * Math.abs(Math.sin(t * 2 + i * 1.3))})`;
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    grain(ctx, W, H, 18, 0.05);
    vignette(ctx, W, H);
  }

  // ---- Side Yard: narrow path, fences in perspective, gate lamp, drifting leaves ----
  function sceneSideYard(ctx, W, H, t) {
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#06151a'); g.addColorStop(0.5, '#081d1c'); g.addColorStop(1, '#061214');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // path
    ctx.fillStyle = '#0a1a1b';
    ctx.beginPath(); ctx.moveTo(W * 0.44, H * 0.48); ctx.lineTo(W * 0.56, H * 0.48); ctx.lineTo(W * 0.80, H); ctx.lineTo(W * 0.20, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(170,230,225,.08)'; ctx.lineWidth = 2; ctx.stroke();
    // side fences perspective
    ctx.fillStyle = '#0b1e20';
    ctx.beginPath(); ctx.moveTo(0, H * 0.34); ctx.lineTo(W * 0.44, H * 0.48); ctx.lineTo(W * 0.42, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, H * 0.34); ctx.lineTo(W * 0.56, H * 0.48); ctx.lineTo(W * 0.58, H); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,220,215,.09)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, H * 0.44); ctx.lineTo(W * 0.44, H * 0.52); ctx.moveTo(0, H * 0.62); ctx.lineTo(W * 0.42, H * 0.64);
    ctx.moveTo(W, H * 0.44); ctx.lineTo(W * 0.56, H * 0.52); ctx.moveTo(W, H * 0.62); ctx.lineTo(W * 0.58, H * 0.64); ctx.stroke();
    // gate at the end
    ctx.fillStyle = '#0b1d20'; ctx.fillRect(W * 0.42, H * 0.30, W * 0.16, H * 0.22);
    ctx.strokeStyle = 'rgba(160,225,220,.18)'; ctx.lineWidth = 2;
    for (let i = 1; i < 6; i++) { const x = W * 0.42 + i * W * 0.16 / 6; ctx.beginPath(); ctx.moveTo(x, H * 0.30); ctx.lineTo(x, H * 0.52); ctx.stroke(); }
    // gate lamp
    const fl = 0.88 + 0.1 * Math.sin(t * 5.1);
    glow(ctx, W * 0.50, H * 0.27, 170 * fl, 'rgba(255,200,110,.24)');
    ctx.fillStyle = `rgba(255,214,140,${fl})`; ctx.beginPath(); ctx.arc(W * 0.50, H * 0.27, 8, 0, Math.PI * 2); ctx.fill();
    // drifting leaves
    for (let i = 0; i < 9; i++) {
      const sp = 0.05 + (i % 4) * 0.02;
      const x = ((t * sp + i * 0.19) % 1.15 - 0.05) * W;
      const y = H * (0.42 + 0.42 * ((i * 0.31) % 1)) + Math.sin(t * 1.4 + i) * 18;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (0.8 + i * 0.13) + i);
      ctx.fillStyle = `rgba(150,190,120,${0.34 + 0.2 * Math.sin(t * 2 + i)})`;
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    grain(ctx, W, H, 16, 0.05);
    vignette(ctx, W, H);
  }

  // ---- Garage: parked car, shelves, flickering tube light ----
  function sceneGarage(ctx, W, H, t) {
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#071417'); g.addColorStop(1, '#040d0f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // flickering fluorescent tube
    const fl = Math.random() < 0.06 ? 0.35 : 0.82 + 0.1 * Math.sin(t * 19.7);
    ctx.fillStyle = `rgba(215,245,240,${fl * 0.65})`; fillRR(ctx, W * 0.37, H * 0.06, W * 0.26, 12, 6, `rgba(215,245,240,${fl * 0.7})`);
    glow(ctx, W * 0.50, H * 0.16, 290 * fl, 'rgba(190,240,235,.14)');
    // garage door (right)
    fillRR(ctx, W * 0.70, H * 0.20, W * 0.28, H * 0.62, 3, '#0c2023');
    ctx.strokeStyle = 'rgba(160,225,220,.12)'; ctx.lineWidth = 2;
    for (let i = 1; i < 6; i++) { const y = H * 0.20 + i * H * 0.62 / 6; ctx.beginPath(); ctx.moveTo(W * 0.70, y); ctx.lineTo(W * 0.98, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,205,120,.18)'; ctx.fillRect(W * 0.70, H * 0.82, W * 0.28, 5);
    // floor
    ctx.fillStyle = '#071214'; ctx.fillRect(0, H * 0.78, W, H * 0.22);
    // car side profile
    ctx.fillStyle = '#0b1e22';
    fillRR(ctx, W * 0.06, H * 0.58, W * 0.48, H * 0.20, 34, '#0c2024');
    fillRR(ctx, W * 0.13, H * 0.44, W * 0.30, H * 0.20, 30, '#0c2024');
    ctx.fillStyle = '#08161a';
    ctx.beginPath(); ctx.arc(W * 0.17, H * 0.78, 40, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.43, H * 0.78, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(170,230,225,.16)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W * 0.17, H * 0.78, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(W * 0.43, H * 0.78, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(160,225,220,.10)';
    fillRR(ctx, W * 0.16, H * 0.47, W * 0.11, H * 0.10, 8, 'rgba(160,225,220,.10)');
    fillRR(ctx, W * 0.29, H * 0.47, W * 0.11, H * 0.10, 8, 'rgba(160,225,220,.10)');
    // shelves left
    ctx.fillStyle = '#0a1a1c'; ctx.fillRect(0, H * 0.24, W * 0.05, H * 0.54);
    for (const sy of [0.30, 0.44, 0.58, 0.70]) {
      ctx.fillStyle = '#0b1d20'; ctx.fillRect(0, H * sy, W * 0.13, 6);
      for (let i = 0; i < 3; i++) {
        const bw = 22 + (i * 7) % 14, bh = 18 + (i * 11) % 16;
        ctx.fillStyle = i % 2 ? '#0e2427' : '#0c1e21';
        ctx.fillRect(8 + i * 34, H * sy - bh, bw, bh);
      }
    }
    // a cat on the floor near the door, tail swaying
    drawCat(ctx, W * 0.64, H * 0.83, 0.65, '#020a0c', t, -1);
    grain(ctx, W, H, 22, 0.05);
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
})();
