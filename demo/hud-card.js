/* S.A.R.R – interactive 2.5D home floor plan for Home Assistant
 * Local custom Lovelace card, no external dependencies.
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

  function iconSvg(kind, color) {
    if (kind === 'cpu') return `<svg class="vsvg cpu" viewBox="0 0 80 80" style="--c:${color}">
      <circle class="pulse" cx="40" cy="41" r="30"/>
      <path class="heart" d="M40 61 C16 47 18 23 29 23 C36 23 40 28 40 32 C40 28 44 23 51 23 C62 23 64 47 40 61 Z"/>
      <polyline class="ecg" points="11,44 20,44 25,39 29,50 34,24 39,52 44,43 51,43 55,36 59,44 69,44"/>
      <g class="dots"><circle cx="15" cy="20" r="1.6"/><circle cx="65" cy="20" r="1.6"/><circle cx="13" cy="58" r="1.6"/><circle cx="67" cy="58" r="1.6"/></g>
    </svg>`;
    if (kind === 'gpu') return `<svg class="vsvg gpu" viewBox="0 0 80 80" style="--c:${color}">
      <line class="beam" x1="5" y1="43" x2="26" y2="43"/>
      <path class="prism" d="M39 20 L16 64 L61 64 Z"/>
      <g class="rays">
        <line x1="45" y1="46" x2="73" y2="29" style="--rc:${HUDC.cyan};--d:0s"/>
        <line x1="46" y1="46" x2="75" y2="38" style="--rc:${color};--d:.25s"/>
        <line x1="47" y1="46" x2="76" y2="47" style="--rc:#e879f9;--d:.5s"/>
        <line x1="48" y1="46" x2="75" y2="56" style="--rc:${HUDC.net};--d:.75s"/>
        <line x1="49" y1="46" x2="73" y2="65" style="--rc:#c4b5fd;--d:1s"/>
      </g>
      <circle class="spark" cx="60" cy="34" r="1.4"/><circle class="spark" cx="64" cy="53" r="1.2"/>
    </svg>`;
    if (kind === 'npu') return `<svg class="vsvg npu" viewBox="0 0 80 80" style="--c:${color}">
      <path class="brain" d="M40 20 C30 13 15 19 13 29 C5 33 5 45 13 49 C12 59 24 66 34 62 C38 65 42 65 46 62 C56 66 68 59 67 49 C75 45 75 33 67 29 C65 19 50 13 40 20 Z"/>
      <path class="split" d="M40 21 C37 31 43 41 39 51 C38 56 40 60 40 62"/>
      <g class="syn">
        <line x1="22" y1="30" x2="32" y2="25"/><line x1="32" y1="25" x2="46" y2="27"/><line x1="46" y1="27" x2="56" y2="31"/>
        <line x1="20" y1="42" x2="33" y2="38"/><line x1="33" y1="38" x2="45" y2="42"/><line x1="45" y1="42" x2="58" y2="41"/>
        <line x1="26" y1="52" x2="40" y2="52"/><line x1="40" y1="52" x2="52" y2="53"/>
        <line x1="33" y1="38" x2="40" y2="52"/><line x1="45" y1="42" x2="52" y2="53"/>
        <line x1="22" y1="30" x2="20" y2="42"/><line x1="56" y1="31" x2="58" y2="41"/>
      </g>
      <g class="neurons">
        <circle class="n hot" cx="22" cy="30" r="2" style="--d:0s"/><circle class="n hot" cx="32" cy="25" r="2" style="--d:.25s"/>
        <circle class="n" cx="46" cy="27" r="1.9" style="--d:.5s"/><circle class="n" cx="56" cy="31" r="1.9" style="--d:.75s"/>
        <circle class="n" cx="20" cy="42" r="1.9" style="--d:.1s"/><circle class="n hot" cx="33" cy="38" r="2.2" style="--d:.4s"/>
        <circle class="n" cx="45" cy="42" r="1.9" style="--d:.6s"/><circle class="n" cx="58" cy="41" r="1.9" style="--d:.8s"/>
        <circle class="n" cx="26" cy="52" r="1.8" style="--d:.3s"/><circle class="n hot" cx="40" cy="52" r="2.1" style="--d:.55s"/>
        <circle class="n" cx="52" cy="53" r="1.8" style="--d:.7s"/><circle class="n" cx="36" cy="58" r="1.8" style="--d:.2s"/>
        <circle class="n" cx="48" cy="58" r="1.8" style="--d:.9s"/>
      </g>
    </svg>`;
    if (kind === 'vram') {
      const r = 8.2, dx = Math.sqrt(3) * r, dy = 1.5 * r;
      let polys = '';
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const cx = 40 + (col - 1.5) * dx + (row % 2 ? dx / 2 : 0) - dx / 4;
          const cy = 40 + (row - 1) * dy;
          const pts = [];
          for (let k = 0; k < 6; k++) {
            const a = (60 * k - 30) * Math.PI / 180;
            pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
          }
          polys += `<polygon class="hex" data-row="${row}" data-col="${col}" points="${pts.join(' ')}"/>`;
        }
      }
      return `<svg class="vsvg vram" viewBox="0 0 80 80" style="--c:${color}">${polys}</svg>`;
    }
    if (kind === 'net') return `<svg class="vsvg net" viewBox="0 0 80 80" style="--c:${color}">
      <circle class="node" cx="12" cy="40" r="4.5"/><circle class="node" cx="68" cy="40" r="4.5"/>
      <path class="arc" d="M73 34 A10 10 0 0 1 73 46"/><path class="arc" d="M67 34 A7 7 0 0 1 67 46"/>
      <g class="lanes">
        <path d="M16 38 C28 22 52 22 64 38"/><path d="M16 41 C30 33 50 49 64 41"/><path d="M16 44 C28 58 52 58 64 44"/>
      </g>
      <g class="packets">
        <circle class="pkt hot" cx="28" cy="29" r="2.2" style="--d:0s"/><circle class="pkt" cx="42" cy="25" r="1.9" style="--d:.3s"/>
        <circle class="pkt hot" cx="56" cy="31" r="2.1" style="--d:.6s"/><circle class="pkt" cx="34" cy="40" r="1.8" style="--d:.2s"/>
        <circle class="pkt" cx="50" cy="42" r="1.8" style="--d:.5s"/><circle class="pkt hot" cx="32" cy="52" r="2.1" style="--d:.8s"/>
        <circle class="pkt hot" cx="48" cy="52" r="2.1" style="--d:.1s"/>
      </g>
    </svg>`;
    if (kind === 'disk') return `<svg class="vsvg disk" viewBox="0 0 80 80" style="--c:${color}">
      <circle class="platter" cx="37" cy="40" r="27"/><circle class="groove" cx="37" cy="40" r="21"/>
      <circle class="groove" cx="37" cy="40" r="15"/><circle class="groove" cx="37" cy="40" r="9"/>
      <g class="spin"><path class="glint" d="M55 17 A27 27 0 0 1 63 26"/><path class="glint dim" d="M13 56 A27 27 0 0 0 20 64"/></g>
      <circle class="spindle" cx="37" cy="40" r="3.4"/>
      <line class="arm" x1="65" y1="64" x2="46" y2="47"/><circle class="armdot" cx="65" cy="64" r="2.8"/><circle class="head" cx="46" cy="47" r="1.7"/>
    </svg>`;
    return '';
  }

  class SarrHudCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._floor = '1F';
      this._yaw = -0.42;
      this._tilt = 0.86;
      this._zoom = 1;
      this._panX = 0;
      this._panY = 0;
      this._dragging = false;
      this._moved = 0;
      this._lastPointer = null;
      this._markers = [];
      this._raf = null;
      this._pulseRaf = null;
      this._waveRaf = null;
      this._waveLast = 0;
      this._t0 = performance.now();
      this._hover = null;
      this._rendered = false;
      this._vitals = {};
      this._panelSig = '';
      this._rackBuilt = false;
      this._clockTimer = null;
      this._ro = null;
      this._onResize = () => this._layout();
      this._onWinResize = () => this._layout();
    }

    setConfig(config) {
      this._config = config || {};
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._rendered) this._renderShell();
      this._updateVitals();
      this._updatePanels();
      this._updateChrome();
      this._scheduleDraw();
    }

    get hass() { return this._hass; }
    getCardSize() { return 20; }
    getGridOptions() { return { columns: 'full', rows: 'auto', min_rows: 12 }; }

    connectedCallback() {
      if (!this._ro) {
        this._ro = new ResizeObserver(this._onResize);
        if (this._viewport) this._ro.observe(this._viewport);
      }
      window.addEventListener('resize', this._onWinResize);
      if (!this._clockTimer) this._clockTimer = setInterval(() => { this._updateClock(); }, 1000);
      this._layout();
      this._startWaveLoop();
    }

    disconnectedCallback() {
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
      window.removeEventListener('resize', this._onWinResize);
      if (this._clockTimer) { clearInterval(this._clockTimer); this._clockTimer = null; }
      cancelAnimationFrame(this._raf);
      cancelAnimationFrame(this._pulseRaf);
      cancelAnimationFrame(this._waveRaf);
      this._waveRaf = null;
    }

    _rgba(hex, a) { return rgbaHex(hex, a); }

    _renderShell() {
      this._rendered = true;
      this.shadowRoot.innerHTML = `
        <style>
          :host { display:block; width:100%; height:100%; margin:0; padding:0; }
          * { box-sizing:border-box; }
          .viewport {
            position:relative; width:100%; height:calc(100dvh - 64px); min-height:560px;
            overflow:hidden; background:#020609; color:#e8fffb;
            font-family:${SANS};
          }
          .stage { position:absolute; left:0; top:0; width:2000px; height:860px; transform-origin:top left; }
          .frame {
            position:absolute; left:20px; top:20px; width:1960px; height:820px; border-radius:20px;
            border:1px solid rgba(18,55,62,.85); overflow:hidden;
            background:
              radial-gradient(ellipse 900px 430px at 1000px 400px, rgba(20,166,140,.14), transparent 70%),
              linear-gradient(180deg, rgba(6,22,28,.98) 0%, rgba(4,15,19,.98) 55%, rgba(2,10,14,.98) 100%);
          }
          .mono { font-family:${MONO}; }

          /* header */
          .hdr { position:absolute; left:44px; top:28px; width:1912px; height:36px; display:flex; align-items:center; z-index:5; }
          .hleft { display:flex; align-items:center; gap:10px; font-family:${MONO}; font-size:15px; font-weight:700; color:#e8fffb; letter-spacing:1.4px; }
          .hleft .d { width:8px; height:8px; border-radius:50%; background:#3ee9d0; box-shadow:0 0 10px #3ee9d0; flex:none; }
          .hpill { position:absolute; left:50%; transform:translateX(-50%); top:5px; height:26px; padding:0 13px; border-radius:999px;
            display:inline-flex; align-items:center; gap:8px; font-family:${MONO}; font-size:11px; font-weight:700; letter-spacing:.9px;
            color:var(--pc,#22c55e); border:1px solid var(--pb,rgba(34,197,94,.42)); background:var(--pbg,rgba(34,197,94,.10)); white-space:nowrap; }
          .hpill i, .fpill i { width:6.5px; height:6.5px; border-radius:50%; background:currentColor; box-shadow:0 0 8px currentColor; flex:none; }
          .hright { margin-left:auto; font-family:${MONO}; font-size:11px; color:#84b7b2; letter-spacing:1px; font-weight:600; white-space:pre; }
          .hrule { position:absolute; left:44px; top:68px; width:1912px; height:1px; background:rgba(62,233,208,.12); z-index:4; }

          /* panels */
          .panel { position:absolute; border-radius:14px; overflow:hidden; z-index:2;
            background:linear-gradient(135deg, rgba(9,26,33,.90) 0%, rgba(5,15,20,.90) 100%);
            border:1px solid rgba(62,233,208,.16);
          }
          .panel::before { content:''; position:absolute; left:0; top:0; width:220px; height:140px; pointer-events:none;
            background:radial-gradient(circle at 22px 20px, rgba(62,233,208,.12), transparent 130px); }
          .p-safety { left:44px; top:76px; width:300px; height:350px; }
          .p-rooms { left:44px; top:442px; width:300px; height:274px; }
          .p-floor { left:364px; top:76px; width:1272px; height:640px; overflow:hidden; }
          .p-climate { left:1656px; top:76px; width:300px; height:282px; }
          .p-cameras { left:1656px; top:374px; width:300px; height:342px; }
          .pfloor::before { display:none; }
          .p-climate::before { background:radial-gradient(circle at 22px 20px, rgba(251,191,36,.12), transparent 130px); }
          .p-cameras::before { background:radial-gradient(circle at 22px 20px, rgba(56,189,248,.12), transparent 130px); }

          .phead { position:absolute; left:16px; right:16px; top:13px; height:22px; display:flex; align-items:center; gap:8px; z-index:2; }
          .phead .d { width:6px; height:6px; border-radius:50%; flex:none; }
          .phead .t { font-family:${MONO}; font-size:10.3px; font-weight:700; color:#e8fffb; letter-spacing:1.3px; white-space:nowrap; }
          .phead .s { margin-left:auto; font-family:${MONO}; font-size:7.4px; color:#84b7b2; letter-spacing:.5px; opacity:.85; white-space:nowrap; }
          .psubhead { position:absolute; left:16px; top:50px; font-family:${MONO}; font-size:7.4px; color:#84b7b2; letter-spacing:1px; opacity:.75; white-space:nowrap; }
          .pdiv { position:absolute; left:16px; right:16px; top:68px; height:1px; background:rgba(62,233,208,.11); }
          .pfoot { position:absolute; left:16px; right:16px; bottom:12px; height:24px; display:flex; align-items:center; gap:6px;
            border-top:1px solid rgba(62,233,208,.10); padding-top:8px; font-family:${MONO}; font-size:8.6px; font-weight:700; letter-spacing:1px; white-space:nowrap; }
          .pfoot .d { width:6px; height:6px; border-radius:50%; background:currentColor; box-shadow:0 0 7px currentColor; flex:none; }

          /* safety rows */
          #safetyRows { position:absolute; left:0; right:0; top:77px; }
          .srow { height:45px; display:flex; align-items:center; padding:0 16px; cursor:pointer; border-top:1px solid rgba(62,233,208,.06); }
          .srow:first-child { border-top:none; }
          .srow:hover { background:rgba(62,233,208,.045); }
          .sicon { width:23px; height:23px; border-radius:50%; border:1.7px solid var(--c); background:#04161a; color:var(--c);
            font-family:${MONO}; font-weight:800; font-size:8.2px; display:flex; align-items:center; justify-content:center; flex:none; }
          .sicon.small { font-size:7.2px; }
          .sbody { margin-left:10px; min-width:0; }
          .sname { font-family:${SANS}; font-size:10.2px; color:#e8fffb; opacity:.92; white-space:nowrap; line-height:13px; }
          .sserial { font-family:${MONO}; font-size:7px; color:#3c6968; letter-spacing:.5px; line-height:10px; margin-top:2px; }
          .sstatus { margin-left:auto; display:flex; align-items:center; gap:5px; font-family:${MONO}; font-size:9.2px; font-weight:700; letter-spacing:.8px; color:var(--sc); }
          .sstatus::before { content:''; width:5.5px; height:5.5px; border-radius:50%; background:currentColor; box-shadow:0 0 6px currentColor; }

          /* room rows */
          #roomsRows { position:absolute; left:0; right:0; top:86px; }
          .rrow { height:29px; display:flex; align-items:center; padding:0 18px 0 16px; border-top:1px solid rgba(62,233,208,.05); cursor:pointer; }
          .rrow:first-child { border-top:none; }
          .rrow:hover { background:rgba(62,233,208,.045); }
          .rdot { width:5.5px; height:5.5px; border-radius:50%; background:var(--dc); box-shadow:0 0 5px var(--dc); margin-right:7px; opacity:.85; flex:none; }
          .rname { font-family:${SANS}; font-size:10px; color:#e8fffb; opacity:.9; white-space:nowrap; }
          .rval { margin-left:auto; font-family:${MONO}; font-size:9px; color:var(--vc); letter-spacing:.5px; white-space:nowrap; }

          /* floor panel chrome */
          .owbrand { position:absolute; left:24px; top:16px; z-index:4; font-family:${SANS}; font-size:26px; font-weight:700; letter-spacing:2px; line-height:30px; color:#3ee9d0; pointer-events:none; }
          .owbrand em { color:#3ee9d0; font-style:normal; }
          .owsub { position:absolute; left:25px; top:49px; z-index:4; font-family:${MONO}; font-size:10px; color:#84b7b2; letter-spacing:1.3px; opacity:.8; pointer-events:none; white-space:nowrap; }
          .fpill { position:absolute; right:22px; height:24px; padding:0 10px; border-radius:999px; display:inline-flex; align-items:center; gap:7px;
            font-family:${MONO}; font-size:9.4px; font-weight:700; letter-spacing:.9px; white-space:nowrap; z-index:5; color:var(--pc,#22c55e);
            border:1px solid var(--pb,rgba(34,197,94,.35)); background:var(--pbg,rgba(34,197,94,.09)); }
          .fpill.live { top:19px; }
          .fpill.status { top:50px; height:22px; font-size:9.1px; }
          .tabs { position:absolute; left:24px; top:70px; display:flex; gap:7px; z-index:6; }
          .ow-tab { height:25px; padding:0 11px; border-radius:13px; border:1px solid rgba(62,233,208,.18); background:rgba(4,18,24,.78);
            color:#9fd8d0; font-family:${MONO}; font-size:9.4px; font-weight:700; letter-spacing:.8px; cursor:pointer; white-space:nowrap; }
          .ow-tab:hover { border-color:rgba(62,233,208,.45); }
          .ow-tab.active { background:linear-gradient(135deg,#10bfa8,#118b8c); color:#02201d; border-color:transparent; box-shadow:0 0 12px rgba(16,191,168,.3); }
          .controls { position:absolute; right:24px; top:82px; display:flex; gap:6px; z-index:6; }
          .ctl { height:23px; padding:0 9px; border-radius:11px; border:1px solid rgba(62,233,208,.18); background:rgba(4,18,24,.78);
            color:#ccfff7; font-family:${MONO}; font-size:8.8px; font-weight:700; letter-spacing:.6px; cursor:pointer; }
          .ctl:hover { border-color:rgba(62,233,208,.45); }
          .fan-ctl { position:absolute; left:24px; bottom:50px; width:270px; height:42px; display:flex; align-items:center; gap:9px; padding:0 12px; z-index:7;
            border-radius:12px; border:1px solid rgba(62,233,208,.18); background:rgba(4,18,24,.82); color:#9fd8d0;
            font-family:${MONO}; font-size:10.5px; font-weight:700; letter-spacing:.7px; white-space:nowrap; text-align:left; cursor:pointer; }
          .fan-ctl:hover { border-color:rgba(62,233,208,.45); }
          .fan-ctl svg.fan-ico { width:27px; height:27px; flex:none; color:#7fb0ab; }
          .fan-ctl .fan-blades { transform-box:view-box; transform-origin:16px 16px; }
          .fan-ctl .fan-state { margin-left:auto; padding:4px 9px; border-radius:999px; font-size:9.4px; font-weight:800; letter-spacing:.4px;
            color:#7fb0ab; background:rgba(127,127,127,.12); border:1px solid rgba(62,233,208,.14); }
          .fan-ctl.on { border-color:rgba(62,233,208,.55); background:linear-gradient(135deg, rgba(12,45,50,.92), rgba(4,20,26,.92)); box-shadow:0 0 16px rgba(62,233,208,.16); color:#dffef8; }
          .fan-ctl.on svg.fan-ico { color:#3ee9d0; filter:drop-shadow(0 0 4px rgba(62,233,208,.65)); }
          .fan-ctl.on .fan-blades { animation:ow-fan-spin 2.6s linear infinite; }
          .fan-ctl.on .fan-state { color:#02201d; background:linear-gradient(135deg,#3ee9d0,#10bfa8); border-color:transparent; }
          .fan-ctl.unavailable { opacity:.6; }
          @keyframes ow-fan-spin { to { transform:rotate(360deg); } }
          #canvas { position:absolute; left:0; top:0; width:1272px; height:640px; display:block; touch-action:none; cursor:grab; z-index:1; }
          #canvas:active { cursor:grabbing; }
          .tip { position:absolute; z-index:12; pointer-events:none; display:none; padding:7px 10px; border-radius:10px;
            background:rgba(2,18,17,.95); border:1px solid rgba(95,255,229,.32); color:#eafffb; font-family:${SANS};
            font-size:11px; line-height:1.35; box-shadow:0 8px 24px rgba(0,0,0,.35); max-width:220px; }
          .tip b { display:block; font-size:12px; margin-bottom:2px; }
          .tip small { display:block; margin-top:2px; color:#96d6cd; }
          .chips { position:absolute; left:24px; bottom:16px; display:flex; gap:8px; z-index:5; flex-wrap:nowrap; pointer-events:none; }
          .chip { height:25px; padding:0 10px; border-radius:999px; display:inline-flex; align-items:center; gap:6px;
            border:1px solid rgba(62,233,208,.24); background:rgba(62,233,208,.07); font-family:${MONO}; font-size:9.1px;
            font-weight:700; letter-spacing:.8px; color:var(--cc,#22c55e); white-space:nowrap; }
          .chip i { width:5.5px; height:5.5px; border-radius:50%; background:currentColor; box-shadow:0 0 6px currentColor; flex:none; }
          .floorlegend { position:absolute; right:24px; bottom:18px; height:22px; display:flex; align-items:center; gap:14px; z-index:5;
            font-family:${MONO}; font-size:8.2px; font-weight:600; color:#84b7b2; letter-spacing:.8px; opacity:.86; white-space:nowrap; pointer-events:none; }
          .lg { display:inline-flex; align-items:center; gap:5px; }
          .lg b { width:5.5px; height:5.5px; border-radius:50%; display:inline-block; }

          /* active bypass tile */
          .bypass-tile { position:absolute; left:24px; top:108px; width:212px; z-index:8; border-radius:11px; padding:9px 10px;
            border:1px solid rgba(250,204,21,.28); background:linear-gradient(135deg, rgba(24,24,10,.93), rgba(4,16,18,.93));
            box-shadow:0 10px 26px rgba(0,0,0,.28); }
          .bp-head { display:flex; align-items:center; gap:6px; font-family:${MONO}; font-size:8.6px; font-weight:700; letter-spacing:.9px; color:#facc15; white-space:nowrap; }
          .bp-head .d { width:6px; height:6px; border-radius:50%; background:#facc15; box-shadow:0 0 7px #facc15; flex:none; }
          .bp-count { color:#fff7d6; opacity:.85; }
          .bp-clear { margin-left:auto; height:18px; padding:0 6px; border-radius:7px; border:1px solid rgba(250,204,21,.28);
            background:rgba(250,204,21,.08); color:#fde68a; font-family:${MONO}; font-size:7.2px; font-weight:700; letter-spacing:.4px; cursor:pointer; }
          .bp-clear:hover { background:rgba(250,204,21,.16); }
          .bp-empty { margin-top:6px; font-family:${MONO}; font-size:7.4px; color:#84b7b2; letter-spacing:.3px; line-height:12px; white-space:normal; }
          .bp-list { margin-top:7px; display:flex; flex-direction:column; gap:4px; max-height:132px; overflow-y:auto; }
          .bp-row { width:100%; display:flex; align-items:center; gap:5px; min-height:21px; padding:2px 6px; border-radius:7px;
            border:1px solid rgba(250,204,21,.16); background:rgba(250,204,21,.065); color:#fff7d6; cursor:pointer; text-align:left; }
          .bp-row:hover { background:rgba(250,204,21,.15); border-color:rgba(250,204,21,.34); }
          .bp-row .fl { font-family:${MONO}; font-size:6.8px; font-weight:700; color:#facc15; letter-spacing:.4px; flex:none; }
          .bp-row .nm { font-family:${SANS}; font-size:9px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
          .bp-row .st { margin-left:auto; font-family:${MONO}; font-size:6.8px; letter-spacing:.3px; color:#facc15; flex:none; }
          .bp-row .st.closed { color:#22c55e; }
          .bp-row .x { font-family:${MONO}; font-size:9px; color:#facc15; opacity:.8; flex:none; margin-left:2px; }

          /* climate */
          #climateBody { position:absolute; inset:0; }
          .thermo { position:absolute; left:16px; right:16px; height:64px; cursor:pointer; }
          .thermo.t1 { top:78px; } .thermo.t2 { top:146px; }
          .thermo:hover .tval { color:#fff; }
          .trow { display:flex; align-items:center; justify-content:space-between; height:14px; font-family:${MONO}; }
          .tlabel { font-size:7.7px; color:#84b7b2; letter-spacing:.8px; opacity:.88; white-space:nowrap; }
          .tstate { display:inline-flex; align-items:center; gap:5px; font-size:7.8px; font-weight:700; color:var(--sc); letter-spacing:.6px; white-space:nowrap; }
          .tstate::before { content:''; width:5px; height:5px; border-radius:50%; background:currentColor; box-shadow:0 0 6px currentColor; }
          .tvalrow { position:relative; height:30px; margin-top:4px; }
          .tval { position:absolute; left:0; bottom:0; font-family:${SANS}; font-size:23px; color:#e8fffb; line-height:27px; }
          .ttarget { position:absolute; right:0; bottom:3px; font-family:${MONO}; font-size:8px; color:#84b7b2; letter-spacing:.3px; white-space:nowrap; }
          .tbar { position:relative; height:4px; border-radius:2px; background:rgba(251,191,36,.10); margin-top:7px; }
          .tfill { position:absolute; left:0; top:0; height:4px; border-radius:2px; background:var(--sc); opacity:.65; }
          .tdot { position:absolute; top:2px; width:5.2px; height:5.2px; border-radius:50%; background:#fff7d6; box-shadow:0 0 6px #fff7d6; transform:translate(-50%,-50%); }
          .outsep { position:absolute; left:16px; right:16px; top:208px; height:1px; background:rgba(62,233,208,.10); }
          .outside { position:absolute; left:16px; right:16px; top:217px; height:56px; cursor:pointer; }
          .olabel { font-family:${MONO}; font-size:7.7px; color:#84b7b2; letter-spacing:.8px; opacity:.88; }
          .oval { font-family:${SANS}; font-size:21px; color:#e8fffb; line-height:26px; margin-top:3px; }
          .oright { position:absolute; right:0; top:13px; text-align:right; font-family:${MONO}; white-space:nowrap; }
          .odesc { font-size:8.6px; color:#84b7b2; letter-spacing:.8px; }
          .ohum { font-size:7.6px; color:#3c6968; letter-spacing:.6px; margin-top:6px; }

          /* cameras */
          #cameraRows { position:absolute; left:0; right:0; top:77px; }
          .crow { height:44px; display:flex; align-items:center; padding:0 16px; cursor:pointer; border-top:1px solid rgba(62,233,208,.06); }
          .crow:first-child { border-top:none; }
          .crow:hover { background:rgba(56,189,248,.05); }
          .cicon { width:23px; height:18px; flex:none; display:flex; align-items:center; justify-content:center; }
          .cicon svg { width:22px; height:18px; overflow:visible; }
          .cbody { margin-left:8px; min-width:0; }
          .cname { font-family:${SANS}; font-size:10px; color:#e8fffb; opacity:.92; line-height:13px; white-space:nowrap; }
          .cid { font-family:${MONO}; font-size:7px; color:#3c6968; letter-spacing:.4px; line-height:10px; margin-top:2px; }
          .crec { margin-left:auto; display:flex; align-items:center; gap:5px; font-family:${MONO}; font-size:8.2px; font-weight:700; letter-spacing:.8px; color:var(--rc); }
          .crec::before { content:''; width:5px; height:5px; border-radius:50%; background:currentColor; box-shadow:0 0 6px currentColor; }

          /* bottom vitals rack */
          .rack { position:absolute; left:44px; top:728px; width:1912px; height:98px; display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:8px; z-index:3; }
          .vcard { position:relative; border-radius:12px; overflow:hidden; border:1px solid rgba(62,233,208,.18);
            background:
              radial-gradient(130px at 22px 20px, color-mix(in srgb, var(--c) 14%, transparent), transparent),
              linear-gradient(135deg, rgba(9,24,31,.90), rgba(5,14,18,.90));
          }
          .vicon { position:absolute; left:8px; top:9px; width:78px; height:78px; display:flex; align-items:center; justify-content:center; }
          .vsvg { width:74px; height:74px; overflow:visible; filter:drop-shadow(0 0 5px color-mix(in srgb, var(--c) 50%, transparent)); }
          .vsep { position:absolute; left:86px; top:16px; bottom:16px; width:1px; background:rgba(62,233,208,.10); }
          .vbody { position:absolute; left:96px; right:12px; top:10px; bottom:8px; }
          .vhead { height:16px; display:flex; align-items:center; gap:6px; }
          .vdot { width:6px; height:6px; border-radius:50%; background:var(--c); box-shadow:0 0 7px var(--c); flex:none; }
          .vname { font-family:${MONO}; font-size:10.2px; font-weight:700; color:var(--c); letter-spacing:1.3px; }
          .vsub { margin-left:auto; font-family:${MONO}; font-size:7px; color:#84b7b2; letter-spacing:.5px; white-space:nowrap; opacity:.85; }
          .vval { height:27px; margin-top:5px; display:flex; align-items:baseline; gap:2px; font-family:${SANS}; color:var(--c); line-height:27px; white-space:nowrap; }
          .vnum { font-size:22px; font-weight:400; }
          .vunit { font-size:10px; font-weight:700; opacity:.72; margin-left:1px; }
          .vdetail { font-family:${MONO}; font-size:7px; color:#84b7b2; letter-spacing:.3px; margin-top:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; opacity:.9; }
          .vwave { display:block; width:100%; height:22px; margin-top:3px; overflow:visible; }
          .vwave .base { stroke:color-mix(in srgb, var(--c) 12%, transparent); stroke-width:.9; }
          .vwave .wv { fill:none; stroke:var(--c); stroke-width:1.25; stroke-linecap:round; stroke-linejoin:round; filter:drop-shadow(0 0 2px color-mix(in srgb, var(--c) 55%, transparent)); }
          .vwave .wv2 { fill:none; stroke:#60a5fa; stroke-width:1.1; stroke-linecap:round; stroke-linejoin:round; opacity:.55; }

          /* SVG glyph animations */
          .vsvg.cpu .heart { fill:color-mix(in srgb, var(--c) 7%, transparent); stroke:var(--c); stroke-width:1.8; transform-box:fill-box; transform-origin:center; animation:ow-beat 1.2s ease-in-out infinite; animation-duration:var(--beat,1.2s); }
          .vsvg.cpu .pulse { fill:none; stroke:var(--c); stroke-width:1.1; opacity:.75; transform-box:fill-box; transform-origin:center; animation:ow-ring 1.2s ease-out infinite; animation-duration:var(--beat,1.2s); }
          .vsvg.cpu .ecg { fill:none; stroke:#eaffff; stroke-width:1.6; filter:drop-shadow(0 0 2px var(--c)); }
          .vsvg.cpu .dots circle { fill:var(--c); opacity:.55; animation:ow-twinkle 2.2s ease-in-out infinite; }
          .vsvg.cpu .dots circle:nth-child(2n) { animation-delay:.8s; }
          .vsvg.gpu .beam { stroke:#dbeafe; stroke-width:1.7; }
          .vsvg.gpu .prism { fill:color-mix(in srgb, var(--c) 10%, transparent); stroke:#c4b5fd; stroke-width:1.8; filter:drop-shadow(0 0 5px var(--c)); }
          .vsvg.gpu .rays line { stroke:var(--rc); stroke-width:1.6; animation:ow-ray 1.6s ease-in-out infinite; animation-delay:var(--d,0s); }
          .vsvg.gpu .spark { fill:#fff; opacity:.6; animation:ow-twinkle 2s ease-in-out infinite; }
          .vsvg.npu .brain { fill:color-mix(in srgb, var(--c) 8%, transparent); stroke:var(--c); stroke-width:1.8; filter:drop-shadow(0 0 6px color-mix(in srgb, var(--c) 55%, transparent)); animation:ow-breath 2.4s ease-in-out infinite; }
          .vsvg.npu .split { fill:none; stroke:var(--c); stroke-width:1.2; opacity:.6; }
          .vsvg.npu .syn line { stroke:var(--c); stroke-width:.9; opacity:.28; }
          .vsvg.npu .n { fill:var(--c); opacity:.55; animation:ow-neuron 2.6s ease-in-out infinite; animation-delay:var(--d,0s); transform-box:fill-box; transform-origin:center; }
          .vsvg.npu .n.hot { fill:#d9fffb; }
          .vsvg.npu.active .n { animation-duration:.9s; opacity:.95; filter:drop-shadow(0 0 4px var(--c)); }
          .vsvg.npu.active .brain { stroke-width:2; }
          .vsvg.vram .hex { fill:color-mix(in srgb, var(--c) 3.5%, transparent); stroke:var(--c); stroke-width:1; opacity:.32; }
          .vsvg.vram .hex.lit { fill:color-mix(in srgb, var(--c) 18%, transparent); stroke:var(--c); stroke-width:1.4; opacity:.95; animation:ow-hex 2.2s ease-in-out infinite; animation-delay:var(--d,0s); }
          .vsvg.net .node { fill:#04131e; stroke:var(--c); stroke-width:1.6; filter:drop-shadow(0 0 5px var(--c)); }
          .vsvg.net .arc { fill:none; stroke:var(--c); stroke-width:1.1; opacity:.5; animation:ow-twinkle 2.4s ease-in-out infinite; }
          .vsvg.net .lanes path { fill:none; stroke:var(--c); stroke-width:1.1; opacity:.32; }
          .vsvg.net .pkt { fill:var(--c); opacity:.65; animation:ow-twinkle 1.8s ease-in-out infinite; animation-delay:var(--d,0s); }
          .vsvg.net .pkt.hot { fill:#e8ffff; opacity:.95; filter:drop-shadow(0 0 4px var(--c)); }
          .vsvg.disk .platter { fill:color-mix(in srgb, var(--c) 6%, transparent); stroke:var(--c); stroke-width:1.8; filter:drop-shadow(0 0 5px color-mix(in srgb, var(--c) 55%, transparent)); }
          .vsvg.disk .groove { fill:none; stroke:var(--c); stroke-width:1.1; opacity:.45; }
          .vsvg.disk .spin { transform-origin:37px 40px; animation:ow-spin 6s linear infinite; animation-duration:var(--spin,6s); }
          .vsvg.disk .glint { fill:none; stroke:var(--c); stroke-width:5; opacity:.35; stroke-linecap:round; }
          .vsvg.disk .glint.dim { stroke-width:3.2; opacity:.2; }
          .vsvg.disk .spindle { fill:#04131a; stroke:var(--c); stroke-width:1.2; }
          .vsvg.disk .arm { stroke:#ffe4e8; stroke-width:1.6; opacity:.86; }
          .vsvg.disk .armdot { fill:var(--c); } .vsvg.disk .head { fill:#fff; opacity:.9; }
          @keyframes ow-beat { 0%,100%{transform:scale(1);} 10%{transform:scale(1.075);} 20%{transform:scale(.98);} 34%{transform:scale(1);} }
          @keyframes ow-ring { 0%{transform:scale(.86);opacity:.55;} 55%{transform:scale(1.16);opacity:.15;} 100%{transform:scale(1.22);opacity:0;} }
          @keyframes ow-twinkle { 0%,100%{opacity:.3;} 50%{opacity:1;} }
          @keyframes ow-ray { 0%,100%{opacity:.45;} 50%{opacity:1;} }
          @keyframes ow-breath { 0%,100%{opacity:.82;} 50%{opacity:1;} }
          @keyframes ow-neuron { 0%,100%{transform:scale(.85);opacity:.35;} 30%{transform:scale(1.25);opacity:1;} 55%{transform:scale(1);opacity:.7;} }
          @keyframes ow-hex { 0%,100%{opacity:.62;} 50%{opacity:1;} }
          @keyframes ow-spin { to { transform:rotate(360deg); } }
          @media (prefers-reduced-motion: reduce) { .vsvg * { animation:none !important; } }
        </style>
        <div class="viewport" id="viewport">
          <div class="stage" id="stage">
            <div class="frame"></div>
            <div class="hdr">
              <div class="hleft"><span class="d"></span><span>SARR-DEMO</span></div>
              <div class="hpill" id="headerStatus"><i></i><span>ALL SYSTEMS NOMINAL</span></div>
              <div class="hright" id="clockText">UP —</div>
            </div>
            <div class="hrule"></div>

            <div class="panel p-safety">
              <div class="phead"><span class="d" style="background:#3ee9d0;box-shadow:0 0 6px #3ee9d0"></span><span class="t">1ST FLOOR SAFETY</span><span class="s">X-SENSE · LIVE</span></div>
              <div class="psubhead">FIRE / CO / HEAT DETECTORS</div>
              <div class="pdiv"></div>
              <div id="safetyRows"></div>
              <div class="pfoot" id="safetyFooter" style="color:#22c55e"><span class="d"></span><span>ALL DETECTORS NORMAL</span></div>
            </div>

            <div class="panel p-rooms">
              <div class="phead"><span class="d" style="background:#3ee9d0;box-shadow:0 0 6px #3ee9d0"></span><span class="t">ROOMS</span><span class="s">ECOBEE · OCCUPANCY</span></div>
              <div class="psubhead">OCCUPANCY SENSORS</div>
              <div class="pdiv"></div>
              <div id="roomsRows"></div>
              <div class="pfoot" id="roomsFooter" style="color:#22c55e"><span class="d"></span><span>ROOMS CLEAR</span></div>
            </div>

            <div class="panel p-floor pfloor">
              <div class="owbrand">S.A.R.R</div>
              <div class="owsub">1ST FLOOR&nbsp;&nbsp;·&nbsp;&nbsp;LIVE FLOOR PLAN&nbsp;&nbsp;·&nbsp;&nbsp;HOME ASSISTANT</div>
              <div class="fpill live" id="livePill" style="--pc:#22c55e;--pb:rgba(34,197,94,.35);--pbg:rgba(34,197,94,.09)"><i></i><span>LIVE · LOCAL</span></div>
              <div class="fpill status" id="floorStatus"><i></i><span>SYSTEM NORMAL</span></div>
              <div class="tabs" id="tabs"></div>
              <div class="controls"><button class="ctl" id="btnTop">TOP</button><button class="ctl" id="btnReset">RESET</button></div>
              <button class="fan-ctl" id="fanBtn" type="button" aria-pressed="false" aria-label="Living room fan">
                <svg class="fan-ico" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                  <g class="fan-blades">
                    <path d="M16 15.2C15.2 11 13.4 7.4 10.2 5.6C9.2 7 9.8 9.8 11.8 12.2C13 13.7 14.5 14.8 16 15.2Z" opacity=".92"/>
                    <path d="M16 15.2C15.2 11 13.4 7.4 10.2 5.6C9.2 7 9.8 9.8 11.8 12.2C13 13.7 14.5 14.8 16 15.2Z" opacity=".92" transform="rotate(120 16 16)"/>
                    <path d="M16 15.2C15.2 11 13.4 7.4 10.2 5.6C9.2 7 9.8 9.8 11.8 12.2C13 13.7 14.5 14.8 16 15.2Z" opacity=".92" transform="rotate(240 16 16)"/>
                  </g>
                  <circle cx="16" cy="16" r="2.8" fill="#04151a" stroke="currentColor" stroke-width="1.8"/>
                </svg>
                <span>LIVING ROOM FAN</span><span class="fan-state" id="fanState">—</span>
              </button>
              <canvas id="canvas" width="${CW * CDPR}" height="${CH * CDPR}"></canvas>
              <div class="tip" id="tip"></div>
              <div class="chips" id="chips"></div>
              <div class="bypass-tile" id="bypassTile">
                <div class="bp-head"><span class="d"></span><span>ACTIVE BYPASS</span><span class="bp-count" id="bpCount">0</span><button type="button" class="bp-clear" id="bpClear" style="display:none">CLEAR ALL</button></div>
                <div class="bp-empty" id="bpEmpty">CLICK A WINDOW OR DOOR TO BYPASS</div>
                <div class="bp-list" id="bpList"></div>
              </div>
              <div class="floorlegend">
                <span class="lg"><b style="background:#facc15"></b>OPEN / BYPASS</span>
                <span class="lg"><b style="background:#22c55e"></b>CLOSED / OK</span>
                <span class="lg"><b style="background:#ff9f43"></b>SMOKE/CO/HEAT</span>
                <span class="lg"><b style="background:#3ee9d0"></b>MOTION</span>
              </div>
            </div>

            <div class="panel p-climate">
              <div class="phead"><span class="d" style="background:#fbbf24;box-shadow:0 0 6px #fbbf24"></span><span class="t">CLIMATE</span><span class="s">ECOBEE + MET.NO</span></div>
              <div class="psubhead">THERMOSTATS</div>
              <div class="pdiv"></div>
              <div id="climateBody"></div>
            </div>

            <div class="panel p-cameras">
              <div class="phead"><span class="d" style="background:#38bdf8;box-shadow:0 0 6px #38bdf8"></span><span class="t">CAMERAS</span><span class="s">FRIGATE · 5 LIVE</span></div>
              <div class="psubhead">CAMERA STATUS</div>
              <div class="pdiv"></div>
              <div id="cameraRows"></div>
              <div class="pfoot" id="cameraFooter" style="color:#22c55e"><span class="d"></span><span>CAMERAS RECORDING</span></div>
            </div>

            <div class="rack" id="rack"></div>
          </div>
        </div>`;
      this._viewport = this.shadowRoot.getElementById('viewport');
      this._stage = this.shadowRoot.getElementById('stage');
      this._canvas = this.shadowRoot.getElementById('canvas');
      this._ctx = this._canvas.getContext('2d');
      this._tip = this.shadowRoot.getElementById('tip');
      this._tabsEl = this.shadowRoot.getElementById('tabs');
      this._fanBtn = this.shadowRoot.getElementById('fanBtn');
      this._fanStateEl = this.shadowRoot.getElementById('fanState');
      this._chipsEl = this.shadowRoot.getElementById('chips');
      this._bpListEl = this.shadowRoot.getElementById('bpList');
      this._bpCountEl = this.shadowRoot.getElementById('bpCount');
      this._bpClearEl = this.shadowRoot.getElementById('bpClear');
      this._bpEmptyEl = this.shadowRoot.getElementById('bpEmpty');
      this._floorStatusEl = this.shadowRoot.getElementById('floorStatus');
      this._headerStatusEl = this.shadowRoot.getElementById('headerStatus');
      this._clockEl = this.shadowRoot.getElementById('clockText');
      this._safetyRowsEl = this.shadowRoot.getElementById('safetyRows');
      this._safetyFooterEl = this.shadowRoot.getElementById('safetyFooter');
      this._roomsRowsEl = this.shadowRoot.getElementById('roomsRows');
      this._roomsFooterEl = this.shadowRoot.getElementById('roomsFooter');
      this._climateBodyEl = this.shadowRoot.getElementById('climateBody');
      this._cameraRowsEl = this.shadowRoot.getElementById('cameraRows');
      this._cameraFooterEl = this.shadowRoot.getElementById('cameraFooter');
      this._rackEl = this.shadowRoot.getElementById('rack');
      this._tabsEl.innerHTML = Object.entries(FLOORS).map(([id, f]) =>
        `<button class="ow-tab ${id === this._floor ? 'active' : ''}" data-floor="${id}">${f.short}</button>`
      ).join('');
      this._buildRack();
      this._bindUi();
      this._attachPointerEvents();
      this._layout();
      if (this._hass) {
        this._updateVitals();
        this._updatePanels();
        this._updateChrome();
        this._scheduleDraw();
      }
    }

    _layout() {
      if (!this._viewport || !this._stage) return;
      const w = this._viewport.clientWidth || 2000;
      const h = this._viewport.clientHeight || 860;
      const s = Math.min(w / 2000, h / 860);
      const ox = (w - 2000 * s) / 2;
      const oy = (h - 860 * s) / 2;
      this._stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`;
    }

    _bindUi() {
      const root = this.shadowRoot;
      root.addEventListener('click', (ev) => {
        const tab = ev.target.closest('[data-floor]');
        if (tab) {
          this._floor = tab.dataset.floor;
          this._tabsEl.querySelectorAll('.ow-tab').forEach(b => b.classList.toggle('active', b.dataset.floor === this._floor));
          const subEl = this.shadowRoot.querySelector('.owsub');
          const flMeta = FLOORS[this._floor];
          if (subEl && flMeta) subEl.textContent = `${flMeta.long || flMeta.name}  ·  LIVE FLOOR PLAN  ·  HOME ASSISTANT`;
          this._hover = null;
          this._updateChrome();
          this._scheduleDraw();
          return;
        }
        const btn = ev.target.closest('button');
        if (btn && btn.id === 'btnTop') {
          if (this._tilt > 0.2) { this._tilt = 0.04; btn.textContent = '3D'; }
          else { this._tilt = 0.86; btn.textContent = 'TOP'; }
          this._scheduleDraw();
          return;
        }
        if (btn && btn.id === 'btnReset') {
          this._yaw = -0.42; this._tilt = 0.86; this._zoom = 1; this._panX = 0; this._panY = 0;
          this._scheduleDraw();
          return;
        }
        if (btn && btn.id === 'fanBtn') {
          this._toggleFan();
          return;
        }
        if (ev.target.closest('#bpClear')) {
          ev.preventDefault();
          this._clearBypasses();
          return;
        }
        const bp = ev.target.closest('[data-bypass]');
        if (bp) {
          ev.preventDefault();
          this._toggleBypass(bp.dataset.bypass);
          return;
        }
        const ent = ev.target.closest('[data-entity]');
        if (ent && ent.dataset.entity) {
          ev.preventDefault();
          this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: ent.dataset.entity }, bubbles: true, composed: true }));
        }
      }, false);
    }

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

    _lightOn(group) {
      const states = this._hass?.states || {};
      return (group?.lights || []).some(id => states[id]?.state === 'on');
    }

    _lightAvail(group) {
      const states = this._hass?.states || {};
      return (group?.lights || []).some(id => {
        const s = states[id];
        return s && s.state !== 'unavailable' && s.state !== 'unknown';
      });
    }

    _updateFanButton() {
      if (!this._fanBtn || !this._hass) return;
      const s = this._hass.states?.['switch.living_room_living_room_fan_switch'];
      const on = s?.state === 'on';
      const avail = !!s && s.state !== 'unavailable' && s.state !== 'unknown';
      this._fanBtn.classList.toggle('on', on);
      this._fanBtn.classList.toggle('unavailable', !avail);
      this._fanBtn.setAttribute('aria-pressed', String(on));
      this._fanBtn.setAttribute('aria-label', `Living room fan, ${s ? s.state : 'unavailable'}. Click to ${on ? 'turn off' : 'turn on'}.`);
      if (this._fanStateEl) this._fanStateEl.textContent = !avail ? '—' : on ? 'ON' : 'OFF';
    }

    _toggleFan() {
      const s = this._hass?.states?.['switch.living_room_living_room_fan_switch'];
      if (!s || s.state === 'unavailable' || s.state === 'unknown') return;
      const now = Date.now();
      if (now - (this._fanTapAt || 0) < 450) return;
      this._fanTapAt = now;
      this._hass.callService('switch', 'toggle', { entity_id: 'switch.living_room_living_room_fan_switch' });
    }

    _toggleLightGroup(group) {
      if (!group || !this._hass) return;
      const now = Date.now();
      this._lightTapAt = this._lightTapAt || new Map();
      if (now - (this._lightTapAt.get(group.id) || 0) < 500) return;
      if (!this._lightAvail(group)) return;
      this._lightTapAt.set(group.id, now);
      const service = this._lightOn(group) ? 'turn_off' : 'turn_on';
      this._hass.callService('light', service, { entity_id: group.lights });
    }

    _clearBypasses() {
      const states = this._hass?.states || {};
      const active = [...new Set(Object.values(BYPASS_BY_CONTACT).map(b => b.helper).filter(h => states[h]?.state === 'on'))];
      if (!active.length) return;
      this._hass.callService('input_boolean', 'turn_off', { entity_id: active });
    }

    _updateBypassTile() {
      if (!this._bpListEl || !this._hass) return;
      const states = this._hass.states || {};
      const active = [];
      for (const [contact, meta] of Object.entries(BYPASS_BY_CONTACT)) {
        if (states[meta.helper]?.state !== 'on') continue;
        const cs = states[contact];
        active.push({ ...meta, contact, open: cs?.state === 'on', closed: cs?.state === 'off' });
      }
      const sig = active.map(a => `${a.helper}:${a.open ? 1 : a.closed ? 0 : 2}`).join('|');
      if (sig === this._bypassSig) return;
      this._bypassSig = sig;
      this._bpCountEl.textContent = String(active.length);
      this._bpClearEl.style.display = active.length ? '' : 'none';
      this._bpEmptyEl.style.display = active.length ? 'none' : '';
      this._bpListEl.innerHTML = active.map(a => {
        const st = a.open ? 'OPEN' : a.closed ? 'CLOSED' : '—';
        return `<button type="button" class="bp-row" data-bypass="${a.helper}" title="Click to clear bypass">
          <span class="fl">${a.floor}</span><span class="nm">${this._escape(a.label)}</span>
          <span class="st${a.open ? '' : ' closed'}">${st}</span><span class="x">×</span></button>`;
      }).join('');
    }

    _formatNum(v, digits = 1, suffix = '') {
      if (typeof v !== 'number' || !isFinite(v)) return '—';
      return v.toFixed(digits) + suffix;
    }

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
      const up = this._vitals.uptime || '—';
      this._clockEl.textContent = `UP ${up}   •   ${c.date}   ${c.time}`;
    }

    _vitalState(key) {
      const item = VITAL_ITEMS.find(v => v.key === key);
      const st = item ? this._hass?.states?.[item.entity] : null;
      if (!st) return null;
      return st;
    }

    _updateVitals() {
      if (!this._rendered || !this._hass) return;
      const v = {};
      let uptime = '';
      for (const item of VITAL_ITEMS) {
        const st = this._hass.states[item.entity];
        if (st && st.attributes) {
          const a = st.attributes;
          v[item.key] = {
            color: item.color, name: item.name, wave: item.wave,
            display: a.display != null ? String(a.display) : (st.state != null && st.state !== 'unavailable' ? st.state : '—'),
            unit: a.unit != null ? String(a.unit) : '',
            detail: a.detail != null ? String(a.detail) : '',
            sub: a.sub != null ? String(a.sub) : item.sub,
            pct: typeof a.pct === 'number' ? a.pct : parseFloat(a.pct) || 0,
            active: !!a.active,
            rx_ratio: typeof a.rx_ratio === 'number' ? a.rx_ratio : 0.5,
            available: st.state !== 'unavailable',
          };
          if (a.uptime) uptime = a.uptime;
        } else {
          v[item.key] = { color: item.color, name: item.name, wave: item.wave, display: '—', unit: '', detail: 'MQTT VITALS OFFLINE', sub: item.sub, pct: 0, active: false, rx_ratio: 0.5, available: false };
        }
      }
      v.uptime = uptime;
      this._vitals = v;
      // update rack DOM (if built)
      if (this._rackBuilt) {
        for (const item of VITAL_ITEMS) {
          const refs = this._rackRefs[item.key];
          if (!refs) continue;
          const d = v[item.key];
          refs.num.textContent = d.display;
          refs.unit.textContent = d.unit;
          refs.unit.style.display = d.unit ? '' : 'none';
          refs.unit.style.fontSize = d.unit.length > 1 ? '8.6px' : '10px';
          refs.detail.textContent = d.detail;
          refs.sub.textContent = d.sub;
          if (item.key === 'cpu') {
            const dur = Math.max(0.45, 1.55 - Math.min(1, d.pct / 100) * 1.05);
            refs.svg.style.setProperty('--beat', dur.toFixed(2) + 's');
          } else if (item.key === 'npu') {
            refs.svg.classList.toggle('active', !!d.active);
          } else if (item.key === 'vram') {
            const n = Math.max(0, Math.min(12, Math.round(Math.min(100, Math.max(0, d.pct)) / 100 * 12)));
            const litSet = new Set(VRAM_LIT_ORDER.slice(0, n).map(([r, c]) => `${r}-${c}`));
            refs.svg.querySelectorAll('.hex').forEach((hex, i) => {
              const key = `${hex.dataset.row}-${hex.dataset.col}`;
              hex.classList.toggle('lit', litSet.has(key));
              hex.style.setProperty('--d', ((6 + i * 0.23) % 2.0).toFixed(2) + 's');
            });
          } else if (item.key === 'disk') {
            const dur = Math.max(0.7, 7.0 - Math.min(1, d.pct / 100) * 6.2);
            refs.svg.style.setProperty('--spin', dur.toFixed(2) + 's');
          }
        }
      }
      this._updateClock();
    }

    _buildRack() {
      if (!this._rackEl) return;
      this._rackRefs = {};
      this._rackEl.innerHTML = VITAL_ITEMS.map(item => {
        const waveSvg = item.wave === 'net'
          ? `<line class="base" x1="0" y1="12" x2="200" y2="12"/><polyline class="wv" points=""/><polyline class="wv2" points=""/>`
          : `<line class="base" x1="0" y1="12" x2="200" y2="12"/><polyline class="wv" points=""/>`;
        return `<div class="vcard" data-vkey="${item.key}" style="--c:${item.color}">
          <div class="vicon">${iconSvg(item.key, item.color)}</div>
          <div class="vsep"></div>
          <div class="vbody">
            <div class="vhead"><span class="vdot"></span><span class="vname">${item.name}</span><span class="vsub">${item.sub}</span></div>
            <div class="vval"><span class="vnum">—</span><span class="vunit"></span></div>
            <div class="vdetail">MQTT VITALS OFFLINE</div>
            <svg class="vwave" viewBox="0 0 200 24" preserveAspectRatio="none">${waveSvg}</svg>
          </div>
        </div>`;
      }).join('');
      for (const item of VITAL_ITEMS) {
        const card = this._rackEl.querySelector(`[data-vkey="${item.key}"]`);
        this._rackRefs[item.key] = {
          card,
          svg: card.querySelector('.vsvg'),
          num: card.querySelector('.vnum'),
          unit: card.querySelector('.vunit'),
          detail: card.querySelector('.vdetail'),
          sub: card.querySelector('.vsub'),
          wv: card.querySelectorAll('.wv, .wv2'),
        };
      }
      this._rackBuilt = true;
      this._startWaveLoop();
    }

    _panelSignature() {
      const st = this._hass?.states || {};
      const parts = [];
      const add = (id, attrs = false) => {
        const s = st[id];
        parts.push(id + ':' + (s ? `${s.state}|${s.last_changed || ''}|${attrs ? (s.last_updated || '') + JSON.stringify(s.attributes || {}) : ''}` : 'x'));
      };
      SAFETY_ITEMS.forEach(it => it.ids.forEach(id => add(id)));
      ROOM_ITEMS.forEach(([, id]) => add(id));
      add('climate.main_floor', true); add('climate.upstairs_hallway', true); add('weather.home', true);
      CAMERA_ITEMS.forEach(([, id]) => add(id));
      for (const fl of Object.values(FLOORS)) for (const l of fl.locks || []) add(l.entity);
      return parts.join('~');
    }

    _updatePanels() {
      if (!this._rendered || !this._hass) return;
      const sig = this._panelSignature();
      if (sig === this._panelSig) return;
      this._panelSig = sig;
      const st = this._hass.states;

      // safety rows
      let alarms = 0, unknowns = 0;
      this._safetyRowsEl.innerHTML = SAFETY_ITEMS.map(item => {
        const det = this._detStatus(item);
        if (det === 'alarm') alarms++; else if (det === 'unknown') unknowns++;
        const cc = det === 'alarm' ? HUDC.red : det === 'unknown' ? HUDC.grey : item.color;
        const label = det === 'alarm' ? 'ALARM' : det === 'ok' ? 'OK' : '—';
        const sc = det === 'alarm' ? HUDC.red : det === 'ok' ? HUDC.green : HUDC.grey;
        const small = item.sym.length > 1 ? ' small' : '';
        return `<div class="srow" data-entity="${item.ids[0]}">
          <div class="sicon${small}" style="--c:${cc}">${item.sym}</div>
          <div class="sbody"><div class="sname">${this._escape(item.name)}</div><div class="sserial">X-SENSE · ${item.serial}</div></div>
          <div class="sstatus" style="--sc:${sc}">${label}</div>
        </div>`;
      }).join('');
      let foot = 'ALL DETECTORS NORMAL', fcol = HUDC.green;
      if (alarms) { foot = `${alarms} DETECTOR ALARM`; fcol = HUDC.red; }
      else if (unknowns) { foot = `${unknowns} DETECTOR UNKNOWN`; fcol = HUDC.yellow; }
      this._safetyFooterEl.style.color = fcol;
      this._safetyFooterEl.innerHTML = `<span class="d"></span><span>${foot}</span>`;

      // rooms
      let occupied = 0, unknownRooms = 0;
      this._roomsRowsEl.innerHTML = ROOM_ITEMS.map(([name, id]) => {
        const s = st[id];
        const val = s ? s.state : '';
        let lbl = '—', vcol = HUDC.grey, dcol = 'rgba(62,233,208,.35)';
        if (val === 'on') { occupied++; lbl = 'Occupied'; vcol = HUDC.teal; dcol = HUDC.teal; }
        else if (val === 'off') { lbl = 'Clear'; vcol = HUDC.dim; dcol = 'rgba(62,233,208,.55)'; }
        else unknownRooms++;
        return `<div class="rrow" data-entity="${id}"><span class="rdot" style="--dc:${dcol}"></span><span class="rname">${this._escape(name)}</span><span class="rval" style="--vc:${vcol}">${lbl}</span></div>`;
      }).join('');
      let rlbl = `${ROOM_ITEMS.length - occupied} / ${ROOM_ITEMS.length} ROOMS CLEAR`, rcol = occupied ? HUDC.teal : HUDC.green;
      if (unknownRooms === ROOM_ITEMS.length) { rlbl = 'OCCUPANCY OFFLINE'; rcol = HUDC.grey; }
      this._roomsFooterEl.style.color = rcol;
      this._roomsFooterEl.innerHTML = `<span class="d"></span><span>${rlbl}</span>`;

      // climate
      const climates = [
        { cls: 't1', label: '1ST FLOOR · LIVING', id: 'climate.main_floor' },
        { cls: 't2', label: 'UPSTAIRS HALLWAY', id: 'climate.upstairs_hallway' },
      ];
      const thermoHtml = climates.map(c => {
        const s = st[c.id];
        const a = s?.attributes || {};
        const cur = a.current_temperature, tgt = a.temperature;
        const action = String(a.hvac_action || s?.state || '').toLowerCase();
        let tempTxt = '—', targetTxt = 'TARGET —', stateLbl = 'OFFLINE', sc = HUDC.grey, ratio = 0;
        if (s) {
          tempTxt = typeof cur === 'number' ? `${cur.toFixed(1)}°F` : '—';
          targetTxt = typeof tgt === 'number' ? `TARGET ${Math.round(tgt)}°F` : 'TARGET —';
          if (action === 'heating') { stateLbl = 'HEATING'; sc = HUDC.orange; }
          else if (action === 'cooling') { stateLbl = 'COOLING'; sc = HUDC.net; }
          else if (action === 'idle') { stateLbl = 'IDLE'; sc = HUDC.green; }
          else if (s.state === 'off') { stateLbl = 'OFF'; sc = HUDC.grey; }
          else { stateLbl = action ? action.toUpperCase() : '—'; sc = HUDC.dim; }
          ratio = 0.66;
          if (typeof cur === 'number' && typeof tgt === 'number') ratio = Math.max(0.15, Math.min(0.9, 0.5 + (cur - tgt) * 0.06 + 0.16));
        }
        return `<div class="thermo ${c.cls}" data-entity="${c.id}">
          <div class="trow"><span class="tlabel">${c.label}</span><span class="tstate" style="--sc:${sc}">${stateLbl}</span></div>
          <div class="tvalrow"><span class="tval">${tempTxt}</span><span class="ttarget">${targetTxt}</span></div>
          <div class="tbar"><div class="tfill" style="width:${(ratio * 100).toFixed(1)}%;background:${sc}"></div><div class="tdot" style="left:${(ratio * 100).toFixed(1)}%"></div></div>
        </div>`;
      }).join('');
      const ws = st['weather.home'];
      const wa = ws?.attributes || {};
      const wTemp = typeof wa.temperature === 'number' ? `${Math.round(wa.temperature)}°F` : '—';
      const wDesc = ws ? String(ws.state || '').replace(/[-_]/g, ' ').toUpperCase() : 'OFFLINE';
      const wHum = typeof wa.humidity === 'number' ? `HUMIDITY ${Math.round(wa.humidity)}%` : 'HUMIDITY —';
      this._climateBodyEl.innerHTML = `${thermoHtml}<div class="outsep"></div>
        <div class="outside" data-entity="weather.home"><div class="olabel">OUTSIDE</div><div class="oval">${wTemp}</div>
        <div class="oright"><div class="odesc">${wDesc}</div><div class="ohum">${wHum}</div></div></div>`;

      // cameras
      let recs = 0;
      this._cameraRowsEl.innerHTML = CAMERA_ITEMS.map(([name, id, cid]) => {
        const s = st[id];
        let lbl = '—', rc = HUDC.grey;
        if (s) {
          if (s.state === 'recording') { lbl = 'REC'; rc = HUDC.green; recs++; }
          else if (s.state === 'streaming' || s.state === 'idle') { lbl = s.state.toUpperCase().slice(0, 3); rc = HUDC.teal; }
          else { lbl = 'N/A'; rc = HUDC.grey; }
        }
        const camSvg = `<svg viewBox="0 0 24 20"><rect x="2" y="4" width="13" height="11" rx="2" fill="#04131e" stroke="#38bdf8" stroke-width="1.4"/><path d="M15 9 L21 5 L21 15 L15 11 Z" fill="rgba(56,189,248,.85)"/><circle cx="6" cy="9.5" r="1.3" fill="#22c55e"/></svg>`;
        return `<div class="crow" data-entity="${id}">
          <div class="cicon">${camSvg}</div>
          <div class="cbody"><div class="cname">${this._escape(name)}</div><div class="cid">${cid}</div></div>
          <div class="crec" style="--rc:${rc}">${lbl}</div>
        </div>`;
      }).join('');
      this._cameraFooterEl.style.color = recs === CAMERA_ITEMS.length ? HUDC.green : HUDC.teal;
      this._cameraFooterEl.innerHTML = `<span class="d"></span><span>${recs} / ${CAMERA_ITEMS.length} CAMERAS RECORDING</span>`;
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
          if (ids.some(id => states[id]?.state === 'on')) alarms++;
        }
      }
      return alarms;
    }

    _updateChrome() {
      if (!this._rendered || !this._hass) return;
      const states = this._hass.states;
      // header global status
      let alarms = this._allDetectorAlarms();
      let anyOpen = false, anyLeft = false;
      for (const [fid, fl] of Object.entries(FLOORS)) {
        for (const c of fl.contacts || []) {
          const s = states[c.entity];
          if (s?.state === 'on') {
            anyOpen = true;
            const mins = s.last_changed ? (Date.now() - new Date(s.last_changed).getTime()) / 60000 : 0;
            if (mins >= 2) anyLeft = true;
          }
        }
        for (const l of fl.locks || []) {
          const s = states[l.entity];
          if (s && s.state !== 'locked') anyOpen = true;
        }
      }
      const lockUnlocked = this._lockStatus() === 'unlocked';
      const peak = Math.max(this._vitals.cpu?.pct || 0, this._vitals.gpu?.pct || 0, this._vitals.npu?.active ? (this._vitals.npu?.pct || 0) : 0);
      let hdrText = 'ALL SYSTEMS NOMINAL', hdrColor = HUDC.green;
      if (alarms > 0) { hdrText = 'HOME ALARM'; hdrColor = HUDC.red; }
      else if (anyOpen || lockUnlocked) { hdrText = 'HOME ATTENTION'; hdrColor = HUDC.yellow; }
      else if (peak >= 55 || this._vitals.npu?.active) { hdrText = 'ACTIVE COMPUTE'; hdrColor = HUDC.teal; }
      this._headerStatusEl.innerHTML = `<i></i><span>${hdrText}</span>`;
      this._headerStatusEl.style.setProperty('--pc', hdrColor);
      this._headerStatusEl.style.setProperty('--pb', rgbaHex(hdrColor, 0.42));
      this._headerStatusEl.style.setProperty('--pbg', rgbaHex(hdrColor, 0.10));

      // floor status + chips from current floor
      const floor = FLOORS[this._floor];
      const info = this._stateForFloor();
      const allOpen = info.contacts.filter(c => c.open);
      let fText = 'SYSTEM NORMAL', fColor = HUDC.green;
      if (info.alerts > 0) { fText = 'ALARM'; fColor = HUDC.red; }
      else if (allOpen.some(c => c.leftOpen)) { fText = 'ALERT'; fColor = HUDC.red; }
      else if (info.warns > 0) { fText = 'ATTENTION'; fColor = HUDC.yellow; }
      this._floorStatusEl.innerHTML = `<i></i><span>${fText}</span>`;
      this._floorStatusEl.style.setProperty('--pc', fColor);
      this._floorStatusEl.style.setProperty('--pb', rgbaHex(fColor, 0.28));
      this._floorStatusEl.style.setProperty('--pbg', rgbaHex(fColor, 0.07));

      const chips = [];
      const doors = (floor.contacts || []).filter(c => c.kind === 'door' && c.summary !== false);
      const windows = (floor.contacts || []).filter(c => c.kind === 'window');
      if (doors.length) {
        const doorIds = new Set(doors.map(d => d.entity));
        const openDoors = info.contacts.filter(x => doorIds.has(x.entity) && x.open);
        const left = info.contacts.some(x => doorIds.has(x.entity) && x.leftOpen);
        let dtxt = `DOORS ${doors.length - openDoors.length}/${doors.length} CLOSED`;
        if (openDoors.length) dtxt += ` · ${openDoors.map(x => x.name).join(', ').toUpperCase()} OPEN`;
        chips.push({ c: left ? HUDC.red : openDoors.length ? HUDC.yellow : HUDC.green, text: dtxt });
      }
      if (windows.length) {
        const left = info.contacts.some(x => x.kind === 'window' && x.leftOpen);
        const openCnt = info.contacts.filter(x => x.kind === 'window' && x.open).length;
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
      this._chipsEl.innerHTML = chips.map(ch => `<div class="chip" style="--cc:${ch.c}"><i></i>${this._escape(ch.text)}</div>`).join('');
      this._updateBypassTile();
      this._updateFanButton();
      this._updateClock();
    }

    _startWaveLoop() {
      if (this._waveRaf || !this._rendered) return;
      const loop = (ts) => {
        if (!this.isConnected) { this._waveRaf = null; return; }
        if (ts - this._waveLast >= 55) {
          this._waveLast = ts;
          this._updateWaves(ts / 1000);
        }
        this._waveRaf = requestAnimationFrame(loop);
      };
      this._waveRaf = requestAnimationFrame(loop);
    }

    _wavePoints(kind, t, d) {
      const n = 64, W = 200, H = 24, mid = 12;
      const load = Math.max(0, Math.min(1, (d.pct || 0) / 100));
      const pts = [];
      const g = (x, mu, sg) => Math.exp(-((x - mu) ** 2) / (2 * sg * sg));
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        let v = 0;
        if (kind === 'ecg') {
          const off = t * (0.55 + 1.1 * load);
          const ph = ((u * 3.0 - off) % 1 + 1) % 1;
          const amp = 0.62 + 0.38 * Math.min(1, load * 1.5);
          v = (0.11 * g(ph, 0.18, 0.035) - 0.26 * g(ph, 0.36, 0.018) + 1.02 * g(ph, 0.395, 0.010) - 0.40 * g(ph, 0.43, 0.016) + 0.26 * g(ph, 0.63, 0.055)) * amp;
          v *= 0.42;
        } else if (kind === 'gpu') {
          const amp = 0.25 + 0.56 * load, sp = t * (1.2 + 2 * load);
          v = (0.42 * Math.sin(u * 14 - sp) + 0.24 * Math.sin(u * 27 - sp * 1.6 + 0.7) + 0.11 * Math.sin(u * 43 - sp * 2.3)) * amp * 0.82;
        } else if (kind === 'npu') {
          const active = d.active || load > 0.01;
          if (active) {
            const off = t * (0.35 + 1.8);
            const uu = ((u * 1.3 - off) % 1 + 1) % 1;
            const L = Math.min(1, Math.max(load, d.active ? 0.45 : 0));
            v = 0.04 * Math.sin(u * 18 - t * 5);
            for (const [c0, a0] of [[0.2, 0.55], [0.42, 0.85], [0.60, 0.45], [0.80, 0.70]]) {
              v += a0 * g(uu, c0, 0.022) * (0.35 + 0.65 * L) - a0 * 0.35 * g(uu, c0 + 0.035, 0.020) * (0.35 + 0.65 * L);
            }
            v *= 0.72;
          } else {
            v = 0.05 * Math.sin(u * 12 - t * 1.4) * g(((u * 2 - t * 0.3) % 1 + 1) % 1, 0.5, 0.05) * 0.9;
          }
        } else if (kind === 'vram') {
          const amp = 0.42 + 0.45 * load, off = t * (0.55 + 0.5 * load);
          const ph = ((u * 2.6 - off) % 1 + 1) % 1;
          v = (0.52 * g(ph, 0.28, 0.10) + 0.18 * g(ph, 0.62, 0.09) - 0.15) * amp * 0.88;
        } else if (kind === 'net') {
          const amp = 0.25 + 0.65 * load, sp = t * (1.6 + 4.5 * load);
          v = (0.32 * Math.sin(u * 45 - sp) + 0.18 * Math.sin(u * 79 + sp * 0.7 + 1) + 0.12 * Math.sin(u * 19 - sp * 0.4)) * amp * 0.68;
        } else {
          const amp = 0.22 + 0.68 * load, sp = t * (0.8 + 2.8 * load);
          const ph = ((u * 2.5 - sp) % 1 + 1) % 1;
          v = 0.025 * Math.sin(u * 12 - t * 1.7);
          if (load > 0.03) {
            v += 0.42 * g(ph, 0.23, 0.014) * amp - 0.14 * g(ph, 0.26, 0.012) * amp + 0.26 * g(ph, 0.64, 0.011) * amp;
          }
          v *= 0.6;
        }
        const y = mid - v * 20;
        pts.push(`${(u * W).toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(' ');
    }

    _updateWaves(t) {
      if (!this._rackBuilt || !this._vitals) return;
      for (const item of VITAL_ITEMS) {
        const d = this._vitals[item.key];
        const refs = this._rackRefs[item.key];
        if (!d || !refs) continue;
        if (item.wave === 'net') {
          const pts = this._wavePoints('net', t, d);
          refs.wv[0].setAttribute('points', pts);
          const load = Math.max(0, Math.min(1, (d.pct || 0) / 100));
          const amp = 0.25 + 0.65 * load;
          const sp = t * (1.6 + 4.5 * load);
          const rx = d.rx_ratio || 0.5;
          const pts2 = [];
          for (let i = 0; i <= 64; i++) {
            const u = i / 64;
            const v = (0.32 * Math.sin(u * 45 + sp) + 0.18 * Math.sin(u * 79 - sp * 0.7 + 2) + 0.12 * Math.sin(u * 19 + sp * 0.4)) * amp * (0.55 + 0.45 * (1 - rx)) * 0.5;
            pts2.push(`${(u * 200).toFixed(1)},${(12 + v * 20).toFixed(1)}`);
          }
          refs.wv[1].setAttribute('points', pts2.join(' '));
        } else {
          refs.wv[0].setAttribute('points', this._wavePoints(item.wave, t, d));
        }
      }
    }

    _escape(s) { return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }

    _attachPointerEvents() {
      const c = this._canvas;
      let pinchDist = null;
      const getPos = (ev) => {
        const r = c.getBoundingClientRect();
        return { x: (ev.clientX - r.left) / Math.max(1, r.width) * CW, y: (ev.clientY - r.top) / Math.max(1, r.height) * CH };
      };
      c.addEventListener('pointerdown', (ev) => {
        c.setPointerCapture(ev.pointerId);
        this._dragging = true; this._moved = 0;
        this._lastPointer = { x: ev.clientX, y: ev.clientY, button: ev.button };
        this._tip.style.display = 'none';
      });
      c.addEventListener('pointermove', (ev) => {
        const r = c.getBoundingClientRect();
        const pos = getPos(ev);
        const px = pos.x, py = pos.y;
        if (this._dragging && this._lastPointer) {
          const dx = (ev.clientX - this._lastPointer.x) / Math.max(1, r.width) * CW;
          const dy = (ev.clientY - this._lastPointer.y) / Math.max(1, r.height) * CH;
          this._moved += Math.abs(dx) + Math.abs(dy);
          this._lastPointer.x = ev.clientX; this._lastPointer.y = ev.clientY;
          if (ev.shiftKey || ev.buttons === 2 || this._lastPointer.button === 2) {
            this._panX += dx; this._panY += dy;
          } else if (this._tilt <= 0.2) {
            this._panX += dx; this._panY += dy;
          } else {
            this._yaw += dx * 0.008;
            this._tilt = Math.max(0.04, Math.min(1.12, this._tilt - dy * 0.006));
          }
          this._scheduleDraw();
          return;
        }
        // hover marker
        let hit = null;
        for (const m of this._markers) {
          const d = Math.hypot(px - m.sx, py - m.sy);
          if (d < (m.hitRadius || 16)) { hit = m; break; }
        }
        if ((hit && hit !== this._hover) || (!hit && this._hover)) {
          this._hover = hit || null;
          this._scheduleDraw();
        }
        if (hit) {
          this._showTip(px, py, hit);
        } else {
          this._tip.style.display = 'none';
        }
      });
      const endDrag = (ev) => {
        if (!this._dragging) return;
        this._dragging = false;
        if (this._moved < 5 && this._hover) {
          const h = this._hover;
          if (h.type === 'contact' && h.bypassEntity) {
            this._toggleBypass(h.bypassEntity);
          } else if (h.type === 'light' && h.groupId) {
            this._toggleLightGroup(LIGHT_GROUPS.find(g => g.id === h.groupId));
          } else if (h.entity) {
            this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: h.entity }, bubbles: true, composed: true }));
          }
        }
        this._lastPointer = null;
      };
      c.addEventListener('pointerup', endDrag);
      c.addEventListener('pointercancel', endDrag);
      c.addEventListener('pointerleave', () => { if (!this._dragging) { this._hover = null; this._tip.style.display = 'none'; this._scheduleDraw(); } });
      c.addEventListener('contextmenu', (ev) => ev.preventDefault());
      c.addEventListener('wheel', (ev) => {
        ev.preventDefault();
        this._zoom = Math.max(0.55, Math.min(2.8, this._zoom * (ev.deltaY < 0 ? 1.1 : 0.9)));
        this._scheduleDraw();
      }, { passive: false });
      c.addEventListener('touchmove', (ev) => {
        if (ev.touches.length === 2) {
          ev.preventDefault();
          const d = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY);
          if (pinchDist) { this._zoom = Math.max(0.55, Math.min(2.8, this._zoom * (d / pinchDist))); this._scheduleDraw(); }
          pinchDist = d;
        }
      }, { passive: false });
      c.addEventListener('touchend', () => { pinchDist = null; });
    }

    _showTip(px, py, m) {
      if (!this._tip) return;
      if (m.type === 'light') {
        const on = this._lightOn(m), avail = this._lightAvail(m);
        const stateText = !avail ? 'Unavailable' : on ? 'On' : 'Off';
        const extra = !avail ? 'Switch unavailable' : (on ? 'Click to turn off' : 'Click to turn on') + (m.lights?.length > 1 ? ` (${m.lights.length} lights)` : '');
        this._tip.innerHTML = `<b>${this._escape(m.name)}</b>${this._escape(stateText)}<small>${this._escape(extra)}</small>`;
        this._tip.style.display = 'block';
        const tw = 210;
        let left = px + 14;
        if (left + tw > CW - 8) left = px - tw - 12;
        let top = Math.max(8, Math.min(CH - 78, py - 12));
        this._tip.style.left = left + 'px';
        this._tip.style.top = top + 'px';
        return;
      }
      const st = this._hass?.states?.[m.entity];
      const name = st?.attributes?.friendly_name || m.name || m.entity;
      const stateText = st ? this._formatState(st) : 'State unavailable';
      this._tip.innerHTML = `<b>${this._escape(name)}</b>${this._escape(stateText)}<small>${this._escape(this._extra(m))}</small>`;
      this._tip.style.display = 'block';
      const tw = 210;
      let left = px + 14;
      if (left + tw > CW - 8) left = px - tw - 12;
      let top = py - 12;
      top = Math.max(8, Math.min(CH - 78, top));
      this._tip.style.left = left + 'px';
      this._tip.style.top = top + 'px';
    }

    _extra(m) {
      const st = this._hass?.states?.[m.entity];
      if (!st) return '';
      const out = [];
      if (m.type === 'contact') {
        if (st.state === 'on' && st.last_changed) {
          const mins = (Date.now() - new Date(st.last_changed).getTime()) / 60000;
          out.push(mins >= 1 ? `Open ${Math.floor(mins)} min` : 'Just opened');
        } else if (st.state === 'off') out.push('Closed');
        if (m.bypassed) out.push('BYPASSED');
        if (m.bypassEntity) out.push(m.bypassed ? 'Click to un-bypass' : 'Click to bypass');
      } else if (m.type === 'detector') out.push(m.label || 'Detector');
      else if (m.type === 'lock') out.push(st.state === 'locked' ? 'Locked' : 'Unlocked');
      return out.join(' • ');
    }

    _formatState(st) {
      const dc = st.attributes?.device_class;
      if (st.state === 'on') {
        if (dc === 'door') return 'Open';
        if (dc === 'window') return 'Open';
        if (dc === 'smoke') return 'SMOKE ALARM';
        if (dc === 'carbon_monoxide') return 'CO ALARM';
        if (dc === 'heat') return 'HEAT ALARM';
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
            if (bypassed) {
              color = COLORS.yellow; status = 'bypassed';
            } else {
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
        let st = hass.states[m.entity];
        let alarm = false, unavailable = false;
        for (const id of ids) {
          const s = hass.states[id];
          if (s?.state === 'on') alarm = true;
          if (s?.state === 'unavailable' || s?.state === 'unknown') unavailable = true;
        }
        let active = false;
        if (m.type === 'motion') active = st?.state === 'on';
        const base = COLORS[m.type] || COLORS.smoke;
        const color = alarm ? COLORS.red : unavailable ? '#7b8c90' : base;
        if (alarm) result.alerts++;
        if (active) result.warns++;
        if (alarm) result.openDetectors++;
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

    _updateHud() {
      if (!this._rendered || !this._hass) return;
      const floor = FLOORS[this._floor];
      const info = this._stateForFloor();
      const allOpen = info.contacts.filter(c => c.open);
      const activeDet = info.detectors.filter(d => d.alarm || d.active);
      let cls = 'status', text = 'SYSTEM NORMAL';
      if (info.alerts > 0) { cls += ' alert'; text = 'ALARM'; }
      else if (allOpen.some(c => c.leftOpen)) { cls += ' alert'; text = 'ALERT'; }
      else if (info.warns > 0) { cls += ' warn'; text = 'ATTENTION'; }
      this._statusEl.className = cls;
      this._statusText.textContent = text;
      const chips = [];
      const doors = (floor.contacts || []).filter(c => c.kind === 'door' && c.summary !== false);
      const windows = (floor.contacts || []).filter(c => c.kind === 'window');
      if (doors.length) {
        const doorIds = new Set(doors.map(d => d.entity));
        const openDoors = info.contacts.filter(x => doorIds.has(x.entity) && x.open);
        const left = info.contacts.some(x => doorIds.has(x.entity) && x.leftOpen);
        let dtxt = `Doors ${doors.length - openDoors.length}/${doors.length} closed`;
        if (openDoors.length) dtxt += ` · ${openDoors.map(x => x.name).join(', ')} open`;
        chips.push({ c: left ? COLORS.red : openDoors.length ? COLORS.yellow : COLORS.green, text: dtxt });
      }
      if (windows.length) chips.push({ c: info.contacts.some(x => x.kind === 'window' && x.leftOpen) ? COLORS.red : info.contacts.some(x => x.kind === 'window' && x.open) ? COLORS.yellow : COLORS.green, text: `Windows ${windows.length - info.contacts.filter(x => x.kind === 'window' && x.open).length}/${windows.length} closed` });
      if (info.detectors.length) chips.push({ c: info.alerts ? COLORS.red : COLORS.green, text: info.alerts ? `${info.alerts} detector alarm` : `Detectors OK (${info.detectors.length})` });
      if (info.locks.length) {
        const unlocked = info.locks.filter(l => l.state && l.state.state !== 'locked').length;
        chips.push({ c: unlocked ? COLORS.yellow : COLORS.green, text: unlocked ? 'Lock unlocked' : 'Back door locked' });
      }
      if (!chips.length) chips.push({ c: '#8aa7ad', text: 'No sensors mapped on this floor' });
      this._summaryEl.innerHTML = chips.map(ch => `<div class="chip"><i style="--c:${ch.c}"></i>${this._escape(ch.text)}</div>`).join('');
    }

    _escape(s) { return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }

    _scheduleDraw() {
      if (this._raf) return;
      this._raf = requestAnimationFrame((t) => {
        this._raf = null;
        this._draw(t);
      });
    }

    _startPulseIfNeeded() {
      if (this._pulseRaf) return;
      const tick = () => {
        if (!this.isConnected) return;
        const info = this._stateForFloor();
        const needPulse = info.alerts > 0 || info.warns > 0 || this._dragging;
        if (needPulse) {
          this._draw(performance.now());
          this._pulseRaf = requestAnimationFrame(tick);
        } else {
          this._pulseRaf = null;
        }
      };
      this._pulseRaf = requestAnimationFrame(tick);
    }

    _draw(now = performance.now()) {
      if (!this._canvas || !this._ctx) return;
      const canvas = this._canvas;
      const ctx = this._ctx;
      if (canvas.width !== CW * CDPR || canvas.height !== CH * CDPR) {
        canvas.width = CW * CDPR;
        canvas.height = CH * CDPR;
      }
      ctx.setTransform(CDPR, 0, 0, CDPR, 0, 0);
      ctx.clearRect(0, 0, CW, CH);
      const floor = FLOORS[this._floor];
      const info = this._stateForFloor();
      this._startPulseIfNeeded();

      // design coordinates: x east, y south (image y)
      const cx0 = (floor.center && floor.center[0]) || 347;
      const cz0 = (floor.center && floor.center[1]) || 715;
      const cosY = Math.cos(this._yaw), sinY = Math.sin(this._yaw);
      const ground = 1 - 0.36 * this._tilt;
      const vert = 0.62 * this._tilt;
      const scale = Math.min(CW / 470, CH / 550) * this._zoom;
      const ox = CW / 2 + this._panX;
      const oy = CH / 2 + 8 + this._panY;
      const H = 25;
      const project = (x, z, y = 0) => {
        const dx = x - cx0, dz = z - cz0;
        const rx = dx * cosY - dz * sinY;
        const rz = dx * sinY + dz * cosY;
        return { x: ox + rx * scale, y: oy + (rz * ground - y * vert) * scale, depth: rz - y * 0.08 };
      };
      const points = (arr, y = 0) => arr.map(([x, z]) => project(x, z, y));

      // ambient glow
      const glow = ctx.createRadialGradient(ox, oy, 10, ox, oy, Math.max(CW, CH) * 0.55);
      glow.addColorStop(0, 'rgba(28,135,120,.20)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, CW, CH);

      // floor slab
      let outlinePts = points(floor.outline, 0);
      ctx.beginPath();
      outlinePts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath();
      const floorGrad = ctx.createLinearGradient(0, oy - 220 * scale, 0, oy + 260 * scale);
      floorGrad.addColorStop(0, '#15324b');
      floorGrad.addColorStop(1, '#0b1f2c');
      ctx.fillStyle = floorGrad;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(64,226,238,.82)';
      ctx.shadowColor = 'rgba(45,220,235,.55)';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // floor grid subtle
      ctx.save();
      ctx.beginPath();
      outlinePts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath(); ctx.clip();
      ctx.strokeStyle = 'rgba(80,200,220,.07)'; ctx.lineWidth = 1;
      for (let x = 150; x <= 540; x += 25) {
        const a = project(x, 420), b = project(x, 1010);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      for (let z = 420; z <= 1010; z += 25) {
        const a = project(150, z), b = project(540, z);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.restore();

      // collect wall segments from outline + interior walls
      const wallSegs = [];
      for (let i = 0; i < floor.outline.length; i++) {
        const a = floor.outline[i], b = floor.outline[(i + 1) % floor.outline.length];
        wallSegs.push([a[0], a[1], b[0], b[1], 'outer']);
      }
      for (const w of floor.walls || []) wallSegs.push([w[0], w[1], w[2], w[3], 'inner']);

      // build faces for painter sort
      const faces = [];
      for (const [x1, z1, x2, z2, kind] of wallSegs) {
        const p1 = project(x1, z1, 0), p2 = project(x2, z2, 0);
        const t1 = project(x1, z1, H), t2 = project(x2, z2, H);
        const depth = (p1.depth + p2.depth) / 2;
        faces.push({ pts: [p1, p2, t2, t1], depth, kind, x1, z1, x2, z2 });
      }
      faces.sort((a, b) => a.depth - b.depth);
      for (const f of faces) {
        ctx.beginPath();
        f.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
        ctx.closePath();
        const g = ctx.createLinearGradient(f.pts[0].x, f.pts[0].y, f.pts[2].x, f.pts[2].y);
        if (f.kind === 'outer') { g.addColorStop(0, 'rgba(22,78,101,.88)'); g.addColorStop(1, 'rgba(8,32,47,.94)'); }
        else { g.addColorStop(0, 'rgba(21,71,91,.62)'); g.addColorStop(1, 'rgba(8,29,42,.72)'); }
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = f.kind === 'outer' ? 'rgba(72,225,239,.72)' : 'rgba(67,188,206,.42)';
        ctx.lineWidth = f.kind === 'outer' ? 1.3 : 1;
        ctx.stroke();
        // top edge highlight
        ctx.beginPath(); ctx.moveTo(f.pts[3].x, f.pts[3].y); ctx.lineTo(f.pts[2].x, f.pts[2].y);
        ctx.strokeStyle = f.kind === 'outer' ? 'rgba(134,252,255,.9)' : 'rgba(100,225,235,.45)';
        ctx.lineWidth = f.kind === 'outer' ? 1.6 : 1;
        ctx.stroke();
      }

      // stairs
      ctx.strokeStyle = 'rgba(83,211,229,.38)'; ctx.lineWidth = 1.2;
      for (const s of floor.stairs || []) {
        const a = project(s[0], s[1], 0.5), b = project(s[2], s[3], 0.5);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }

      // static architectural windows whose positions come from the app's floor plan
      // (these rooms have no X-Sense contact sensor mapped in Home Assistant yet)
      for (const wdw of floor.decor || []) {
        const a = project(wdw[0], wdw[1], 5.5), b = project(wdw[2], wdw[3], 5.5);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.shadowColor = '#35e6ff'; ctx.shadowBlur = 9;
        ctx.strokeStyle = 'rgba(53,230,255,.72)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(225,255,252,.8)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.restore();
      }

      // room labels
      ctx.save();
      ctx.font = '600 10px Roboto, Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const l of floor.labels || []) {
        const p = project(l.x, l.y, 1);
        ctx.fillStyle = 'rgba(196,247,243,.42)';
        ctx.fillText(l.text.toUpperCase(), p.x, p.y);
      }
      ctx.restore();

      // marker store for hit testing
      this._markers = [];

      // contacts: bars along walls
      const markerList = [];
      for (const c of info.contacts) {
        const p = project(c.x, c.y, 7);
        markerList.push({ ...c, sx: p.x, sy: p.y, depth: p.depth, hitRadius: 17 });
        const rad = (c.angle || 0) * Math.PI / 180;
        const dx = Math.cos(rad) * c.len / 2, dz = Math.sin(rad) * c.len / 2;
        const a = project(c.x - dx, c.y - dz, 5.5);
        const b = project(c.x + dx, c.y + dz, 5.5);
        const pulse = c.leftOpen ? 0.65 + 0.35 * Math.sin(now / 260) : 1;
        const isDoor = c.kind === 'door';
        ctx.save();
        if (isDoor) {
          // Architectural door-swing arc on the floor so doors are unmistakable.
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
            const qx = hx + Math.cos(t) * leaf.x + Math.sin(t) * iv.x;
            const qz = hz + Math.cos(t) * leaf.z + Math.sin(t) * iv.z;
            const q = project(qx, qz, 1.2);
            if (k === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
          }
          ctx.strokeStyle = c.color; ctx.globalAlpha = 0.74; ctx.lineWidth = 1.8; ctx.stroke();
          const hp = project(hx, hz, 1.2), ep = project(hx + iv.x, hz + iv.z, 1.2);
          ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.lineTo(ep.x, ep.y);
          ctx.globalAlpha = 0.86; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.lineCap = 'round';
        ctx.shadowColor = c.color; ctx.shadowBlur = c.status === 'closed' ? 7 : 16 * pulse;
        ctx.strokeStyle = c.color; ctx.globalAlpha = c.leftOpen ? 0.65 + 0.35 * pulse : 0.95;
        ctx.lineWidth = isDoor ? Math.max(6.5, 8.5 * Math.min(1.3, scale)) : Math.max(4.5, 6 * Math.min(1.3, scale));
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(235,255,255,.9)'; ctx.lineWidth = isDoor ? 2.1 : 1.5;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (!isDoor) {
          // Double-pane window tick marks
          const nx = -(b.y - a.y), ny = b.x - a.x;
          const nm = Math.hypot(nx, ny) || 1;
          const ox = nx / nm * 2.8, oy = ny / nm * 2.8;
          ctx.strokeStyle = 'rgba(220,255,250,.72)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x + ox, a.y + oy); ctx.lineTo(b.x + ox, b.y + oy);
          ctx.moveTo(a.x - ox, a.y - oy); ctx.lineTo(b.x - ox, b.y - oy); ctx.stroke();
        }
        // state dot (door gets a subtle D mark)
        ctx.beginPath(); ctx.arc(p.x, p.y, isDoor ? 5.3 : 3.3, 0, Math.PI * 2);
        ctx.fillStyle = c.color; ctx.shadowColor = c.color; ctx.shadowBlur = 10 * pulse; ctx.fill();
        ctx.shadowBlur = 0;
        if (isDoor) {
          ctx.fillStyle = 'rgba(2,24,18,.92)';
          ctx.font = '800 7px Roboto, Arial, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('D', p.x, p.y + 0.3);
        }
        if (c.bypassed) {
          ctx.beginPath(); ctx.arc(p.x, p.y, isDoor ? 10.5 : 8.4, 0, Math.PI * 2);
          ctx.strokeStyle = HUDC.yellow; ctx.lineWidth = 1.6; ctx.setLineDash([2.4, 2.2]);
          ctx.shadowColor = HUDC.yellow; ctx.shadowBlur = 6; ctx.stroke();
          ctx.setLineDash([]); ctx.shadowBlur = 0;
        }
        ctx.restore();
      }

      // detectors & motion
      for (const d of info.detectors) {
        const p = project(d.x, d.y, 8);
        const isMotion = d.kind === 'motion';
        const pulse = d.alarm || d.active ? 0.7 + 0.3 * Math.sin(now / 220) : 1;
        const radius = isMotion ? 11 : 10.5;
        markerList.push({ ...d, sx: p.x, sy: p.y, depth: p.depth, hitRadius: 20 });
        ctx.save();
        const glowRadius = radius * (d.alarm ? 2.2 : 1.65) * pulse;
        const grd = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, glowRadius);
        grd.addColorStop(0, d.color + 'aa');
        grd.addColorStop(0.5, d.color + '33');
        grd.addColorStop(1, 'transparent');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(4,22,25,.9)'; ctx.fill();
        ctx.lineWidth = 2.2; ctx.strokeStyle = d.color; ctx.stroke();
        ctx.fillStyle = d.color;
        ctx.font = '800 8.5px Roboto, Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const sym = d.kind === 'smoke' ? 'S' : d.kind === 'co' ? 'CO' : d.kind === 'heat' ? 'H' : d.kind === 'combo' ? 'SC' : 'M';
        ctx.fillText(sym, p.x, p.y + 0.5);
        if (d.alarm) {
          ctx.beginPath(); ctx.arc(p.x, p.y, radius + 4 + 3 * Math.sin(now / 180), 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(239,68,68,.8)'; ctx.lineWidth = 1.5; ctx.stroke();
        }
        ctx.restore();
      }

      // room light groups (click to toggle)
      for (const g of LIGHT_GROUPS.filter((item) => item.floor === this._floor)) {
        const p = project(g.x, g.y, 8);
        const on = this._lightOn(g), avail = this._lightAvail(g);
        markerList.push({ type: 'light', groupId: g.id, entity: g.lights[0], name: g.name, lights: g.lights,
          sx: p.x, sy: p.y, depth: p.depth, hitRadius: 20, color: on ? '#fbbf24' : '#7e9a9f', on, avail });
        ctx.save();
        const color = !avail ? '#6f8589' : on ? '#fbbf24' : '#8aa7ad';
        if (on) {
          const halo = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 28);
          halo.addColorStop(0, 'rgba(251,191,36,.38)');
          halo.addColorStop(0.55, 'rgba(251,191,36,.13)');
          halo.addColorStop(1, 'rgba(251,191,36,0)');
          ctx.fillStyle = halo;
          ctx.beginPath(); ctx.arc(p.x, p.y, 28, 0, Math.PI * 2); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, 10.5, 0, Math.PI * 2);
        ctx.fillStyle = on ? 'rgba(38,28,7,.94)' : 'rgba(4,22,25,.92)'; ctx.fill();
        ctx.lineWidth = on ? 2.4 : 1.9;
        ctx.strokeStyle = color;
        ctx.shadowColor = color; ctx.shadowBlur = on ? 12 : 4; ctx.stroke();
        ctx.shadowBlur = 0;
        // bulb glyph
        ctx.beginPath(); ctx.arc(p.x, p.y - 1.6, 3.8, 0, Math.PI * 2);
        if (on) { ctx.fillStyle = '#fff2bf'; ctx.fill(); }
        else { ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.stroke(); }
        ctx.fillStyle = color;
        ctx.fillRect(p.x - 2.2, p.y + 2.3, 4.4, 1.7);
        ctx.fillStyle = on ? '#f59e0b' : color;
        ctx.fillRect(p.x - 1.5, p.y + 4.3, 3.0, 1.5);
        ctx.restore();
      }

      // locks
      for (const l of info.locks) {
        const p = project(l.x, l.y, 22);
        markerList.push({ ...l, sx: p.x, sy: p.y, depth: p.depth, hitRadius: 18 });
        ctx.save();
        const w = 42, h = 18;
        ctx.fillStyle = 'rgba(4,24,25,.92)';
        ctx.strokeStyle = l.color; ctx.lineWidth = 1.3;
        ctx.beginPath();
        const r = 8;
        ctx.roundRect ? ctx.roundRect(p.x - w / 2, p.y - h / 2, w, h, r) : ctx.rect(p.x - w / 2, p.y - h / 2, w, h);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = l.color; ctx.font = '800 8px Roboto, Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(l.entity && l.state?.state === 'locked' ? 'LOCKED' : 'UNLOCKED', p.x, p.y + 0.5);
        ctx.restore();
      }

      this._markers = markerList;

      // hover highlight ring
      if (this._hover) {
        const h = this._markers.find(m => m.entity === this._hover.entity);
        if (h) {
          ctx.save();
          ctx.beginPath(); ctx.arc(h.sx, h.sy, 18, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,255,255,.72)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]); ctx.stroke();
          ctx.restore();
        }
      }

      // compass / orientation hint
      ctx.save();
      const nx = CW - 32, ny = 128;
      ctx.translate(nx, ny); ctx.rotate(-this._yaw);
      ctx.strokeStyle = 'rgba(166,255,243,.55)'; ctx.fillStyle = 'rgba(210,255,249,.8)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(-4, -6); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill();
      ctx.font = '700 9px Roboto, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -18);
      ctx.restore();
    }
  }

  if (!customElements.get('sarr-hud-card')) {
    customElements.define('sarr-hud-card', SarrHudCard);
  }
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'sarr-hud-card',
    name: 'S.A.R.R HUD Floor Plan',
    description: 'S.A.R.R home HUD with live floor plan, safety, climate, cameras and PC vitals',
  });
})();

