/* S.A.R.R Mobile – touch-first floor plan + home HUD for Home Assistant
 * Local custom Lovelace card, no external dependencies.
 * Data block (floors, contacts, detectors, bypasses, panels) is shared with the
 * desktop S.A.R.R HUD card; the mobile layout/controller lives below it.
 */
(() => {
  // Generic demo floor plan (illustrative mockup — not a real home layout)
  const OUTLINE_1F = [
    [180, 470], [520, 470], [520, 985], [180, 985],
  ];

  const WALLS_1F = [
    // Office / Living partition with doorway gap
    [340, 470, 340, 595], [340, 635, 340, 730],
    // Kitchen / bath / laundry partitions with doorway gaps
    [180, 730, 225, 730], [265, 730, 360, 730], [395, 730, 450, 730], [485, 730, 520, 730],
    // Bath / Laundry partition with doorway gap
    [425, 730, 425, 795], [425, 830, 425, 925],
  ];

  const STAIRS_1F = [];

  const CONTACTS_1F = [
    { entity: 'binary_sensor.front_door_contact', name: 'Front Door', kind: 'door', x: 455, y: 470, angle: 0, len: 32, hingeSign: -1, inward: [0, 1] },
    { entity: 'binary_sensor.back_door_contact', name: 'Back Door', kind: 'door', x: 468, y: 985, angle: 0, len: 30, hingeSign: 1, inward: [0, -1] },
    { entity: 'binary_sensor.office_window_1', name: 'Office Window', kind: 'window', x: 180, y: 540, angle: 90, len: 40 },
    { entity: 'binary_sensor.office_window_2', name: 'Office Window', kind: 'window', x: 180, y: 640, angle: 90, len: 40 },
    { entity: 'binary_sensor.living_window_1', name: 'Living Window', kind: 'window', x: 382, y: 470, angle: 0, len: 36 },
    { entity: 'binary_sensor.living_window_2', name: 'Living Window', kind: 'window', x: 520, y: 540, angle: 90, len: 44 },
    { entity: 'binary_sensor.living_window_3', name: 'Living Window', kind: 'window', x: 520, y: 640, angle: 90, len: 44 },
    { entity: 'binary_sensor.kitchen_window_1', name: 'Kitchen Window', kind: 'window', x: 180, y: 860, angle: 90, len: 44 },
    { entity: 'binary_sensor.kitchen_window_2', name: 'Kitchen Window', kind: 'window', x: 255, y: 985, angle: 0, len: 40 },
    { entity: 'binary_sensor.bath_window', name: 'Bath Window', kind: 'window', x: 382, y: 985, angle: 0, len: 30 },
    { entity: 'binary_sensor.laundry_window', name: 'Laundry Window', kind: 'window', x: 520, y: 880, angle: 90, len: 40 },
  ];

  const DETECTORS_1F = [
    { entity: 'binary_sensor.living_smoke', type: 'smoke', label: 'Smoke', x: 400, y: 560 },
    { entity: 'binary_sensor.kitchen_heat', type: 'heat', label: 'Heat', x: 222, y: 920 },
    { entity: 'binary_sensor.kitchen_co', type: 'co', label: 'CO', x: 292, y: 920 },
    { entity: 'binary_sensor.kitchen_smoke', type: 'smoke', label: 'Smoke', x: 255, y: 865 },
    { entity: 'binary_sensor.laundry_smoke_co', entities: ['binary_sensor.laundry_smoke', 'binary_sensor.laundry_co'], type: 'combo', label: 'Smoke + CO', x: 472, y: 920 },
  ];

  const OUTLINE_2F = [
    [180, 470], [520, 470], [520, 985], [180, 985],
  ];
  const WALLS_2F = [
    [350, 470, 350, 585], [350, 625, 350, 760],
    [180, 760, 260, 760], [300, 760, 470, 760], [505, 760, 520, 760],
    [435, 760, 435, 800], [435, 835, 435, 985],
  ];
  const CONTACTS_2F = [
    { entity: 'binary_sensor.bedroom_1_window_1', name: 'Bedroom 1 Window', kind: 'window', x: 180, y: 550, angle: 90, len: 44 },
    { entity: 'binary_sensor.bedroom_1_window_2', name: 'Bedroom 1 Window', kind: 'window', x: 180, y: 665, angle: 90, len: 44 },
    { entity: 'binary_sensor.bedroom_1_window_3', name: 'Bedroom 1 Window', kind: 'window', x: 262, y: 470, angle: 0, len: 44 },
    { entity: 'binary_sensor.bedroom_2_window_1', name: 'Bedroom 2 Window', kind: 'window', x: 438, y: 470, angle: 0, len: 44 },
    { entity: 'binary_sensor.bedroom_2_window_2', name: 'Bedroom 2 Window', kind: 'window', x: 520, y: 615, angle: 90, len: 46 },
    { entity: 'binary_sensor.hall_window', name: 'Hall Window', kind: 'window', x: 300, y: 985, angle: 0, len: 46 },
    { entity: 'binary_sensor.bath_window_2', name: 'Upstairs Bath Window', kind: 'window', x: 520, y: 870, angle: 90, len: 38 },
  ];
  const DETECTORS_2F = [
    { entity: 'binary_sensor.hall_smoke', type: 'smoke', label: 'Smoke', x: 300, y: 830 },
  ];
  const OUTLINE_ATTIC = [[210, 520], [490, 520], [490, 940], [210, 940]];
  const DETECTORS_ATTIC = [
    { entity: 'binary_sensor.attic_smoke', type: 'smoke', label: 'Smoke', x: 350, y: 720 },
  ];
  const OUTLINE_BSMT = [[200, 540], [500, 540], [500, 930], [200, 930]];
  const DETECTORS_BSMT = [
    { entity: 'binary_sensor.basement_smoke', type: 'smoke', label: 'Smoke', x: 300, y: 640 },
    { entity: 'binary_sensor.basement_co', type: 'co', label: 'CO', x: 400, y: 640 },
    { entity: 'binary_sensor.basement_motion', type: 'motion', label: 'Motion', x: 420, y: 830 },
  ];

  const BYPASS_BY_CONTACT = {
    'binary_sensor.front_door_contact': { helper: 'input_boolean.bypass_front_door_contact', label: 'Front Door', floor: '1F' },
    'binary_sensor.back_door_contact': { helper: 'input_boolean.bypass_back_door_contact', label: 'Back Door', floor: '1F' },
    'binary_sensor.office_window_1': { helper: 'input_boolean.bypass_office_window_1', label: 'Office Window 1', floor: '1F' },
    'binary_sensor.office_window_2': { helper: 'input_boolean.bypass_office_window_2', label: 'Office Window 2', floor: '1F' },
    'binary_sensor.living_window_1': { helper: 'input_boolean.bypass_living_window_1', label: 'Living Window 1', floor: '1F' },
    'binary_sensor.living_window_2': { helper: 'input_boolean.bypass_living_window_2', label: 'Living Window 2', floor: '1F' },
    'binary_sensor.living_window_3': { helper: 'input_boolean.bypass_living_window_3', label: 'Living Window 3', floor: '1F' },
    'binary_sensor.kitchen_window_1': { helper: 'input_boolean.bypass_kitchen_window_1', label: 'Kitchen Window 1', floor: '1F' },
    'binary_sensor.kitchen_window_2': { helper: 'input_boolean.bypass_kitchen_window_2', label: 'Kitchen Window 2', floor: '1F' },
    'binary_sensor.bath_window': { helper: 'input_boolean.bypass_bath_window', label: 'Bath Window', floor: '1F' },
    'binary_sensor.laundry_window': { helper: 'input_boolean.bypass_laundry_window', label: 'Laundry Window', floor: '1F' },
    'binary_sensor.bedroom_1_window_1': { helper: 'input_boolean.bypass_bedroom_1_window_1', label: 'Bedroom 1 Window 1', floor: '2F' },
    'binary_sensor.bedroom_1_window_2': { helper: 'input_boolean.bypass_bedroom_1_window_2', label: 'Bedroom 1 Window 2', floor: '2F' },
    'binary_sensor.bedroom_1_window_3': { helper: 'input_boolean.bypass_bedroom_1_window_3', label: 'Bedroom 1 Window 3', floor: '2F' },
    'binary_sensor.bedroom_2_window_1': { helper: 'input_boolean.bypass_bedroom_2_window_1', label: 'Bedroom 2 Window 1', floor: '2F' },
    'binary_sensor.bedroom_2_window_2': { helper: 'input_boolean.bypass_bedroom_2_window_2', label: 'Bedroom 2 Window 2', floor: '2F' },
    'binary_sensor.hall_window': { helper: 'input_boolean.bypass_hall_window', label: 'Hall Window', floor: '2F' },
    'binary_sensor.bath_window_2': { helper: 'input_boolean.bypass_bath_window_2', label: 'Upstairs Bath Window', floor: '2F' },
  };

  const FLOORS = {
    '1F': {
      name: '1ST FL',
      short: '1ST FL',
      long: '1ST FLOOR',
      center: [350, 727],
      outline: OUTLINE_1F,
      walls: WALLS_1F,
      stairs: STAIRS_1F,
      contacts: CONTACTS_1F,
      detectors: DETECTORS_1F,
      labels: [
        { text: 'Office', x: 262, y: 590 },
        { text: 'Living', x: 438, y: 590 },
        { text: 'Kitchen', x: 262, y: 790 },
        { text: 'Bath', x: 382, y: 900 },
        { text: 'Laundry', x: 472, y: 862 },
      ],
      locks: [
        { entity: 'lock.front_door', name: 'Front Door Lock', chip: 'Front Door', x: 455, y: 505 },
        { entity: 'lock.back_door', name: 'Back Door Lock', chip: 'Back Door', x: 462, y: 958 },
      ],
    },
    '2F': {
      name: '2ND FL',
      short: '2ND FL',
      long: '2ND FLOOR',
      center: [350, 727],
      outline: OUTLINE_2F,
      walls: WALLS_2F,
      stairs: [],
      contacts: CONTACTS_2F,
      detectors: DETECTORS_2F,
      labels: [
        { text: 'Bedroom 1', x: 265, y: 620 },
        { text: 'Bedroom 2', x: 435, y: 610 },
        { text: 'Hall', x: 285, y: 880 },
        { text: 'Bath', x: 478, y: 870 },
      ],
      locks: [],
    },
    ATTIC: {
      name: 'ATTIC',
      short: 'ATTIC',
      long: 'ATTIC',
      center: [350, 730],
      outline: OUTLINE_ATTIC,
      walls: [],
      stairs: [],
      contacts: [],
      detectors: DETECTORS_ATTIC,
      labels: [{ text: 'Attic', x: 350, y: 640 }],
      locks: [],
    },
    BSMT: {
      name: 'BSMT',
      short: 'BSMT',
      long: 'BASEMENT',
      center: [350, 735],
      outline: OUTLINE_BSMT,
      walls: [],
      stairs: [],
      contacts: [],
      detectors: DETECTORS_BSMT,
      labels: [{ text: 'Basement', x: 300, y: 750 }],
      locks: [],
    },
  };

  const COLORS = {
    green: '#22c55e',
    yellow: '#facc15',
    red: '#ef4444',
    cyan: '#35e6ff',
    smoke: '#ff9f43',
    co: '#b6ff3b',
    heat: '#ffd54f',
    combo: '#ffb347',
    motion: '#39d5ff',
  };

  const HUDC = {
    teal: '#3ee9d0', cyan: '#35e6ff', ink: '#e8fffb', dim: '#84b7b2', faint: '#3c6968',
    green: '#22c55e', lime: '#b6ff3b', yellow: '#facc15', amber: '#ffd54f',
    orange: '#ff9f43', combo: '#ffb347', red: '#ef4444', grey: '#7b8c90',
    cpu: '#35e6ff', gpu: '#a78bfa', npu: '#3ee9d0', vram: '#fbbf24', net: '#38bdf8', disk: '#fb7185',
  };

  const SAFETY_ITEMS = [
    { name: 'Living Room Smoke', serial: '00000011', sym: 'S', color: HUDC.orange,
      ids: ['binary_sensor.living_smoke'] },
    { name: 'Kitchen Heat', serial: '00000012', sym: 'H', color: HUDC.amber,
      ids: ['binary_sensor.kitchen_heat'] },
    { name: 'Kitchen CO', serial: '00000013', sym: 'CO', color: HUDC.lime,
      ids: ['binary_sensor.kitchen_co'] },
    { name: 'Kitchen Smoke', serial: '00000014', sym: 'S', color: HUDC.orange,
      ids: ['binary_sensor.kitchen_smoke'] },
    { name: 'Laundry Room Smoke/CO', serial: '00000015', sym: 'SC', color: HUDC.combo,
      ids: ['binary_sensor.laundry_smoke', 'binary_sensor.laundry_co'] },
  ];
  const ROOM_ITEMS = [
    ['Living Room', 'binary_sensor.living_room_occupancy'],
    ['Office', 'binary_sensor.office_occupancy'],
    ['Kitchen', 'binary_sensor.kitchen_occupancy'],
    ['Dining Room', 'binary_sensor.dining_room_occupancy'],
    ['Hallway', 'binary_sensor.hallway_occupancy'],
  ];
  const CAMERA_ITEMS = [
    ['Front Door', 'camera.front_door', 'front_door'],
    ['Driveway', 'camera.driveway', 'driveway'],
    ['Back Yard', 'camera.back_yard', 'back_yard'],
    ['Side Yard', 'camera.side_yard', 'side_yard'],
    ['Garage', 'camera.garage', 'garage'],
  ];
  const VITAL_ITEMS = [
    { key: 'cpu', entity: 'sensor.sarr_vitals_sr_cpu', color: HUDC.cpu, name: 'CPU', sub: 'PROCESSOR', wave: 'ecg' },
    { key: 'gpu', entity: 'sensor.sarr_vitals_sr_gpu', color: HUDC.gpu, name: 'GPU', sub: 'INTEGRATED GPU', wave: 'gpu' },
    { key: 'npu', entity: 'sensor.sarr_vitals_sr_npu', color: HUDC.npu, name: 'NPU', sub: 'AI ACCELERATOR', wave: 'npu' },
    { key: 'vram', entity: 'sensor.sarr_vitals_sr_vram', color: HUDC.vram, name: 'VRAM', sub: 'SHARED MEMORY', wave: 'vram' },
    { key: 'net', entity: 'sensor.sarr_vitals_sr_network', color: HUDC.net, name: 'NET', sub: 'LAN · RX/TX', wave: 'net' },
    { key: 'disk', entity: 'sensor.sarr_vitals_sr_disk', color: HUDC.disk, name: 'DISK', sub: 'NVME + HDD', wave: 'disk' },
  ];
  const LIGHT_GROUPS = [
    { id: 'living', name: 'Living Room', short: 'Living', floor: '1F', x: 455, y: 665,
      lights: ['light.living_room_main'] },
    { id: 'office', name: 'Office', short: 'Office', floor: '1F', x: 222, y: 640,
      lights: ['light.office_main'] },
    { id: 'kitchen', name: 'Kitchen', short: 'Kitchen', floor: '1F', x: 215, y: 840,
      lights: ['light.kitchen_main'] },
    { id: 'bath', name: 'Bath', short: 'Bath', floor: '1F', x: 382, y: 795,
      lights: ['light.bath_main'] },
    { id: 'laundry', name: 'Laundry', short: 'Laundry', floor: '1F', x: 472, y: 795,
      lights: ['light.laundry_main'] },
    { id: 'bedroom_1', name: 'Bedroom 1', short: 'Bedroom 1', floor: '2F', x: 250, y: 690,
      lights: ['light.bedroom_1_main'] },
    { id: 'bedroom_2', name: 'Bedroom 2', short: 'Bedroom 2', floor: '2F', x: 478, y: 700,
      lights: ['light.bedroom_2_main'] },
    { id: 'hall', name: 'Upstairs Hall', short: 'Hall', floor: '2F', x: 300, y: 935,
      lights: ['light.hall_main'] },
    { id: 'attic', name: 'Attic', short: 'Attic', floor: 'ATTIC', x: 350, y: 820,
      lights: ['light.attic_main'] },
    { id: 'basement', name: 'Basement', short: 'Basement', floor: 'BSMT', x: 270, y: 850,
      lights: ['light.basement_main'] },
  ];
  const OUTDOOR_LIGHT_GROUPS = [
    { id: 'front_porch_lights', name: 'Front Porch Lights', short: 'Front Porch',
      lights: ['light.front_porch'] },
  ];
  const CW = 1272, CH = 640, CDPR = 2;
  const VRAM_LIT_ORDER = [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[3,2]];
  const MONO = "ui-monospace, 'DejaVu Sans Mono', 'SFMono-Regular', Consolas, monospace";
  const SANS = "'DejaVu Sans', Roboto, Arial, sans-serif";

  const rgbaHex = (hex, a) => {
    const h = String(hex).replace('#', '');
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
  };

  /* ------------------------------------------------------------------ */
  /* Mobile card                                                         */
  /* ------------------------------------------------------------------ */

  const MSANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, Arial, sans-serif";
  const MMONO = "ui-monospace, 'SF Mono', Menlo, 'DejaVu Sans Mono', Consolas, monospace";
  const MAP_MIN_ZOOM = 1;
  const MAP_MAX_ZOOM = 3.2;
  const FAN_ENTITY = 'switch.living_room_living_room_fan_switch';
  const ALL_LIGHT_GROUPS = LIGHT_GROUPS.concat(OUTDOOR_LIGHT_GROUPS);
  const LIGHT_BY_ID = Object.fromEntries(ALL_LIGHT_GROUPS.map((g) => [g.id, g]));
  const BULB_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8a6.2 6.2 0 0 0-3.7 11.2c.58.44.95 1.1 1.05 1.9h5.3c.1-.8.47-1.46 1.05-1.9A6.2 6.2 0 0 0 12 2.8Z" fill="currentColor" opacity=".92"/><rect x="9.5" y="17.2" width="5" height="1.6" rx=".8" fill="currentColor"/><rect x="10.3" y="19.7" width="3.4" height="1.5" rx=".75" fill="currentColor"/></svg>';
  const FAN_SVG = '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><g class="fan-blades"><path d="M16 15.2C15.2 11 13.4 7.4 10.2 5.6C9.2 7 9.8 9.8 11.8 12.2C13 13.7 14.5 14.8 16 15.2Z" opacity=".92"/><path d="M16 15.2C15.2 11 13.4 7.4 10.2 5.6C9.2 7 9.8 9.8 11.8 12.2C13 13.7 14.5 14.8 16 15.2Z" opacity=".92" transform="rotate(120 16 16)"/><path d="M16 15.2C15.2 11 13.4 7.4 10.2 5.6C9.2 7 9.8 9.8 11.8 12.2C13 13.7 14.5 14.8 16 15.2Z" opacity=".92" transform="rotate(240 16 16)"/></g><circle cx="16" cy="16" r="2.8" fill="#04151a" stroke="currentColor" stroke-width="1.8"/></svg>';
  const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const STYLES = `
    :host { display:block; color:#e8fffb; font-family:${MSANS}; -webkit-tap-highlight-color:transparent; }
    *, *::before, *::after { box-sizing:border-box; }
    [hidden] { display:none !important; }
    button { font-family:inherit; -webkit-tap-highlight-color:transparent; }
    button:focus-visible { outline:2px solid #3ee9d0; outline-offset:2px; }

    .owm { max-width:560px; margin:0 auto; display:flex; flex-direction:column; gap:12px; padding:0 0 calc(10px + env(safe-area-inset-bottom, 0px)); }

    /* hero */
    .hero { display:flex; flex-direction:column; gap:6px; padding:6px 4px 0; }
    .hero-top { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
    .eyebrow { display:flex; align-items:center; gap:7px; margin:0 0 5px; color:#84b7b2; font-family:${MMONO}; font-size:9px; font-weight:700; letter-spacing:1.25px; line-height:1.2; text-transform:uppercase; white-space:nowrap; }
    .eyebrow .dot { width:6px; height:6px; flex:none; border-radius:50%; background:#3ee9d0; box-shadow:0 0 8px #3ee9d0; }
    h1 { margin:0; color:#3ee9d0; font-size:31px; font-weight:800; line-height:1; letter-spacing:1.6px; }
    h1 em { color:#3ee9d0; font-style:normal; }
    .status-pill { display:inline-flex; align-items:center; gap:7px; flex:none; min-height:34px; margin-top:2px; padding:0 12px; color:var(--c,#22c55e); background:var(--bg,rgba(34,197,94,.10)); border:1px solid var(--bd,rgba(34,197,94,.35)); border-radius:999px; font-family:${MMONO}; font-size:10px; font-weight:800; letter-spacing:.55px; line-height:1; white-space:nowrap; }
    .status-pill i, .pill i { width:7px; height:7px; flex:none; border-radius:50%; background:currentColor; box-shadow:0 0 8px currentColor; }
    .hero-meta { display:flex; align-items:center; flex-wrap:wrap; gap:5px 8px; color:#7fb0ab; font-family:${MMONO}; font-size:10px; font-weight:650; letter-spacing:.65px; line-height:1.4; }
    .hero-meta .sep { opacity:.45; }

    @keyframes owm-fan-spin { to { transform:rotate(360deg); } }

    /* panels */
    .panel { position:relative; overflow:hidden; border:1px solid rgba(62,233,208,.16); border-radius:20px; background:radial-gradient(120% 90% at 0% 0%, rgba(20,166,140,.10), transparent 55%), linear-gradient(155deg, #081a22 0%, #050f15 58%, #030b10 100%); box-shadow:0 12px 32px rgba(0,0,0,.28); }
    .panel-head { display:flex; align-items:center; gap:8px; padding:13px 14px 10px; }
    .ptitle { display:flex; align-items:center; gap:7px; min-width:0; color:#e8fffb; font-family:${MMONO}; font-size:10px; font-weight:800; letter-spacing:1.15px; line-height:1.2; white-space:nowrap; }
    .pdot { width:6px; height:6px; flex:none; border-radius:50%; background:currentColor; box-shadow:0 0 7px currentColor; }
    .pmeta { margin-left:auto; color:#7fb0ab; font-family:${MMONO}; font-size:8.5px; font-weight:700; letter-spacing:.55px; line-height:1.3; text-align:right; white-space:nowrap; }

    /* map panel */
    .map-panel .panel-head { padding-bottom:9px; }
    .pill { display:inline-flex; align-items:center; gap:6px; flex:none; min-height:24px; margin-left:auto; padding:0 9px; color:var(--c,#22c55e); background:var(--bg,rgba(34,197,94,.08)); border:1px solid var(--bd,rgba(34,197,94,.30)); border-radius:999px; font-family:${MMONO}; font-size:8.8px; font-weight:800; letter-spacing:.5px; line-height:1; white-space:nowrap; }
    .tabs { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:6px; padding:0 12px 10px; }
    .tab { height:40px; min-width:0; padding:0 4px; color:#9fd8d0; background:rgba(4,18,24,.72); border:1px solid rgba(62,233,208,.18); border-radius:12px; font-family:${MMONO}; font-size:10.5px; font-weight:800; letter-spacing:.35px; line-height:1; white-space:nowrap; cursor:pointer; touch-action:manipulation; transition:background .15s ease, color .15s ease, transform .1s ease; }
    .tab:active { transform:scale(.97); }
    .tab.active { color:#02201d; background:linear-gradient(135deg, #10bfa8, #118b8c); border-color:transparent; box-shadow:0 4px 16px rgba(16,191,168,.28); }

    .map-wrap { position:relative; overflow:hidden; background:radial-gradient(ellipse 88% 66% at 50% 46%, #0c2831 0%, #06161c 52%, #02080b 100%); border-top:1px solid rgba(62,233,208,.10); border-bottom:1px solid rgba(62,233,208,.10); }
    #mapCanvas { display:block; width:100%; height:clamp(380px, 50vh, 440px); touch-action:none; cursor:grab; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
    #mapCanvas:active { cursor:grabbing; }
    .map-badge { position:absolute; left:10px; top:10px; z-index:3; display:inline-flex; align-items:center; gap:6px; padding:5px 8px; color:#bdf6ee; background:rgba(2,12,17,.74); border:1px solid rgba(62,233,208,.18); border-radius:999px; font-family:${MMONO}; font-size:8.5px; font-weight:800; letter-spacing:.45px; line-height:1.15; pointer-events:none; -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); }
    .map-badge i { width:6px; height:6px; flex:none; border-radius:50%; background:#22c55e; box-shadow:0 0 7px #22c55e; }
    .map-hint { position:absolute; top:17px; left:50%; z-index:3; transform:translateX(-50%); color:#7fb0ab; font-family:${MMONO}; font-size:8px; font-weight:700; letter-spacing:.45px; line-height:1.2; white-space:nowrap; pointer-events:none; opacity:.9; }
    .map-controls { position:absolute; top:10px; right:10px; z-index:4; display:flex; flex-direction:column; gap:6px; }
    .ctl { display:grid; place-items:center; width:40px; height:40px; padding:0; color:#d7fff9; background:rgba(3,16,21,.84); border:1px solid rgba(62,233,208,.22); border-radius:12px; font-family:${MMONO}; font-size:20px; font-weight:700; line-height:1; cursor:pointer; touch-action:manipulation; user-select:none; -webkit-user-select:none; -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); transition:background .12s ease, transform .1s ease; }
    .ctl:active { transform:scale(.93); background:rgba(16,191,168,.22); }
    .ctl.small { font-size:9.5px; font-weight:800; letter-spacing:.35px; }
    .ctl svg { display:block; width:19px; height:19px; }

    .map-foot { display:flex; flex-direction:column; gap:9px; padding:11px 12px 13px; }
    .chips { display:flex; flex-wrap:wrap; gap:6px; }
    .chip { display:inline-flex; align-items:flex-start; gap:6px; max-width:100%; padding:6px 9px; color:var(--c,#22c55e); background:rgba(62,233,208,.055); border:1px solid rgba(62,233,208,.17); border-radius:10px; font-family:${MMONO}; font-size:9.5px; font-weight:750; letter-spacing:.3px; line-height:1.4; }
    .chip i { width:6px; height:6px; flex:none; margin-top:3px; border-radius:50%; background:currentColor; box-shadow:0 0 6px currentColor; }
    .legend { display:flex; flex-wrap:wrap; gap:5px 11px; color:#7fb0ab; font-family:${MMONO}; font-size:8px; font-weight:650; letter-spacing:.3px; line-height:1.4; }
    .legend span { display:inline-flex; align-items:center; gap:5px; white-space:nowrap; }
    .legend b { display:inline-block; width:6px; height:6px; flex:none; border-radius:50%; }

    /* active bypass */
    .bypass-box { display:flex; flex-direction:column; gap:7px; padding:9px 9px 8px; border:1px solid rgba(250,204,21,.25); border-radius:13px; background:linear-gradient(135deg, rgba(24,24,10,.62), rgba(4,16,18,.62)); }
    .bypass-box.empty { flex-direction:row; align-items:center; gap:6px; padding:7px 10px; color:#7fb0ab; background:rgba(4,16,18,.38); border-color:rgba(62,233,208,.12); font-family:${MMONO}; font-size:8.5px; font-weight:700; letter-spacing:.45px; line-height:1.2; }
    .bypass-box.empty i { width:6px; height:6px; flex:none; border-radius:50%; background:#22c55e; box-shadow:0 0 6px #22c55e; }
    .bp-head { display:flex; align-items:center; gap:6px; color:#facc15; font-family:${MMONO}; font-size:8.8px; font-weight:800; letter-spacing:.5px; line-height:1.2; }
    .bp-title { display:inline-flex; align-items:center; gap:6px; min-width:0; }
    .bp-title i { width:6px; height:6px; flex:none; border-radius:50%; background:#facc15; box-shadow:0 0 6px #facc15; }
    .bp-clear { min-height:32px; margin-left:auto; padding:0 10px; color:#fde68a; background:rgba(250,204,21,.08); border:1px solid rgba(250,204,21,.28); border-radius:10px; font-family:${MMONO}; font-size:8px; font-weight:800; letter-spacing:.35px; cursor:pointer; }
    .bp-list { display:flex; flex-direction:column; gap:5px; }
    .bp-row { display:flex; align-items:center; gap:6px; width:100%; min-height:38px; padding:0 8px; color:#fff7d6; text-align:left; background:rgba(250,204,21,.06); border:1px solid rgba(250,204,21,.15); border-radius:10px; cursor:pointer; }
    .bp-row:active { background:rgba(250,204,21,.14); }
    .bp-fl { flex:none; color:#facc15; font-family:${MMONO}; font-size:8px; font-weight:800; letter-spacing:.35px; }
    .bp-nm { flex:1 1 auto; min-width:0; overflow:hidden; font-size:12px; font-weight:650; text-overflow:ellipsis; white-space:nowrap; }
    .bp-st { flex:none; color:#facc15; font-family:${MMONO}; font-size:8.5px; font-weight:800; letter-spacing:.3px; }
    .bp-st.closed { color:#22c55e; }
    .bp-x { flex:none; margin-left:2px; color:#facc15; font-family:${MMONO}; font-size:14px; line-height:1; opacity:.82; }

    /* room + outdoor light controls */
    .lights-box { display:flex; flex-direction:column; gap:7px; padding:10px 9px 9px; border:1px solid rgba(251,191,36,.18); border-radius:14px; background:linear-gradient(155deg, rgba(24,20,8,.44), rgba(4,16,18,.52)); }
    .lights-head { display:flex; align-items:center; gap:6px; padding:0 2px; color:#fbbf24; font-family:${MMONO}; font-size:8.8px; font-weight:800; letter-spacing:.6px; line-height:1.2; }
    .lh-bulb { display:inline-flex; width:14px; height:14px; flex:none; color:#fbbf24; }
    .lh-bulb svg { display:block; width:14px; height:14px; }
    .lights-count { margin-left:auto; padding:3px 7px; color:#8aa7a8; background:rgba(127,127,127,.12); border-radius:999px; font-size:8px; font-weight:800; letter-spacing:.4px; line-height:1.15; }
    .lights-count.on { color:#fbbf24; background:rgba(251,191,36,.12); }
    .lights-sub { padding:2px 2px 0; color:#7fb0ab; font-family:${MMONO}; font-size:8px; font-weight:700; letter-spacing:.55px; line-height:1.2; }
    .lights-row { display:flex; flex-wrap:wrap; gap:6px; }
    .light-pill { display:inline-flex; align-items:center; gap:5px; min-height:36px; padding:0 9px 0 7px; color:#b9d9d4; background:rgba(3,16,21,.62); border:1px solid rgba(62,233,208,.15); border-radius:11px; font-size:12px; font-weight:650; line-height:1; white-space:nowrap; cursor:pointer; touch-action:manipulation; transition:background .15s ease, border-color .15s ease, transform .1s ease; }
    .light-pill:active { transform:scale(.97); }
    .light-pill .lp-ico { display:inline-flex; width:16px; height:16px; flex:none; color:#6f9195; }
    .light-pill .lp-ico svg { display:block; width:16px; height:16px; }
    .light-pill.fan-pill .lp-ico { width:17px; height:17px; }
    .light-pill.fan-pill .lp-ico svg { width:17px; height:17px; }
    .light-pill.fan-pill .fan-blades { transform-box:view-box; transform-origin:16px 16px; }
    .light-pill.fan-pill.on .fan-blades { animation:owm-fan-spin 2.6s linear infinite; }
    .light-pill .lp-state { margin-left:1px; color:#6f9195; font-family:${MMONO}; font-size:7.5px; font-weight:800; letter-spacing:.35px; }
    .light-pill.on { color:#fff3d6; background:rgba(251,191,36,.10); border-color:rgba(251,191,36,.40); }
    .light-pill.on .lp-ico { color:#fbbf24; filter:drop-shadow(0 0 5px rgba(251,191,36,.8)); }
    .light-pill.on .lp-state { color:#fbbf24; }
    .light-pill.unavailable { opacity:.55; }

    /* selected marker sheet */
    .selection { display:flex; flex-direction:column; gap:8px; padding:10px 10px 11px; background:rgba(4,19,25,.88); border:1px solid rgba(62,233,208,.22); border-left:3px solid var(--c,#3ee9d0); border-radius:14px; animation:owm-pop .16s ease-out; }
    .sel-top { display:flex; align-items:flex-start; gap:9px; }
    .sel-icon { display:grid; place-items:center; width:31px; height:31px; flex:none; color:var(--c,#3ee9d0); background:rgba(3,16,21,.9); border:1.6px solid var(--c,#3ee9d0); border-radius:50%; font-family:${MMONO}; font-size:9px; font-weight:800; line-height:1; }
    .sel-copy { flex:1 1 auto; min-width:0; }
    .sel-name { margin:0; color:#f1fffc; font-size:14.5px; font-weight:750; line-height:1.25; letter-spacing:-.01em; }
    .sel-sub { margin:3px 0 0; color:#7fb0ab; font-family:${MMONO}; font-size:8.8px; font-weight:650; letter-spacing:.35px; line-height:1.4; }
    .sel-close { display:grid; place-items:center; width:36px; height:36px; flex:none; margin:-5px -5px 0 0; padding:0; color:#8cc5bf; background:transparent; border:0; border-radius:50%; font-size:24px; line-height:1; cursor:pointer; }
    .sel-state { color:var(--c,#3ee9d0); font-family:${MMONO}; font-size:11px; font-weight:800; letter-spacing:.45px; line-height:1.4; }
    .sel-actions { display:flex; gap:7px; }
    .sel-btn { flex:1 1 0; min-width:0; min-height:42px; padding:0 12px; color:#d7fff9; background:rgba(6,24,30,.82); border:1px solid rgba(62,233,208,.22); border-radius:12px; font-size:13px; font-weight:750; line-height:1.2; cursor:pointer; touch-action:manipulation; }
    .sel-btn:active { transform:scale(.98); }
    .sel-btn.primary { color:#02201d; background:linear-gradient(135deg, #10bfa8, #118b8c); border-color:transparent; }
    .sel-btn.warn { color:#fde68a; background:rgba(250,204,21,.08); border-color:rgba(250,204,21,.32); }

    /* generic rows */
    .rows { display:flex; flex-direction:column; padding:0 4px 6px; }
    .row { display:flex; align-items:center; gap:10px; width:100%; min-height:46px; padding:7px 10px; color:inherit; text-align:left; background:transparent; border:0; border-top:1px solid rgba(62,233,208,.065); border-radius:10px; cursor:pointer; }
    .row:first-child { border-top-color:transparent; }
    .row:active { background:rgba(62,233,208,.08); }
    .sym { display:grid; place-items:center; width:29px; height:29px; flex:none; color:var(--c); background:#04151a; border:1.6px solid var(--c); border-radius:50%; font-family:${MMONO}; font-size:8.5px; font-weight:800; line-height:1; }
    .sym.small { font-size:7.4px; }
    .row-main { display:flex; flex:1 1 auto; flex-direction:column; gap:1px; min-width:0; }
    .row-title { overflow:hidden; color:#e8fffb; font-size:13px; font-weight:650; line-height:1.3; text-overflow:ellipsis; white-space:nowrap; }
    .row-sub { overflow:hidden; color:#679895; font-family:${MMONO}; font-size:8px; letter-spacing:.35px; line-height:1.3; text-overflow:ellipsis; white-space:nowrap; }
    .row-state { display:inline-flex; align-items:center; gap:5px; flex:none; color:var(--c); font-family:${MMONO}; font-size:9.5px; font-weight:800; letter-spacing:.4px; line-height:1; white-space:nowrap; }
    .row-state i { width:6px; height:6px; flex:none; border-radius:50%; background:currentColor; box-shadow:0 0 6px currentColor; }

    /* rooms */
    .room-row { min-height:42px; }
    .rdot { width:6px; height:6px; flex:none; margin-right:1px; border-radius:50%; background:var(--dc); box-shadow:0 0 5px var(--dc); }
    .room-val { flex:none; margin-left:auto; color:var(--c); font-family:${MMONO}; font-size:10px; font-weight:700; letter-spacing:.35px; line-height:1; white-space:nowrap; }

    /* climate */
    .climate { display:flex; flex-direction:column; gap:8px; padding:0 12px 12px; }
    .thermo-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; }
    .thermo { display:flex; flex-direction:column; gap:4px; min-width:0; padding:10px 10px 11px; color:inherit; text-align:left; background:rgba(3,16,21,.60); border:1px solid rgba(62,233,208,.13); border-radius:14px; cursor:pointer; }
    .thermo:active, .outside:active { background:rgba(62,233,208,.08); }
    .t-top { display:flex; align-items:center; justify-content:space-between; gap:6px; min-width:0; }
    .t-label { overflow:hidden; color:#7fb0ab; font-family:${MMONO}; font-size:8.5px; font-weight:700; letter-spacing:.45px; line-height:1.2; text-overflow:ellipsis; white-space:nowrap; }
    .t-state { display:inline-flex; align-items:center; gap:4px; flex:none; color:var(--c); font-family:${MMONO}; font-size:8px; font-weight:800; letter-spacing:.35px; line-height:1; white-space:nowrap; }
    .t-state i { width:5px; height:5px; flex:none; border-radius:50%; background:currentColor; box-shadow:0 0 5px currentColor; }
    .t-val { margin-top:2px; color:#f1fffc; font-size:27px; font-weight:750; line-height:1.05; letter-spacing:-.01em; white-space:nowrap; }
    .t-val small { margin-left:2px; color:#9ed5cf; font-family:${MMONO}; font-size:11px; font-weight:700; letter-spacing:0; }
    .t-tgt { color:#7fb0ab; font-family:${MMONO}; font-size:8.5px; letter-spacing:.35px; line-height:1.2; white-space:nowrap; }
    .t-bar { position:relative; height:4px; margin-top:4px; background:rgba(127,127,127,.18); border-radius:2px; }
    .t-bar i { position:absolute; top:0; left:0; height:4px; border-radius:2px; opacity:.72; }
    .t-bar b { position:absolute; top:50%; width:7px; height:7px; background:#fff7d6; border-radius:50%; box-shadow:0 0 6px rgba(255,247,214,.7); transform:translate(-50%, -50%); }
    .outside { display:flex; align-items:center; gap:10px; width:100%; padding:10px 11px; color:inherit; text-align:left; background:rgba(3,16,21,.60); border:1px solid rgba(62,233,208,.13); border-radius:14px; cursor:pointer; }
    .out-copy { display:flex; flex-direction:column; gap:2px; min-width:0; }
    .out-label { color:#7fb0ab; font-family:${MMONO}; font-size:8.5px; font-weight:700; letter-spacing:.45px; line-height:1.2; }
    .out-val { color:#f1fffc; font-size:25px; font-weight:750; line-height:1.05; white-space:nowrap; }
    .out-val small { margin-left:2px; color:#9ed5cf; font-family:${MMONO}; font-size:10px; font-weight:700; letter-spacing:0; }
    .out-right { margin-left:auto; font-family:${MMONO}; text-align:right; white-space:nowrap; }
    .out-desc { color:#bfeee8; font-size:9px; font-weight:750; letter-spacing:.45px; line-height:1.25; }
    .out-hum { margin-top:4px; color:#679895; font-size:8px; letter-spacing:.3px; line-height:1.2; }

    /* cameras */
    .cam-icon { display:grid; place-items:center; width:30px; height:26px; flex:none; }
    .cam-icon svg { display:block; width:28px; height:23px; }
    .cam-state { display:inline-flex; align-items:center; gap:5px; flex:none; color:var(--c); font-family:${MMONO}; font-size:9.5px; font-weight:800; letter-spacing:.4px; line-height:1; white-space:nowrap; }
    .cam-state i { width:6px; height:6px; flex:none; border-radius:50%; background:currentColor; box-shadow:0 0 6px currentColor; }

    /* vitals */
    .vitals-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; padding:0 12px 12px; }
    .vital { display:flex; flex-direction:column; gap:4px; min-width:0; padding:10px 10px 9px; color:inherit; text-align:left; background:rgba(3,16,21,.58); border:1px solid rgba(62,233,208,.12); border-radius:14px; cursor:pointer; }
    .vital:active { background:rgba(62,233,208,.08); }
    .v-top { display:flex; align-items:center; gap:5px; min-width:0; }
    .v-dot { width:6px; height:6px; flex:none; border-radius:50%; background:var(--c); box-shadow:0 0 6px var(--c); }
    .v-name { flex:none; color:var(--c); font-family:${MMONO}; font-size:9px; font-weight:800; letter-spacing:.55px; line-height:1.2; white-space:nowrap; }
    .v-sub { flex:1 1 auto; min-width:0; overflow:hidden; color:#679895; font-family:${MMONO}; font-size:7.5px; letter-spacing:.25px; line-height:1.2; text-align:right; text-overflow:ellipsis; white-space:nowrap; }
    .v-val { display:block; color:#f1fffc; font-size:22px; font-weight:750; line-height:1.15; letter-spacing:-.01em; white-space:nowrap; }
    .v-val small { margin-left:2px; color:var(--c); font-family:${MMONO}; font-size:9.5px; font-weight:700; letter-spacing:0; }
    .v-detail { display:block; overflow:hidden; color:#7fb0ab; font-family:${MMONO}; font-size:8px; letter-spacing:.1px; line-height:1.35; text-overflow:ellipsis; white-space:nowrap; }
    .v-bar { display:block; height:3px; margin-top:2px; overflow:hidden; background:rgba(127,127,127,.16); border-radius:2px; }
    .v-bar i { display:block; height:100%; background:var(--c); border-radius:2px; opacity:.8; }

    @keyframes owm-pop { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:none; } }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation:none !important; transition:none !important; }
    }
    @media (min-width: 560px) {
      h1 { font-size:34px; }
      .map-foot { padding:13px 14px 15px; }
    }
  `;

  class SarrMobileCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._hass = null;
      this._config = { title: 'S.A.R.R', subtitle: 'SARR-DEMO', floor: '1F' };
      this._rendered = false;
      this._floor = '1F';
      this._yaw = -0.42;
      this._tilt = 0.86;
      this._zoom = 1;
      this._panX = 0;
      this._panY = 0;
      this._selected = null;
      this._markers = [];
      this._sigs = {};
      this._chipsSig = '';
      this._bpSig = null;
      this._selSig = '';
      this._statusSig = '';
      this._viewW = 0;
      this._viewH = 0;
      this._dpr = 1;
      this._raf = 0;
      this._clockTimer = null;
      this._ro = null;
      this._pointers = new Map();
      this._gesture = null;
      this._tick = 0;
      this._fanTapAt = 0;
      this._lightTapAt = new Map();
      this._lightsSig = '';
      this._onWinResize = () => this._resizeCanvas();
    }

    /* ---------- Lovelace lifecycle ---------- */

    setConfig(config) {
      const cfg = config || {};
      this._config = {
        title: String(cfg.title || 'S.A.R.R'),
        subtitle: String(cfg.subtitle || 'SARR-DEMO'),
        floor: FLOORS[cfg.floor] ? cfg.floor : '1F',
      };
      if (!this._rendered) this._floor = this._config.floor;
      this._applyConfig();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._rendered) this._renderShell();
      this._updateFromHass();
    }

    get hass() { return this._hass; }
    getCardSize() { return 26; }
    getGridOptions() { return { columns: 'full', rows: 'auto', min_rows: 12 }; }

    connectedCallback() {
      if (!this._rendered) return;
      if (!this._ro) {
        this._ro = new ResizeObserver(() => this._resizeCanvas());
        const wrap = this.shadowRoot.querySelector('.map-wrap');
        if (wrap) this._ro.observe(wrap);
      }
      window.addEventListener('resize', this._onWinResize);
      if (!this._clockTimer) this._clockTimer = setInterval(() => this._updateClock(), 1000);
      this._resizeCanvas();
      this._sigs = {};
      this._updateFromHass();
    }

    disconnectedCallback() {
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
      window.removeEventListener('resize', this._onWinResize);
      if (this._clockTimer) { clearInterval(this._clockTimer); this._clockTimer = null; }
      if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
    }

    _applyConfig() {
      if (!this._rendered || !this._brandEl) return;
      this._brandEl.textContent = this._config.subtitle;
      if (FLOORS[this._config.floor] && this._config.floor !== this._floor && this._floor === '1F') this._floor = this._config.floor;
    }

    /* ---------- Shell ---------- */

    _renderShell() {
      this._rendered = true;
      this.shadowRoot.innerHTML = `
        <style>${STYLES}</style>
        <div class="owm">
          <header class="hero">
            <div class="hero-top">
              <div>
                <p class="eyebrow"><span class="dot"></span><span id="brandText">SARR-DEMO</span></p>
                <h1>S.A.R.R</h1>
              </div>
              <div class="status-pill" id="homeStatus"><i></i><span>…</span></div>
            </div>
            <div class="hero-meta"><span id="clockText">—</span><span class="sep">•</span><span>LIVE · LOCAL</span></div>
          </header>

          <section class="panel map-panel" aria-label="Live floor plan">
            <div class="panel-head">
              <div class="ptitle"><span class="pdot" style="color:#3ee9d0"></span><span>LIVE FLOOR PLAN</span></div>
              <div class="pill" id="floorStatus"><i></i><span>SYSTEM NORMAL</span></div>
            </div>
            <div class="tabs" id="floorTabs" role="tablist" aria-label="Floor"></div>
            <div class="map-wrap">
              <canvas id="mapCanvas" tabindex="0" role="img" aria-label="Interactive floor plan"></canvas>
              <div class="map-badge"><i></i>LIVE · LOCAL</div>
              <div class="map-hint">DRAG · PINCH · TAP</div>
              <div class="map-controls">
                <button class="ctl" type="button" data-act="zoom-in" aria-label="Zoom in">+</button>
                <button class="ctl" type="button" data-act="zoom-out" aria-label="Zoom out">−</button>
                <button class="ctl" type="button" data-act="reset" aria-label="Reset map view" title="Reset view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button>
                <button class="ctl small" type="button" data-act="tilt" id="tiltBtn" aria-label="Switch to top-down view">TOP</button>
              </div>
            </div>
            <div class="map-foot">
              <div class="selection" id="selection" hidden></div>
              <div class="chips" id="floorChips"></div>
              <div class="bypass-box empty" id="bypassBox"></div>
              <div class="lights-box" id="lightsBox" aria-label="Light controls"></div>
              <div class="legend">
                <span><b style="background:#ef4444"></b>LEFT OPEN / ALARM</span>
                <span><b style="background:#facc15"></b>OPEN / BYPASS</span>
                <span><b style="background:#22c55e"></b>CLOSED / OK</span>
                <span><b style="background:#ff9f43"></b>SMOKE / CO</span>
                <span><b style="background:#39d5ff"></b>MOTION</span>
              </div>
            </div>
          </section>

          <section class="panel" aria-label="Safety detectors">
            <div class="panel-head"><div class="ptitle"><span class="pdot" style="color:#ff9f43"></span><span>SAFETY DETECTORS</span></div><div class="pmeta" id="safetyMeta">—</div></div>
            <div class="rows" id="safetyRows"></div>
          </section>

          <section class="panel" aria-label="Room occupancy">
            <div class="panel-head"><div class="ptitle"><span class="pdot" style="color:#3ee9d0"></span><span>ROOMS</span></div><div class="pmeta" id="roomsMeta">—</div></div>
            <div class="rows" id="roomsRows"></div>
          </section>

          <section class="panel" aria-label="Climate">
            <div class="panel-head"><div class="ptitle"><span class="pdot" style="color:#fbbf24"></span><span>CLIMATE</span></div><div class="pmeta">ECOBEE + MET.NO</div></div>
            <div class="climate" id="climateBody"></div>
          </section>

          <section class="panel" aria-label="Cameras">
            <div class="panel-head"><div class="ptitle"><span class="pdot" style="color:#38bdf8"></span><span>CAMERAS</span></div><div class="pmeta" id="cameraMeta">—</div></div>
            <div class="rows" id="cameraRows"></div>
          </section>

          <section class="panel" aria-label="System vitals">
            <div class="panel-head"><div class="ptitle"><span class="pdot" style="color:#a78bfa"></span><span>SYSTEM VITALS</span></div><div class="pmeta" id="vitalsMeta">—</div></div>
            <div class="vitals-grid" id="vitalsGrid"></div>
          </section>
        </div>`;

      const $ = (id) => this.shadowRoot.getElementById(id);
      this._brandEl = $('brandText');
      this._homeStatusEl = $('homeStatus');
      this._clockEl = $('clockText');
      this._floorTabsEl = $('floorTabs');
      this._floorStatusEl = $('floorStatus');
      this._canvas = $('mapCanvas');
      this._ctx = this._canvas.getContext('2d');
      this._tiltBtn = $('tiltBtn');
      this._chipsEl = $('floorChips');
      this._selectionEl = $('selection');
      this._bypassEl = $('bypassBox');
      this._lightsBoxEl = $('lightsBox');
      this._safetyMetaEl = $('safetyMeta');
      this._safetyRowsEl = $('safetyRows');
      this._roomsMetaEl = $('roomsMeta');
      this._roomsRowsEl = $('roomsRows');
      this._climateEl = $('climateBody');
      this._cameraMetaEl = $('cameraMeta');
      this._cameraRowsEl = $('cameraRows');
      this._vitalsMetaEl = $('vitalsMeta');
      this._vitalsGridEl = $('vitalsGrid');

      this._floorTabsEl.innerHTML = Object.entries(FLOORS).map(([id, f]) =>
        `<button class="tab${id === this._floor ? ' active' : ''}" type="button" role="tab" aria-selected="${id === this._floor}" data-floor="${id}">${f.short}</button>`
      ).join('');

      this._applyConfig();
      this._bindUi();
      this._attachPointerEvents();

      if (this.isConnected) {
        this._resizeCanvas();
        this._updateClock();
      }
      if (this._hass) this._updateFromHass();
    }

    _escape(s) {
      return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    _moreInfo(entity) {
      if (!entity) return;
      this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: entity }, bubbles: true, composed: true }));
    }

    /* ---------- State helpers ---------- */

    _detStatus(item) {
      const states = this._hass?.states || {};
      let missing = false, on = false;
      for (const id of item.ids) {
        const s = states[id];
        if (!s || (s.state !== 'on' && s.state !== 'off')) { missing = true; continue; }
        if (s.state === 'on') on = true;
      }
      if (on) return 'alarm';
      if (missing) return 'unknown';
      return 'ok';
    }

    _allDetectorAlarms() {
      const states = this._hass?.states || {};
      let alarms = 0;
      for (const item of SAFETY_ITEMS) if (this._detStatus(item) === 'alarm') alarms++;
      for (const [fid, fl] of Object.entries(FLOORS)) {
        if (fid === '1F') continue;
        for (const d of fl.detectors || []) {
          if (d.type === 'motion') continue;
          const ids = d.entities || [d.entity];
          if (ids.some((id) => states[id]?.state === 'on')) alarms++;
        }
      }
      return alarms;
    }

    _lockStatus() {
      const states = this._hass?.states || {};
      let total = 0, locked = 0, unlocked = 0;
      for (const fl of Object.values(FLOORS)) {
        for (const l of fl.locks || []) {
          total++;
          const st = states[l.entity]?.state;
          if (st === 'locked') locked++;
          else if (st === 'unlocked') unlocked++;
        }
      }
      if (unlocked) return 'unlocked';
      if (total && locked === total) return 'locked';
      return 'unknown';
    }

    _toggleBypass(helper) {
      if (!helper || !this._hass?.states?.[helper]) return;
      this._hass.callService('input_boolean', 'toggle', { entity_id: helper });
    }

    _clearBypasses() {
      const states = this._hass?.states || {};
      const active = [...new Set(Object.values(BYPASS_BY_CONTACT).map((b) => b.helper).filter((h) => states[h]?.state === 'on'))];
      if (!active.length) return;
      this._hass.callService('input_boolean', 'turn_off', { entity_id: active });
    }

    _stateForFloor() {
      const floor = FLOORS[this._floor];
      const hass = this._hass;
      const result = { contacts: [], detectors: [], locks: [], alerts: 0, warns: 0, openContacts: 0, openDetectors: 0 };
      if (!hass) return result;
      const now = Date.now();
      for (const m of floor.contacts || []) {
        const st = hass.states[m.entity];
        const bm = BYPASS_BY_CONTACT[m.entity];
        const bypassEntity = bm?.helper || null;
        const bypassed = !!(bypassEntity && hass.states[bypassEntity]?.state === 'on');
        let color = '#8aa7ad', status = 'unknown', open = false, leftOpen = false;
        if (st) {
          if (st.state === 'on') {
            open = true;
            if (bypassed) { color = COLORS.yellow; status = 'bypassed'; }
            else {
              const mins = (now - new Date(st.last_changed).getTime()) / 60000;
              leftOpen = mins >= 2;
              color = leftOpen ? COLORS.red : COLORS.yellow;
              status = leftOpen ? 'left-open' : 'open';
            }
            result.warns++;
          } else if (st.state === 'off') {
            color = COLORS.green; status = bypassed ? 'closed-bypassed' : 'closed';
          }
        }
        if (open) result.openContacts++;
        result.contacts.push({ ...m, type: 'contact', state: st, color, status, open, leftOpen, bypassed, bypassEntity,
          bypassLabel: bm?.label || m.name, bypassFloor: bm?.floor || this._floor });
      }
      for (const m of floor.detectors || []) {
        const ids = m.entities || [m.entity];
        const st = hass.states[m.entity];
        let alarm = false, unavailable = false;
        for (const id of ids) {
          const s = hass.states[id];
          if (s?.state === 'on') alarm = true;
          if (s?.state === 'unavailable' || s?.state === 'unknown') unavailable = true;
        }
        const active = m.type === 'motion' && st?.state === 'on';
        const base = COLORS[m.type] || COLORS.smoke;
        const color = alarm ? COLORS.red : unavailable ? '#7b8c90' : base;
        if (alarm) { result.alerts++; result.openDetectors++; }
        if (active) result.warns++;
        result.detectors.push({ ...m, type: 'detector', kind: m.type, state: st, color, alarm, active, unavailable });
      }
      for (const m of floor.locks || []) {
        const st = hass.states[m.entity];
        let color = '#8aa7ad';
        if (st) {
          if (st.state === 'locked') color = COLORS.green;
          else { color = st.state === 'unlocked' ? COLORS.yellow : COLORS.red; result.warns++; }
        }
        result.locks.push({ ...m, type: 'lock', state: st, color });
      }
      return result;
    }

    /* ---------- Change detection ---------- */

    _updateFromHass() {
      if (!this._rendered || !this._hass) return;
      const st = this._hass.states || {};
      const shortS = (id) => { const x = st[id]; return x ? `${x.state}|${x.last_changed || ''}` : 'x'; };
      const fullS = (id) => { const x = st[id]; return x ? `${x.state}|${x.last_updated || ''}|${JSON.stringify(x.attributes || {})}` : 'x'; };

      const sigs = {};
      sigs.safety = SAFETY_ITEMS.map((it) => it.ids.map(shortS).join(',')).join(';');
      sigs.rooms = ROOM_ITEMS.map(([, id]) => shortS(id)).join(';');
      sigs.climate = ['climate.main_floor', 'climate.upstairs_hallway', 'weather.home'].map(fullS).join(';');
      sigs.cameras = CAMERA_ITEMS.map(([, id]) => shortS(id)).join(';');
      sigs.vitals = VITAL_ITEMS.map((it) => fullS(it.entity)).join(';');
      sigs.lights = ALL_LIGHT_GROUPS.flatMap((g) => g.lights).map(shortS).join(';') + '|fan:' + shortS(FAN_ENTITY);

      const mapBits = [];
      for (const [fid, fl] of Object.entries(FLOORS)) {
        for (const c of fl.contacts || []) {
          mapBits.push(`${fid}:${c.entity}:${shortS(c.entity)}`);
          const bm = BYPASS_BY_CONTACT[c.entity];
          if (bm) mapBits.push(`b:${shortS(bm.helper)}`);
        }
        for (const l of fl.locks || []) mapBits.push(`l:${shortS(l.entity)}`);
        for (const d of fl.detectors || []) for (const id of (d.entities || [d.entity])) mapBits.push(`d:${shortS(id)}`);
      }
      mapBits.push(`floor:${this._floor}`);
      mapBits.push(`vp:${fullS('sensor.sarr_vitals_sr_cpu')},${fullS('sensor.sarr_vitals_sr_gpu')},${fullS('sensor.sarr_vitals_sr_npu')}`);
      sigs.map = mapBits.join('|');

      if (sigs.safety !== this._sigs.safety) { this._sigs.safety = sigs.safety; this._renderSafety(); }
      if (sigs.rooms !== this._sigs.rooms) { this._sigs.rooms = sigs.rooms; this._renderRooms(); }
      if (sigs.climate !== this._sigs.climate) { this._sigs.climate = sigs.climate; this._renderClimate(); }
      if (sigs.cameras !== this._sigs.cameras) { this._sigs.cameras = sigs.cameras; this._renderCameras(); }
      if (sigs.vitals !== this._sigs.vitals) { this._sigs.vitals = sigs.vitals; this._renderVitals(); }
      if (sigs.lights !== this._sigs.lights) { this._sigs.lights = sigs.lights; this._updateLightsUI(); this._scheduleDraw(); }
      if (sigs.map !== this._sigs.map) {
        this._sigs.map = sigs.map;
        this._updateHero();
        this._updateMapChrome();
        this._scheduleDraw();
      }
    }

    /* ---------- Hero + map chrome ---------- */

    _fmtClock(d) {
      const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      let hr = d.getHours() % 12; if (hr === 0) hr = 12;
      const ampm = d.getHours() >= 12 ? 'PM' : 'AM';
      const p2 = (n) => String(n).padStart(2, '0');
      return { date: `${days[d.getDay()]} ${months[d.getMonth()]} ${d.getDate()}`, time: `${hr}:${p2(d.getMinutes())}:${p2(d.getSeconds())} ${ampm}` };
    }

    _updateClock() {
      if (!this._clockEl) return;
      const c = this._fmtClock(new Date());
      this._clockEl.textContent = `${c.date} · ${c.time}`;
      // Time-based states (open -> "left open" after 2 minutes, open duration in
      // the marker sheet) do not emit a state change, so re-check every 15 s.
      this._tick = (this._tick || 0) + 1;
      if (this._tick % 15 === 0 && this._rendered && this._hass) this._refreshTimeSensitive();
    }

    _refreshTimeSensitive() {
      if (!this._rendered || !this._hass) return;
      this._updateHero(false);
      this._updateMapChrome();
      this._scheduleDraw();
    }

    _updateHero(updateClock = true) {
      if (!this._homeStatusEl || !this._hass) return;
      const states = this._hass.states || {};
      const alarms = this._allDetectorAlarms();
      let anyOpen = false;
      for (const fl of Object.values(FLOORS)) {
        for (const c of fl.contacts || []) if (states[c.entity]?.state === 'on') anyOpen = true;
        for (const l of fl.locks || []) { const s = states[l.entity]; if (s && s.state !== 'locked') anyOpen = true; }
      }
      const lockUnlocked = this._lockStatus() === 'unlocked';
      const cpu = Number(states['sensor.sarr_vitals_sr_cpu']?.attributes?.pct) || 0;
      const gpu = Number(states['sensor.sarr_vitals_sr_gpu']?.attributes?.pct) || 0;
      const npuA = states['sensor.sarr_vitals_sr_npu']?.attributes || {};
      const peak = Math.max(cpu, gpu, npuA.active ? (Number(npuA.pct) || 0) : 0);
      let text = 'ALL SYSTEMS NOMINAL', color = HUDC.green;
      if (alarms > 0) { text = 'HOME ALARM'; color = HUDC.red; }
      else if (anyOpen || lockUnlocked) { text = 'HOME ATTENTION'; color = HUDC.yellow; }
      else if (peak >= 55 || npuA.active) { text = 'ACTIVE COMPUTE'; color = HUDC.teal; }
      const sig = `${text}|${color}`;
      if (sig !== this._statusSig) {
        this._statusSig = sig;
        this._homeStatusEl.innerHTML = `<i></i><span>${text}</span>`;
        this._homeStatusEl.style.setProperty('--c', color);
        this._homeStatusEl.style.setProperty('--bg', rgbaHex(color, 0.10));
        this._homeStatusEl.style.setProperty('--bd', rgbaHex(color, 0.35));
      }
      if (updateClock) this._updateClock();
    }

    _toggleFan() {
      const s = this._hass?.states?.[FAN_ENTITY];
      if (!s || s.state === 'unavailable' || s.state === 'unknown') return;
      const now = Date.now();
      if (now - this._fanTapAt < 450) return; // debounce accidental double-taps
      this._fanTapAt = now;
      this._hass.callService('switch', 'toggle', { entity_id: FAN_ENTITY });
    }

    _lightOn(group) {
      const states = this._hass?.states || {};
      return group.lights.some((id) => states[id]?.state === 'on');
    }

    _lightAvail(group) {
      const states = this._hass?.states || {};
      return group.lights.some((id) => {
        const s = states[id];
        return s && s.state !== 'unavailable' && s.state !== 'unknown';
      });
    }

    _toggleLightGroup(group) {
      if (!group || !this._hass) return;
      const now = Date.now();
      if (now - (this._lightTapAt.get(group.id) || 0) < 500) return; // debounce quick double-taps
      if (!this._lightAvail(group)) return;
      this._lightTapAt.set(group.id, now);
      const service = this._lightOn(group) ? 'turn_off' : 'turn_on';
      this._hass.callService('light', service, { entity_id: group.lights });
    }

    _updateLightsUI() {
      if (!this._lightsBoxEl || !this._hass) return;
      const fs = this._hass.states?.[FAN_ENTITY];
      const fanOn = fs?.state === 'on';
      const fanAvail = !!fs && fs.state !== 'unavailable' && fs.state !== 'unknown';
      const sig = ALL_LIGHT_GROUPS.map((g) => `${g.id}:${this._lightOn(g) ? 1 : 0}:${this._lightAvail(g) ? 1 : 0}`).join('|') + `|fan:${fanOn ? 1 : 0}:${fanAvail ? 1 : 0}`;
      if (sig === this._lightsSig) return;
      this._lightsSig = sig;
      const pill = (g) => {
        const on = this._lightOn(g), avail = this._lightAvail(g);
        const st = !avail ? '—' : on ? 'ON' : 'OFF';
        return `<button class="light-pill${on ? ' on' : ''}${!avail ? ' unavailable' : ''}" type="button" data-act="toggle-light" data-group="${g.id}" aria-pressed="${on}" aria-label="${this._escape(g.name)}, ${avail ? (on ? 'on' : 'off') : 'unavailable'}. Tap to turn ${on ? 'off' : 'on'}."><span class="lp-ico">${BULB_SVG}</span><span class="lp-name">${this._escape(g.short)}</span><span class="lp-state">${st}</span></button>`;
      };
      const fanPill = `<button class="light-pill fan-pill${fanOn ? ' on' : ''}${!fanAvail ? ' unavailable' : ''}" type="button" data-act="toggle-fan" aria-pressed="${fanOn}" aria-label="Living room fan, ${fanAvail ? (fanOn ? 'on' : 'off') : 'unavailable'}. Tap to turn ${fanOn ? 'off' : 'on'}."><span class="lp-ico"><span class="fan-ico-wrap">${FAN_SVG}</span></span><span class="lp-name">Fan</span><span class="lp-state">${!fanAvail ? '—' : fanOn ? 'ON' : 'OFF'}</span></button>`;
      const onCount = ALL_LIGHT_GROUPS.filter((g) => this._lightOn(g)).length;
      const indoorHtml = LIGHT_GROUPS.map((g) => {
        const p = pill(g);
        // Keep the Living Room fan pill beside the Living Room light pill, inside the LIGHTS box.
        return g.id === 'living' ? p + fanPill : p;
      }).join('');
      this._lightsBoxEl.innerHTML = `
        <div class="lights-head"><span class="lh-bulb">${BULB_SVG}</span><span>LIGHTS</span><span class="lights-count${onCount ? ' on' : ''}">${onCount ? `${onCount} ON` : 'ALL OFF'}</span></div>
        <div class="lights-row">${indoorHtml}</div>
        <div class="lights-sub">OUTDOOR</div>
        <div class="lights-row">${OUTDOOR_LIGHT_GROUPS.map(pill).join('')}</div>`;
    }

    _updateMapChrome() {
      if (!this._hass || !this._floorStatusEl) return;
      const info = this._stateForFloor();
      const floor = FLOORS[this._floor];

      const allOpen = info.contacts.filter((c) => c.open);
      let fText = 'SYSTEM NORMAL', fColor = HUDC.green;
      if (info.alerts > 0) { fText = 'ALARM'; fColor = HUDC.red; }
      else if (allOpen.some((c) => c.leftOpen)) { fText = 'ALERT'; fColor = HUDC.red; }
      else if (info.warns > 0) { fText = 'ATTENTION'; fColor = HUDC.yellow; }
      this._floorStatusEl.innerHTML = `<i></i><span>${fText}</span>`;
      this._floorStatusEl.style.setProperty('--c', fColor);
      this._floorStatusEl.style.setProperty('--bg', rgbaHex(fColor, 0.09));
      this._floorStatusEl.style.setProperty('--bd', rgbaHex(fColor, 0.35));

      this._floorTabsEl.querySelectorAll('.tab').forEach((b) => {
        const active = b.dataset.floor === this._floor;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      this._tiltBtn.textContent = this._tilt > 0.2 ? 'TOP' : '3D';
      this._tiltBtn.setAttribute('aria-label', this._tilt > 0.2 ? 'Switch to top-down view' : 'Switch to 3D view');
      this._canvas.setAttribute('aria-label', `Interactive ${floor.name} floor plan. Drag to pan, pinch to zoom, tap markers for details.`);

      // chips
      const chips = [];
      const doors = (floor.contacts || []).filter((c) => c.kind === 'door' && c.summary !== false);
      const windows = (floor.contacts || []).filter((c) => c.kind === 'window');
      if (doors.length) {
        const doorIds = new Set(doors.map((d) => d.entity));
        const openDoors = info.contacts.filter((x) => doorIds.has(x.entity) && x.open);
        const left = info.contacts.some((x) => doorIds.has(x.entity) && x.leftOpen);
        let dtxt = `DOORS ${doors.length - openDoors.length}/${doors.length} CLOSED`;
        if (openDoors.length) dtxt += ` · ${openDoors.map((x) => x.bypassLabel || x.name).join(', ').toUpperCase()} OPEN`;
        chips.push({ c: left ? HUDC.red : openDoors.length ? HUDC.yellow : HUDC.green, text: dtxt });
      }
      if (windows.length) {
        const left = info.contacts.some((x) => x.kind === 'window' && x.leftOpen);
        const openCnt = info.contacts.filter((x) => x.kind === 'window' && x.open).length;
        chips.push({ c: left ? HUDC.red : openCnt ? HUDC.yellow : HUDC.green, text: `WINDOWS ${windows.length - openCnt}/${windows.length} CLOSED` });
      }
      if (info.detectors.length) {
        chips.push({ c: info.alerts ? HUDC.red : HUDC.green, text: info.alerts ? `${info.alerts} DETECTOR ALARM` : `DETECTORS OK (${info.detectors.length})` });
      }
      for (const l of info.locks) {
        const ls = l.state?.state;
        const label = (l.chip || l.name || 'Door').toUpperCase();
        if (ls === 'locked') chips.push({ c: HUDC.green, text: `${label} LOCKED` });
        else if (ls === 'unlocked') chips.push({ c: HUDC.yellow, text: `${label} UNLOCKED` });
        else chips.push({ c: HUDC.grey, text: `${label} LOCK —` });
      }
      if (!chips.length) chips.push({ c: HUDC.grey, text: 'NO SENSORS MAPPED ON THIS FLOOR' });
      const chipsSig = `${this._floor}~` + chips.map((c) => `${c.c}|${c.text}`).join('~');
      if (chipsSig !== this._chipsSig) {
        this._chipsSig = chipsSig;
        this._chipsEl.innerHTML = chips.map((ch) => `<div class="chip" style="--c:${ch.c}"><i></i>${this._escape(ch.text)}</div>`).join('');
      }
      this._updateBypassBox();
      this._updateSelection();
    }

    _updateBypassBox() {
      if (!this._bypassEl || !this._hass) return;
      const states = this._hass.states || {};
      const active = [];
      for (const [contact, meta] of Object.entries(BYPASS_BY_CONTACT)) {
        if (states[meta.helper]?.state !== 'on') continue;
        const cs = states[contact];
        active.push({ ...meta, helper: meta.helper, open: cs?.state === 'on', closed: cs?.state === 'off' });
      }
      const sig = active.map((a) => `${a.helper}:${a.open ? 1 : a.closed ? 0 : 2}`).join('|');
      if (sig === this._bpSig) return;
      this._bpSig = sig;
      if (!active.length) {
        this._bypassEl.className = 'bypass-box empty';
        this._bypassEl.innerHTML = '<i></i><span>NO ACTIVE BYPASSES</span>';
        return;
      }
      this._bypassEl.className = 'bypass-box';
      this._bypassEl.innerHTML = `
        <div class="bp-head">
          <span class="bp-title"><i></i>ACTIVE BYPASS · ${active.length}</span>
          <button class="bp-clear" type="button" data-act="clear-bypasses" aria-label="Clear all bypasses">CLEAR ALL</button>
        </div>
        <div class="bp-list">${active.map((a) => {
          const st = a.open ? 'OPEN' : a.closed ? 'CLOSED' : '—';
          return `<button class="bp-row" type="button" data-act="toggle-bypass" data-helper="${this._escape(a.helper)}" aria-label="Clear bypass for ${this._escape(a.label)}">
            <span class="bp-fl">${a.floor}</span><span class="bp-nm">${this._escape(a.label)}</span>
            <span class="bp-st${a.open ? '' : ' closed'}">${st}</span><span class="bp-x">×</span>
          </button>`;
        }).join('')}</div>`;
    }

    /* ---------- Marker selection sheet ---------- */

    _formatOpenFor(mins) {
      if (!Number.isFinite(mins) || mins < 1) return 'Just now';
      if (mins >= 1440) return `${Math.floor(mins / 1440)}d ${Math.floor((mins % 1440) / 60)}h`;
      if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m`;
      return `${Math.floor(mins)} min`;
    }

    _detectorName(m) {
      for (const item of SAFETY_ITEMS) if (item.ids.includes(m.entity)) return item.name;
      const st = this._hass?.states?.[m.entity];
      const raw = m.label || st?.attributes?.friendly_name || 'Detector';
      return String(raw).replace(/\s+(smoke|co|heat|motion)\s+status$/i, ' $1');
    }

    _formatState(st) {
      if (!st) return 'Unavailable';
      const dc = st.attributes?.device_class;
      if (st.state === 'on') {
        if (dc === 'door' || dc === 'window') return 'Open';
        if (dc === 'smoke') return 'Smoke alarm';
        if (dc === 'carbon_monoxide') return 'CO alarm';
        if (dc === 'heat') return 'Heat alarm';
        if (dc === 'motion') return 'Motion detected';
        return 'On';
      }
      if (st.state === 'off') {
        if (dc === 'door' || dc === 'window') return 'Closed';
        if (dc === 'smoke' || dc === 'carbon_monoxide' || dc === 'heat') return 'OK';
        if (dc === 'motion') return 'Clear';
        return 'Off';
      }
      return st.state;
    }

    _updateSelection(ensureVisible = false) {
      if (!this._selectionEl || !this._hass) return;
      const sel = this._selected;
      if (!sel || sel.floor !== this._floor) {
        if (!this._selectionEl.hidden) { this._selectionEl.hidden = true; this._selectionEl.innerHTML = ''; }
        this._selSig = '';
        return;
      }
      const info = this._stateForFloor();
      const floor = FLOORS[this._floor];
      let m = null;
      if (sel.type === 'contact') m = info.contacts.find((x) => x.entity === sel.entity);
      else if (sel.type === 'detector') m = info.detectors.find((x) => x.entity === sel.entity || (x.entities || []).includes(sel.entity));
      else if (sel.type === 'lock') m = info.locks.find((x) => x.entity === sel.entity);
      if (!m) {
        this._selected = null;
        this._selectionEl.hidden = true;
        this._selectionEl.innerHTML = '';
        this._selSig = '';
        return;
      }

      let name = '', icon = '', kindLine = '', stateText = '', details = '', actions = '';
      const st = this._hass.states || {};
      if (sel.type === 'contact') {
        name = m.bypassLabel || m.name || st[m.entity]?.attributes?.friendly_name || m.entity;
        icon = m.kind === 'door' ? 'D' : 'W';
        kindLine = m.kind === 'door' ? 'Door contact' : 'Window contact';
        stateText = !m.state ? 'UNAVAILABLE' : m.open ? (m.bypassed ? 'OPEN · BYPASSED' : m.leftOpen ? 'OPEN · LEFT OPEN' : 'OPEN') : 'CLOSED';
        const bits = [];
        if (m.open && m.state?.last_changed) bits.push(`Open ${this._formatOpenFor((Date.now() - new Date(m.state.last_changed).getTime()) / 60000)}`);
        bits.push(m.bypassed ? 'Bypass active' : 'Not bypassed');
        details = bits.join(' · ');
        if (m.bypassEntity) {
          actions += `<button class="sel-btn ${m.bypassed ? 'warn' : 'primary'}" type="button" data-act="toggle-bypass" data-helper="${this._escape(m.bypassEntity)}">${m.bypassed ? 'Un-bypass' : 'Bypass'}</button>`;
        }
        actions += `<button class="sel-btn" type="button" data-act="more-info" data-entity="${this._escape(m.entity)}">Details</button>`;
      } else if (sel.type === 'detector') {
        name = this._detectorName(m);
        icon = m.kind === 'smoke' ? 'S' : m.kind === 'co' ? 'CO' : m.kind === 'heat' ? 'H' : m.kind === 'combo' ? 'SC' : 'M';
        kindLine = m.kind === 'motion' ? 'Motion sensor' : 'Safety detector';
        stateText = m.alarm ? 'ALARM' : m.active ? 'MOTION DETECTED' : m.unavailable ? 'UNAVAILABLE' : 'OK';
        details = `${floor.name} · ${kindLine}`;
        actions = `<button class="sel-btn primary" type="button" data-act="more-info" data-entity="${this._escape(m.entity)}">Details</button>`;
      } else if (sel.type === 'lock') {
        name = m.name || st[m.entity]?.attributes?.friendly_name || m.entity;
        icon = 'L';
        kindLine = 'Smart lock';
        stateText = (m.state?.state || 'unknown').toUpperCase();
        details = `${floor.name} · ${kindLine}`;
        actions = `<button class="sel-btn primary" type="button" data-act="more-info" data-entity="${this._escape(m.entity)}">Details</button>`;
      }
      const sig = [sel.type, sel.entity, name, icon, floor.short, stateText, details, actions, m.color].join('|');
      if (sig === this._selSig && !ensureVisible) return;
      this._selSig = sig;
      this._selectionEl.hidden = false;
      this._selectionEl.style.setProperty('--c', m.color || HUDC.teal);
      this._selectionEl.innerHTML = `
        <div class="sel-top">
          <span class="sel-icon" aria-hidden="true">${this._escape(icon)}</span>
          <div class="sel-copy">
            <p class="sel-name">${this._escape(name)}</p>
            <p class="sel-sub">${floor.short} · ${this._escape(kindLine)}</p>
          </div>
          <button class="sel-close" type="button" data-act="close-selection" aria-label="Close details">×</button>
        </div>
        <div class="sel-state">${this._escape(stateText)}</div>
        <div class="sel-sub">${this._escape(details)}</div>
        <div class="sel-actions">${actions}</div>`;
      if (ensureVisible) {
        requestAnimationFrame(() => {
          if (!this._selectionEl || this._selectionEl.hidden) return;
          const r = this._selectionEl.getBoundingClientRect();
          if (r.bottom > window.innerHeight - 10) {
            try { this._selectionEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) { /* ignore */ }
          }
        });
      }
    }

    _closeSelection() {
      if (!this._selected) return;
      this._selected = null;
      this._updateSelection();
      this._scheduleDraw();
    }

    /* ---------- Lower panels ---------- */

    _renderSafety() {
      if (!this._safetyRowsEl) return;
      let alarms = 0, unknowns = 0;
      this._safetyRowsEl.innerHTML = SAFETY_ITEMS.map((item) => {
        const det = this._detStatus(item);
        if (det === 'alarm') alarms++; else if (det === 'unknown') unknowns++;
        const cc = det === 'alarm' ? HUDC.red : det === 'unknown' ? HUDC.grey : item.color;
        const label = det === 'alarm' ? 'ALARM' : det === 'ok' ? 'OK' : '—';
        const sc = det === 'alarm' ? HUDC.red : det === 'ok' ? HUDC.green : HUDC.grey;
        return `<button class="row" type="button" data-entity="${item.ids[0]}">
          <span class="sym${item.sym.length > 1 ? ' small' : ''}" style="--c:${cc}">${item.sym}</span>
          <span class="row-main"><span class="row-title">${this._escape(item.name)}</span><span class="row-sub">X-SENSE · ${item.serial}</span></span>
          <span class="row-state" style="--c:${sc}"><i></i>${label}</span>
        </button>`;
      }).join('');
      let meta = 'ALL OK', mc = HUDC.green;
      if (alarms) { meta = `${alarms} ALARM${alarms > 1 ? 'S' : ''}`; mc = HUDC.red; }
      else if (unknowns) { meta = `${unknowns} UNKNOWN`; mc = HUDC.yellow; }
      this._safetyMetaEl.textContent = meta;
      this._safetyMetaEl.style.color = mc;
    }

    _renderRooms() {
      if (!this._roomsRowsEl) return;
      const st = this._hass.states || {};
      let occupied = 0, unknown = 0;
      this._roomsRowsEl.innerHTML = ROOM_ITEMS.map(([name, id]) => {
        const s = st[id];
        const val = s ? s.state : '';
        let lbl = '—', vcol = HUDC.grey, dcol = 'rgba(62,233,208,.35)';
        if (val === 'on') { occupied++; lbl = 'Occupied'; vcol = HUDC.teal; dcol = HUDC.teal; }
        else if (val === 'off') { lbl = 'Clear'; vcol = HUDC.dim; dcol = 'rgba(62,233,208,.55)'; }
        else unknown++;
        return `<button class="row room-row" type="button" data-entity="${id}">
          <span class="rdot" style="--dc:${dcol}"></span>
          <span class="row-main"><span class="row-title">${this._escape(name)}</span></span>
          <span class="room-val" style="--c:${vcol}">${lbl}</span>
        </button>`;
      }).join('');
      const offline = unknown === ROOM_ITEMS.length;
      this._roomsMetaEl.textContent = offline ? 'OCCUPANCY OFFLINE' : `${ROOM_ITEMS.length - occupied} / ${ROOM_ITEMS.length} CLEAR`;
      this._roomsMetaEl.style.color = offline ? HUDC.grey : occupied ? HUDC.teal : HUDC.green;
    }

    _renderClimate() {
      if (!this._climateEl) return;
      const st = this._hass.states || {};
      const climates = [
        { label: '1ST FLOOR', id: 'climate.main_floor' },
        { label: 'UPSTAIRS', id: 'climate.upstairs_hallway' },
      ];
      const thermoHtml = climates.map((c) => {
        const s = st[c.id];
        const a = s?.attributes || {};
        const cur = a.current_temperature, tgt = a.temperature;
        const unit = a.temperature_unit || '°F';
        const action = String(a.hvac_action || s?.state || '').toLowerCase();
        let tempTxt = '—', targetTxt = 'TARGET —', stateLbl = 'OFFLINE', sc = HUDC.grey, ratio = 0.5;
        if (s) {
          tempTxt = typeof cur === 'number' ? cur.toFixed(1) : '—';
          targetTxt = typeof tgt === 'number' ? `TARGET ${Math.round(tgt)}${unit}` : 'TARGET —';
          if (action === 'heating') { stateLbl = 'HEATING'; sc = HUDC.orange; }
          else if (action === 'cooling') { stateLbl = 'COOLING'; sc = HUDC.net; }
          else if (action === 'idle') { stateLbl = 'IDLE'; sc = HUDC.green; }
          else if (s.state === 'off') { stateLbl = 'OFF'; sc = HUDC.grey; }
          else { stateLbl = action ? action.toUpperCase() : '—'; sc = HUDC.dim; }
          ratio = 0.66;
          if (typeof cur === 'number' && typeof tgt === 'number') ratio = Math.max(0.15, Math.min(0.9, 0.5 + (cur - tgt) * 0.06 + 0.16));
        }
        return `<button class="thermo" type="button" data-entity="${c.id}">
          <span class="t-top"><span class="t-label">${c.label}</span><span class="t-state" style="--c:${sc}"><i></i>${stateLbl}</span></span>
          <span class="t-val">${tempTxt}<small>${unit}</small></span>
          <span class="t-tgt">${targetTxt}</span>
          <span class="t-bar"><i style="width:${(ratio * 100).toFixed(1)}%;background:${sc}"></i><b style="left:${(ratio * 100).toFixed(1)}%"></b></span>
        </button>`;
      }).join('');

      const ws = st['weather.home'];
      const wa = ws?.attributes || {};
      const wUnit = wa.temperature_unit || '°F';
      const wTemp = typeof wa.temperature === 'number' ? `${Math.round(wa.temperature)}` : '—';
      const wDesc = ws
        ? String(ws.state || '')
          .replace(/[-_]/g, ' ')
          .replace(/partlycloudy/gi, 'partly cloudy')
          .replace(/mostlycloudy/gi, 'mostly cloudy')
          .replace(/clearnight/gi, 'clear night')
          .replace(/\s+/g, ' ')
          .trim()
          .toUpperCase()
        : 'OFFLINE';
      const wHum = typeof wa.humidity === 'number' ? `HUMIDITY ${Math.round(wa.humidity)}%` : 'HUMIDITY —';
      this._climateEl.innerHTML = `<div class="thermo-grid">${thermoHtml}</div>
        <button class="outside" type="button" data-entity="weather.home">
          <span class="out-copy"><span class="out-label">OUTSIDE</span><span class="out-val">${wTemp}<small>${wUnit}</small></span></span>
          <span class="out-right"><span class="out-desc">${this._escape(wDesc)}</span><br><span class="out-hum">${wHum}</span></span>
        </button>`;
    }

    _renderCameras() {
      if (!this._cameraRowsEl) return;
      const st = this._hass.states || {};
      let recs = 0;
      this._cameraRowsEl.innerHTML = CAMERA_ITEMS.map(([name, id, cid]) => {
        const s = st[id];
        let lbl = '—', rc = HUDC.grey;
        if (s) {
          if (s.state === 'recording') { lbl = 'REC'; rc = HUDC.green; recs++; }
          else if (s.state === 'streaming' || s.state === 'idle') { lbl = s.state === 'streaming' ? 'STREAM' : 'IDLE'; rc = HUDC.teal; }
          else { lbl = 'N/A'; rc = HUDC.grey; }
        }
        const camSvg = '<svg viewBox="0 0 24 20" aria-hidden="true"><rect x="2" y="4" width="13" height="11" rx="2" fill="#04131e" stroke="#38bdf8" stroke-width="1.4"/><path d="M15 9 L21 5 L21 15 L15 11 Z" fill="rgba(56,189,248,.85)"/><circle cx="6" cy="9.5" r="1.3" fill="#22c55e"/></svg>';
        return `<button class="row" type="button" data-entity="${id}">
          <span class="cam-icon">${camSvg}</span>
          <span class="row-main"><span class="row-title">${this._escape(name)}</span><span class="row-sub">${cid}</span></span>
          <span class="cam-state" style="--c:${rc}"><i></i>${lbl}</span>
        </button>`;
      }).join('');
      this._cameraMetaEl.textContent = `${recs} / ${CAMERA_ITEMS.length} REC`;
      this._cameraMetaEl.style.color = recs === CAMERA_ITEMS.length ? HUDC.green : HUDC.teal;
    }

    _renderVitals() {
      if (!this._vitalsGridEl) return;
      const st = this._hass.states || {};
      let uptime = '';
      this._vitalsGridEl.innerHTML = VITAL_ITEMS.map((item) => {
        const s = st[item.entity];
        const a = s?.attributes || {};
        if (a.uptime) uptime = String(a.uptime);
        const display = a.display != null ? String(a.display) : (s && s.state !== 'unavailable' ? s.state : '—');
        const unit = a.unit != null ? String(a.unit) : '';
        const detail = a.detail != null ? String(a.detail) : (s ? '' : 'VITALS OFFLINE');
        const sub = a.sub != null ? String(a.sub) : item.sub;
        const pct = clampNum(Number(a.pct) || 0, 0, 100);
        const active = !!a.active;
        return `<button class="vital" type="button" data-entity="${item.entity}" style="--c:${item.color}">
          <span class="v-top"><i class="v-dot"></i><span class="v-name">${item.name}${active ? ' · ACTIVE' : ''}</span><span class="v-sub">${this._escape(sub)}</span></span>
          <span class="v-val">${this._escape(display)}${unit ? `<small>${this._escape(unit)}</small>` : ''}</span>
          <span class="v-detail">${this._escape(detail)}</span>
          <span class="v-bar"><i style="width:${pct.toFixed(1)}%"></i></span>
        </button>`;
      }).join('');
      this._vitalsMetaEl.textContent = uptime ? `UP ${uptime}` : 'VITALS';
    }

    /* ---------- Canvas sizing / drawing ---------- */

    _resizeCanvas() {
      if (!this._rendered || !this._canvas) return;
      const rect = this._canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.round(rect.width), h = Math.round(rect.height);
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (this._viewW !== w || this._viewH !== h || this._dpr !== dpr || this._canvas.width !== pw || this._canvas.height !== ph) {
        this._viewW = w; this._viewH = h; this._dpr = dpr;
        this._canvas.width = pw; this._canvas.height = ph;
      }
      this._clampPan();
      this._scheduleDraw();
    }

    _projection(W, H) {
      const floor = FLOORS[this._floor];
      const cosY = Math.cos(this._yaw), sinY = Math.sin(this._yaw);
      const ground = 1 - 0.36 * this._tilt;
      const vert = 0.62 * this._tilt;
      const cx0 = (floor.center && floor.center[0]) || 347;
      const cz0 = (floor.center && floor.center[1]) || 715;
      const H_WALL = 24;
      const raw = (x, z, y = 0) => {
        const dx = x - cx0, dz = z - cz0;
        const rx = dx * cosY - dz * sinY;
        const rz = dx * sinY + dz * cosY;
        return { x: rx, y: rz * ground - y * vert, depth: rz - y * 0.08 };
      };
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const add = (p) => { if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x; if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y; };
      for (const [x, z] of floor.outline) { add(raw(x, z, 0)); add(raw(x, z, H_WALL)); }
      for (const d of floor.detectors || []) { const p = raw(d.x, d.y, 8); add(p); }
      for (const l of floor.locks || []) {
        // Make room for the full lock pill (62 x 27 CSS px at default zoom).
        const p = raw(l.x, l.y, 22);
        add({ x: p.x - 40, y: p.y - 18 });
        add({ x: p.x + 40, y: p.y + 18 });
      }
      // Reserve a strip on the right for the zoom / reset / 2D controls so the
      // default (zoom = 1) view never hides part of the plan underneath them.
      // The top padding keeps the badge + gesture hint clear of the plan in the
      // flat top-down view (where the footprint is tallest relative to width).
      const leftPad = 8, rightPad = 58, topPad = 34, bottomPad = 12;
      const availW = Math.max(80, W - leftPad - rightPad);
      const availH = Math.max(80, H - topPad - bottomPad);
      const bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY);
      const fit = Math.min(availW / bw, availH / bh);
      const scale = fit * this._zoom;
      const bcx = (minX + maxX) / 2, bcy = (minY + maxY) / 2;
      const ox = leftPad + availW / 2 + this._panX, oy = topPad + availH / 2 + this._panY;
      const project = (x, z, y = 0) => {
        const q = raw(x, z, y);
        return { x: ox + (q.x - bcx) * scale, y: oy + (q.y - bcy) * scale, depth: q.depth };
      };
      return { project, scale, floor };
    }

    _clampPan() {
      if (!this._viewW || !this._viewH) return;
      const maxX = ((this._zoom - 1) * 0.5 + 0.22) * this._viewW;
      const maxY = ((this._zoom - 1) * 0.5 + 0.18) * this._viewH;
      this._panX = clampNum(this._panX, -maxX, maxX);
      this._panY = clampNum(this._panY, -maxY, maxY);
    }

    _scheduleDraw() {
      if (this._raf) return;
      this._raf = requestAnimationFrame(() => {
        this._raf = 0;
        this._draw();
      });
    }

    _draw() {
      if (!this._rendered || !this._ctx || !this._canvas || !this._viewW || !this._viewH) return;
      const ctx = this._ctx, W = this._viewW, H = this._viewH, dpr = this._dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const floor = FLOORS[this._floor];
      const info = this._stateForFloor();
      const { project, scale } = this._projection(W, H);
      const points = (arr, y = 0) => arr.map(([x, z]) => project(x, z, y));
      const H_WALL = 24;

      // ambient glow
      const glow = ctx.createRadialGradient(W * 0.5, H * 0.48, 8, W * 0.5, H * 0.48, Math.max(W, H) * 0.6);
      glow.addColorStop(0, 'rgba(28,150,132,.24)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // floor slab
      const outlinePts = points(floor.outline, 0);
      ctx.beginPath();
      outlinePts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath();
      const floorGrad = ctx.createLinearGradient(0, H * 0.24, 0, H * 0.8);
      floorGrad.addColorStop(0, '#173650');
      floorGrad.addColorStop(1, '#0a1e2b');
      ctx.fillStyle = floorGrad;
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(64,226,238,.86)';
      ctx.shadowColor = 'rgba(45,220,235,.55)';
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // subtle floor grid clipped to slab
      ctx.save();
      ctx.beginPath();
      outlinePts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath();
      ctx.clip();
      ctx.strokeStyle = 'rgba(80,200,220,.075)';
      ctx.lineWidth = 1;
      for (let x = 150; x <= 540; x += 25) {
        const a = project(x, 400), b = project(x, 1020);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      for (let z = 400; z <= 1020; z += 25) {
        const a = project(140, z), b = project(560, z);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.restore();

      // walls as extruded faces (painter-sorted)
      const wallSegs = [];
      for (let i = 0; i < floor.outline.length; i++) {
        const a = floor.outline[i], b = floor.outline[(i + 1) % floor.outline.length];
        wallSegs.push([a[0], a[1], b[0], b[1], 'outer']);
      }
      for (const w of floor.walls || []) wallSegs.push([w[0], w[1], w[2], w[3], 'inner']);
      const faces = [];
      for (const [x1, z1, x2, z2, kind] of wallSegs) {
        const p1 = project(x1, z1, 0), p2 = project(x2, z2, 0);
        const t1 = project(x1, z1, H_WALL), t2 = project(x2, z2, H_WALL);
        faces.push({ pts: [p1, p2, t2, t1], depth: (p1.depth + p2.depth) / 2, kind });
      }
      faces.sort((a, b) => a.depth - b.depth);
      for (const f of faces) {
        ctx.beginPath();
        f.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
        ctx.closePath();
        const g = ctx.createLinearGradient(f.pts[0].x, f.pts[0].y, f.pts[2].x, f.pts[2].y);
        if (f.kind === 'outer') { g.addColorStop(0, 'rgba(23,82,106,.90)'); g.addColorStop(1, 'rgba(8,32,47,.95)'); }
        else { g.addColorStop(0, 'rgba(21,71,91,.64)'); g.addColorStop(1, 'rgba(8,29,42,.74)'); }
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = f.kind === 'outer' ? 'rgba(72,225,239,.74)' : 'rgba(67,188,206,.42)';
        ctx.lineWidth = f.kind === 'outer' ? 1.5 : 1;
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(f.pts[3].x, f.pts[3].y); ctx.lineTo(f.pts[2].x, f.pts[2].y);
        ctx.strokeStyle = f.kind === 'outer' ? 'rgba(134,252,255,.92)' : 'rgba(100,225,235,.45)';
        ctx.lineWidth = f.kind === 'outer' ? 1.9 : 1.1;
        ctx.stroke();
      }

      // stairs + static architectural windows
      ctx.strokeStyle = 'rgba(83,211,229,.40)'; ctx.lineWidth = 1.3;
      for (const s of floor.stairs || []) {
        const a = project(s[0], s[1], 0.5), b = project(s[2], s[3], 0.5);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      for (const wdw of floor.decor || []) {
        const a = project(wdw[0], wdw[1], 5.5), b = project(wdw[2], wdw[3], 5.5);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.shadowColor = '#35e6ff'; ctx.shadowBlur = 8;
        ctx.strokeStyle = 'rgba(53,230,255,.72)'; ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(225,255,252,.82)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.restore();
      }

      // room labels
      ctx.save();
      ctx.font = `700 10.5px ${MSANS}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const l of floor.labels || []) {
        const p = project(l.x, l.y, 1);
        ctx.fillStyle = 'rgba(200,248,244,.56)';
        ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 4;
        ctx.fillText(l.text.toUpperCase(), p.x, p.y);
      }
      ctx.restore();

      // markers
      this._markers = [];

      for (const c of info.contacts) {
        const p = project(c.x, c.y, 7);
        const rad = (c.angle || 0) * Math.PI / 180;
        const dx = Math.cos(rad) * c.len / 2, dz = Math.sin(rad) * c.len / 2;
        const a = project(c.x - dx, c.y - dz, 5.5);
        const b = project(c.x + dx, c.y + dz, 5.5);
        const isDoor = c.kind === 'door';
        this._markers.push({ ...c, sx: p.x, sy: p.y, depth: p.depth, hitRadius: isDoor ? 24 : 22 });
        ctx.save();
        if (c.open) {
          const halo = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 20);
          halo.addColorStop(0, rgbaHex(c.color, 0.30));
          halo.addColorStop(1, rgbaHex(c.color, 0));
          ctx.fillStyle = halo;
          ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, Math.PI * 2); ctx.fill();
        }
        if (isDoor) {
          const vx = Math.cos(rad), vz = Math.sin(rad);
          const hs = c.hingeSign || -1;
          const hx = c.x + hs * vx * c.len / 2;
          const hz = c.y + hs * vz * c.len / 2;
          const leaf = { x: -hs * vx * c.len, z: -hs * vz * c.len };
          const inw = c.inward || [-vz, vx];
          const mag = Math.hypot(inw[0], inw[1]) || 1;
          const iv = { x: inw[0] / mag * c.len, z: inw[1] / mag * c.len };
          ctx.beginPath();
          for (let k = 0; k <= 14; k++) {
            const t = (k / 14) * Math.PI / 2;
            const q = project(hx + Math.cos(t) * leaf.x + Math.sin(t) * iv.x, hz + Math.cos(t) * leaf.z + Math.sin(t) * iv.z, 1.2);
            if (k === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
          }
          ctx.strokeStyle = c.color; ctx.globalAlpha = 0.72; ctx.lineWidth = 1.8; ctx.stroke();
          const hp = project(hx, hz, 1.2), ep = project(hx + iv.x, hz + iv.z, 1.2);
          ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.lineTo(ep.x, ep.y);
          ctx.globalAlpha = 0.86; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.lineCap = 'round';
        ctx.shadowColor = c.color; ctx.shadowBlur = c.open ? 14 : 7;
        ctx.strokeStyle = c.color; ctx.globalAlpha = 0.96;
        ctx.lineWidth = isDoor ? 7.5 : 5.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(235,255,255,.9)'; ctx.lineWidth = isDoor ? 1.8 : 1.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (!isDoor) {
          const nx = -(b.y - a.y), ny = b.x - a.x;
          const nm = Math.hypot(nx, ny) || 1;
          const ox = nx / nm * 3, oy = ny / nm * 3;
          ctx.strokeStyle = 'rgba(220,255,250,.72)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x + ox, a.y + oy); ctx.lineTo(b.x + ox, b.y + oy);
          ctx.moveTo(a.x - ox, a.y - oy); ctx.lineTo(b.x - ox, b.y - oy); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, isDoor ? 5.7 : 4.4, 0, Math.PI * 2);
        ctx.fillStyle = c.color; ctx.shadowColor = c.color; ctx.shadowBlur = 9; ctx.fill();
        ctx.shadowBlur = 0;
        if (isDoor) {
          ctx.fillStyle = 'rgba(2,24,18,.92)';
          ctx.font = `800 8px ${MSANS}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('D', p.x, p.y + 0.3);
        }
        if (c.bypassed) {
          ctx.beginPath(); ctx.arc(p.x, p.y, isDoor ? 11 : 9.5, 0, Math.PI * 2);
          ctx.strokeStyle = HUDC.yellow; ctx.lineWidth = 1.8; ctx.setLineDash([3, 2.6]);
          ctx.shadowColor = HUDC.yellow; ctx.shadowBlur = 6; ctx.stroke();
          ctx.setLineDash([]); ctx.shadowBlur = 0;
        }
        ctx.restore();
      }

      for (const d of info.detectors) {
        const p = project(d.x, d.y, 8);
        const isMotion = d.kind === 'motion';
        const radius = isMotion ? 11.5 : 11;
        this._markers.push({ ...d, sx: p.x, sy: p.y, depth: p.depth, hitRadius: 24 });
        ctx.save();
        const glowRadius = radius * (d.alarm ? 2.2 : 1.6);
        const grd = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, glowRadius);
        grd.addColorStop(0, d.color + 'aa');
        grd.addColorStop(0.5, d.color + '33');
        grd.addColorStop(1, 'transparent');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(4,22,25,.92)'; ctx.fill();
        ctx.lineWidth = 2.3; ctx.strokeStyle = d.color; ctx.stroke();
        ctx.fillStyle = d.color;
        ctx.font = `800 9px ${MSANS}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const sym = d.kind === 'smoke' ? 'S' : d.kind === 'co' ? 'CO' : d.kind === 'heat' ? 'H' : d.kind === 'combo' ? 'SC' : 'M';
        ctx.fillText(sym, p.x, p.y + 0.4);
        if (d.alarm) {
          ctx.beginPath(); ctx.arc(p.x, p.y, radius + 4, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(239,68,68,.85)'; ctx.lineWidth = 1.8; ctx.stroke();
        }
        ctx.restore();
      }

      for (const l of info.locks) {
        const p = project(l.x, l.y, 22);
        const w = 62, h = 27, r = 10;
        this._markers.push({ ...l, sx: p.x, sy: p.y, depth: p.depth, hitRadius: 27 });
        ctx.save();
        ctx.fillStyle = 'rgba(4,24,25,.94)';
        ctx.strokeStyle = l.color; ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(p.x - w / 2, p.y - h / 2, w, h, r); else ctx.rect(p.x - w / 2, p.y - h / 2, w, h);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = l.color; ctx.font = `800 8.5px ${MSANS}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(l.state?.state === 'locked' ? 'LOCKED' : 'UNLOCKED', p.x, p.y + 0.5);
        ctx.restore();
      }

      // room light groups (tap to toggle)
      for (const g of LIGHT_GROUPS.filter((item) => item.floor === this._floor)) {
        const p = project(g.x, g.y, 8);
        const on = this._lightOn(g), avail = this._lightAvail(g);
        const color = !avail ? '#6f8589' : on ? '#fbbf24' : '#8aa7ad';
        this._markers.push({ type: 'light', entity: g.lights[0], groupId: g.id, name: g.name, lights: g.lights,
          sx: p.x, sy: p.y, depth: p.depth, hitRadius: 24, color, on, avail });
        ctx.save();
        if (on) {
          const halo = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 32);
          halo.addColorStop(0, 'rgba(251,191,36,.42)');
          halo.addColorStop(0.5, 'rgba(251,191,36,.15)');
          halo.addColorStop(1, 'rgba(251,191,36,0)');
          ctx.fillStyle = halo;
          ctx.beginPath(); ctx.arc(p.x, p.y, 32, 0, Math.PI * 2); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, 11.5, 0, Math.PI * 2);
        ctx.fillStyle = on ? 'rgba(38,28,7,.95)' : 'rgba(4,22,25,.92)'; ctx.fill();
        ctx.lineWidth = on ? 2.4 : 2.0;
        ctx.strokeStyle = color;
        ctx.shadowColor = color; ctx.shadowBlur = on ? 13 : 4; ctx.stroke();
        ctx.shadowBlur = 0;
        // bulb glyph
        ctx.beginPath(); ctx.arc(p.x, p.y - 1.6, 4.1, 0, Math.PI * 2);
        if (on) { ctx.fillStyle = '#fff2bf'; ctx.fill(); }
        else { ctx.strokeStyle = color; ctx.lineWidth = 1.7; ctx.stroke(); }
        ctx.fillStyle = color;
        ctx.fillRect(p.x - 2.4, p.y + 2.5, 4.8, 1.8);
        ctx.fillStyle = on ? '#f59e0b' : color;
        ctx.fillRect(p.x - 1.6, p.y + 4.7, 3.2, 1.6);
        ctx.restore();
      }

      // selected marker ring
      if (this._selected && this._selected.floor === this._floor) {
        const h = this._markers.find((m) => m.type === this._selected.type && m.entity === this._selected.entity);
        if (h) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(h.sx, h.sy, h.type === 'lock' ? 25 : h.type === 'detector' ? 16 : 15.5, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.7; ctx.setLineDash([4, 3]); ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath(); ctx.arc(h.sx, h.sy, h.type === 'lock' ? 29 : 20, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(62,233,208,.25)'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.restore();
        }
      }
    }

    /* ---------- Interaction ---------- */

    _bindUi() {
      const root = this.shadowRoot;
      root.addEventListener('click', (ev) => {
        const actEl = ev.target.closest('[data-act]');
        if (actEl) {
          const act = actEl.dataset.act;
          if (act === 'zoom-in') this._setZoom(this._zoom * 1.3);
          else if (act === 'zoom-out') this._setZoom(this._zoom / 1.3);
          else if (act === 'reset') this._resetView();
          else if (act === 'tilt') this._toggleTilt();
          else if (act === 'close-selection') this._closeSelection();
          else if (act === 'toggle-bypass') this._toggleBypass(actEl.dataset.helper);
          else if (act === 'clear-bypasses') this._clearBypasses();
          else if (act === 'toggle-fan') this._toggleFan();
          else if (act === 'toggle-light') this._toggleLightGroup(LIGHT_BY_ID[actEl.dataset.group]);
          else if (act === 'more-info') this._moreInfo(actEl.dataset.entity);
          return;
        }
        const tab = ev.target.closest('[data-floor]');
        if (tab) { this._setFloor(tab.dataset.floor); return; }
        const ent = ev.target.closest('[data-entity]');
        if (ent) { this._moreInfo(ent.dataset.entity); return; }
      });
    }

    _setFloor(id) {
      if (!FLOORS[id] || id === this._floor) return;
      this._floor = id;
      this._selected = null;
      this._zoom = 1; this._panX = 0; this._panY = 0; this._tilt = 0.86;
      this._selSig = '';
      if (this._selectionEl) { this._selectionEl.hidden = true; this._selectionEl.innerHTML = ''; }
      this._updateHero();
      this._updateMapChrome();
      this._scheduleDraw();
    }

    _setZoom(next) {
      const z = clampNum(next, MAP_MIN_ZOOM, MAP_MAX_ZOOM);
      this._zoom = z;
      if (z <= 1.0001) { this._zoom = 1; this._panX = 0; this._panY = 0; }
      else this._clampPan();
      this._scheduleDraw();
    }

    _resetView() {
      this._yaw = -0.42; this._tilt = 0.86; this._zoom = 1; this._panX = 0; this._panY = 0;
      this._tiltBtn.textContent = 'TOP';
      this._tiltBtn.setAttribute('aria-label', 'Switch to top-down view');
      this._scheduleDraw();
    }

    _toggleTilt() {
      if (this._tilt > 0.2) { this._tilt = 0.04; this._tiltBtn.textContent = '3D'; this._tiltBtn.setAttribute('aria-label', 'Switch to 3D view'); }
      else { this._tilt = 0.86; this._tiltBtn.textContent = 'TOP'; this._tiltBtn.setAttribute('aria-label', 'Switch to top-down view'); }
      this._clampPan();
      this._scheduleDraw();
    }

    _hitTest(clientX, clientY) {
      const r = this._canvas.getBoundingClientRect();
      const x = clientX - r.left, y = clientY - r.top;
      let best = null, bestD = Infinity;
      for (const m of this._markers) {
        const d = Math.hypot(x - m.sx, y - m.sy);
        if (d <= (m.hitRadius || 22) && d < bestD) { best = m; bestD = d; }
      }
      return best;
    }

    _selectMarker(m) {
      if (!m) return;
      this._selected = { floor: this._floor, type: m.type, entity: m.entity };
      this._updateSelection(true);
      this._scheduleDraw();
    }

    _attachPointerEvents() {
      const c = this._canvas;
      c.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        try { c.setPointerCapture(ev.pointerId); } catch (_) { /* ignore */ }
        this._pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (this._pointers.size === 1) {
          this._gesture = { mode: 'pan', startX: ev.clientX, startY: ev.clientY, startPanX: this._panX, startPanY: this._panY, moved: false, id: ev.pointerId };
        } else if (this._pointers.size === 2) {
          const pts = [...this._pointers.values()].slice(0, 2);
          const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this._gesture = { mode: 'pinch', startDist: Math.max(1, dist), startZoom: this._zoom, startMidX: mid.x, startMidY: mid.y, startPanX: this._panX, startPanY: this._panY, moved: true };
        }
      });

      c.addEventListener('pointermove', (ev) => {
        if (!this._pointers.has(ev.pointerId)) {
          if (ev.pointerType === 'mouse') c.style.cursor = this._hitTest(ev.clientX, ev.clientY) ? 'pointer' : 'grab';
          return;
        }
        this._pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        const g = this._gesture;
        if (!g) return;
        if (g.mode === 'pinch' && this._pointers.size >= 2) {
          const pts = [...this._pointers.values()].slice(0, 2);
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
          this._zoom = clampNum(g.startZoom * (dist / g.startDist), MAP_MIN_ZOOM, MAP_MAX_ZOOM);
          this._panX = g.startPanX + (mid.x - g.startMidX);
          this._panY = g.startPanY + (mid.y - g.startMidY);
          g.moved = true;
          this._clampPan();
          this._scheduleDraw();
        } else if (g.mode === 'pan') {
          const dx = ev.clientX - g.startX, dy = ev.clientY - g.startY;
          if (Math.hypot(dx, dy) > 6) g.moved = true;
          if (g.moved) {
            this._panX = g.startPanX + dx;
            this._panY = g.startPanY + dy;
            this._clampPan();
            this._scheduleDraw();
          }
        }
      });

      const end = (ev) => {
        if (!this._pointers.has(ev.pointerId)) return;
        const g = this._gesture;
        this._pointers.delete(ev.pointerId);
        if (g && g.mode === 'pan' && !g.moved && ev.type === 'pointerup' && g.id === ev.pointerId) {
          const hit = this._hitTest(ev.clientX, ev.clientY);
          if (hit && hit.type === 'light') this._toggleLightGroup(LIGHT_BY_ID[hit.groupId]);
          else if (hit) this._selectMarker(hit);
          else if (this._selected) this._closeSelection();
        }
        if (this._pointers.size === 0) { this._gesture = null; return; }
        const rest = [...this._pointers.entries()][0];
        this._gesture = { mode: 'pan', startX: rest[1].x, startY: rest[1].y, startPanX: this._panX, startPanY: this._panY, moved: true, id: rest[0] };
      };
      c.addEventListener('pointerup', end);
      c.addEventListener('pointercancel', end);
      c.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'mouse' && !this._pointers.has(ev.pointerId)) c.style.cursor = 'grab'; });
      c.addEventListener('wheel', (ev) => {
        ev.preventDefault();
        this._setZoom(this._zoom * (ev.deltaY < 0 ? 1.12 : 0.89));
      }, { passive: false });
      c.addEventListener('contextmenu', (ev) => ev.preventDefault());
    }
  }

  if (!customElements.get('sarr-mobile-card')) {
    customElements.define('sarr-mobile-card', SarrMobileCard);
  }
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === 'sarr-mobile-card')) {
    window.customCards.push({
      type: 'sarr-mobile-card',
      name: 'S.A.R.R Mobile Floor Plan',
      description: 'Touch-first S.A.R.R HUD: big pan/pinch floor plan, safety, rooms, climate, cameras and vitals for phones.',
      preview: false,
    });
  }
  console.info('%c S.A.R.R MOBILE %c v1.0.0 ', 'color:#02201d;background:#3ee9d0;font-weight:800;border-radius:4px 0 0 4px;padding:2px 5px;', 'color:#3ee9d0;background:#04131a;font-weight:700;border-radius:0 4px 4px 0;padding:2px 5px;');

})();
