/**
 * scene3d.js — Three.js r170 3B Kaynak, Torç/Huzme & Canlı Kesit/Röntgen Motoru
 * 3B Kaynak Teknolojileri Laboratuvarı & Sınav Vaka Simülatörü (Aşama 2)
 *
 * Koordinatlar: Kaynak hattı +X yönünde, plakalar Z ekseninde iki yana açılır,
 * plaka üst yüzeyi y = 0. 1 sahne birimi ≈ 10 mm (görsel ölçek).
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ---------------------------------------------------------------------------
// Sabitler
// ---------------------------------------------------------------------------
const PLATE_L = 8;
const PLATE_W = 2.4;
const PLATE_T_DEFAULT = 0.42;
const TABLE_Y = -1.45;
const FLOOR_Y = -2.6;
const WELD_X0 = -PLATE_L / 2;
const WELD_X1 = PLATE_L / 2;
const CUT_X = 0;
const SEC_Y1 = 0.62;
const SEC_BOTTOM_PAD = 0.26;
const BEAD_N = 220;
const SPARK_N = 520;
const SMOKE_N = 160;
const FLUX_N = 1500;
const RSW_SPOTS = 5;
const RSW_PITCH = 1.4;
const RSW_OPEN = 0.55;
const RSW_PHASES = [
  ['Sıkıştırma (Squeeze)', 0.4],
  ['Kaynak Akımı — Joule Isısı (Q = I²·R·t)', 0.6],
  ['Tutma / Dövme (Hold)', 0.4],
  ['Bırakma (Release)', 0.25],
  ['Sonraki Punta Noktasına Geçiş', 0.35]
];
const RSW_CYCLE = RSW_PHASES.reduce((a, p) => a + p[1], 0);

const MATERIAL_LOOK = {
  HIGH_CE_STEEL: { color: 0x5d666f, metalness: 0.88, roughness: 0.5 },
  LOW_CARBON_STEEL: { color: 0x68717a, metalness: 0.88, roughness: 0.46 },
  AUSTENITIC_SS: { color: 0xd6dce3, metalness: 1.0, roughness: 0.18 },
  AL_2024_T6: { color: 0xc9ced4, metalness: 0.75, roughness: 0.52 },
  COLD_WORKED_METAL: { color: 0x8d959e, metalness: 0.9, roughness: 0.36 },
  BRASS_CUZN: { color: 0xd0a640, metalness: 1.0, roughness: 0.26 },
  TI_6AL_4V: { color: 0x8c9096, metalness: 0.72, roughness: 0.56 },
  DUPLEX_SS_2205: { color: 0xbac7d4, metalness: 0.95, roughness: 0.24 },
  FERRITIC_SS_430: { color: 0xadb6bf, metalness: 0.90, roughness: 0.30 },
  ASYM_COLD_WORKED: {
    color: 0xb89f82, metalness: 0.88, roughness: 0.36,
    left: { color: 0xb2987b, metalness: 0.85, roughness: 0.42 },
    right: { color: 0xcab292, metalness: 0.93, roughness: 0.27 }
  },
  DISSIMILAR_CS_304: {
    color: 0x626c76, metalness: 0.88, roughness: 0.48,
    left: { color: 0x555f69, metalness: 0.86, roughness: 0.52 },
    right: { color: 0xdce3eb, metalness: 1.0, roughness: 0.16 }
  },
  STEEL_AL_CLAD: {
    color: 0x64707d, metalness: 0.86, roughness: 0.44,
    left: { color: 0x545f6b, metalness: 0.86, roughness: 0.50 },
    right: { color: 0xd8e1eb, metalness: 0.80, roughness: 0.34 }
  },
  TUNGSTEN_COPPER: {
    color: 0x565e68, metalness: 0.90, roughness: 0.36,
    left: { color: 0x484f59, metalness: 0.88, roughness: 0.40 },
    right: { color: 0xc87742, metalness: 0.98, roughness: 0.24 }
  }
};

const ARC_COLORS = {
  stick: 0xffc27a, tig: 0xbcd6ff, mig: 0xfff0cf, paw: 0xc9b8ff, fcaw: 0xffd49a,
  saw: 0xff9a40, ebw: 0x8fd3ff, lbw: 0xff4d6d, ofw: 0x9fc0ff, rsw: 0xff7a2a
};
const ARC_POWER = { stick: 20, tig: 16, mig: 22, paw: 18, fcaw: 22, saw: 5, ebw: 12, lbw: 12, ofw: 9, rsw: 10 };
const COOL_TIME = { very_fast: 0.9, fast: 1.5, medium: 2.4, slow: 3.6 };

const DEFECT_COLORS = {
  porosity: '#38bdf8', hot_crack: '#ff3030', cold_crack: '#ff2d6f', lack_of_fusion: '#22d3ee',
  undercut: '#ff9f1a', slag: '#c08a4a', oxide_defect: '#cbd5e1', zn_vaporization: '#a7f3d0',
  haz_softening: '#38bdf8', tungsten_inclusion: '#f8fafc',
  sensitization: '#fbbf24', sigma_phase: '#f87171', excess_ferrite: '#fbbf24',
  grain_growth: '#f87171', pwht_ineffective: '#c084fc',
  tunnel_void: '#22d3ee', kissing_bond: '#f87171', fsw_overheat: '#f59e0b', excessive_flash: '#fb923c', fsw_tool_limit: '#ef4444',
  exw_weak_bond: '#fbbf24', exw_imc_pockets: '#ef4444', exw_brittle_fracture: '#ef4444',
  frw_cold_bond: '#ef4444', frw_excess_flash: '#f59e0b', frw_unsuitable: '#ef4444',
  dfw_microvoids: '#38bdf8', dfw_grain_growth: '#ef4444', dfw_excess_deform: '#f59e0b'
};

// ---------------------------------------------------------------------------
// Yardımcılar
// ---------------------------------------------------------------------------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hexRGB = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const rgba = (h, a = 1) => {
  const [r, g, b] = hexRGB(h);
  return `rgba(${r},${g},${b},${a})`;
};
const mixHex = (a, b, t) => {
  const A = hexRGB(a);
  const B = hexRGB(b);
  return (Math.round(lerp(A[0], B[0], t)) << 16) | (Math.round(lerp(A[1], B[1], t)) << 8) | Math.round(lerp(A[2], B[2], t));
};
const parseHex = (s, fb = 0x9aa7b8) => (typeof s === 'string' && s.startsWith('#') ? parseInt(s.slice(1), 16) : fb);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function spatterLevel(h) {
  const s = h.torchStyle;
  let lv = { stick: 0.55, fcaw: 0.5, mig: 0.22, ofw: 0.04 }[s] ?? 0;
  if (s === 'stick' && Number.isFinite(h.spatterBoost)) lv = h.spatterBoost;
  if (h.showSpatter && !['tig', 'paw', 'ebw', 'lbw', 'saw', 'rsw'].includes(s)) {
    lv = Math.max(lv, h.fluxType === 'cellulosic' ? 1.45 : 1.0);
  }
  if (s === 'tig' && h.tungstenMelting) lv = Math.max(lv, 0.36);
  return lv;
}

function makeGlowTexture(size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,255,255,0.85)');
  grd.addColorStop(0.45, 'rgba(255,255,255,0.25)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeBrushedTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#d4d4d4';
  g.fillRect(0, 0, 512, 256);
  const rnd = mulberry32(7);
  for (let i = 0; i < 1800; i++) {
    const y = rnd() * 256;
    const v = (170 + rnd() * 85) | 0;
    g.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    g.lineWidth = rnd() * 1.3 + 0.3;
    const x = rnd() * 512;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 60 + rnd() * 220, y + (rnd() - 0.5) * 0.8);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.45, 0.9);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const addMat = (color, opacity = 0.8) =>
  new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });

function mesh(geo, mat, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  if (parent) parent.add(m);
  return m;
}

function disposeTree(obj, keepMat = null) {
  if (!obj) return;
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material && o.userData.ownMat) {
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (m && m !== keepMat) m.dispose();
      });
    }
  });
}

// ---------------------------------------------------------------------------
// Ana Sınıf
// ---------------------------------------------------------------------------
export class WeldScene3D {
  constructor(container) {
    this.container = container;
    this.ev = null;
    this.hints = null;
    this.layout = null;
    this.plateKey = null;
    this.plateT = PLATE_T_DEFAULT;
    this.secY0 = -PLATE_T_DEFAULT - SEC_BOTTOM_PAD;
    this.secY1 = SEC_Y1;
    this.style = null;
    this.fz = null;
    this.sectionOn = false;
    this.hasWeld = false;
    this.preview = false;
    this.preset = 'overview';
    this.weld = null;
    this.camAnim = null;
    this.torchParked = false;
    this.torchParkAnim = null;
    this.reachX = WELD_X0;
    this.torchX = WELD_X0;
    this.spatter = 0;
    this.smokeLevel = 0;
    this.coolTime = 2.4;
    this.fluxRemoveAt = -1;
    this.time = 0;
    this.clock = new THREE.Clock();
    this.torches = {};
    this.isSolidState = false;
    this.ssType = null;
    this.sectionAxis = 'x';
    this.ssProgress = 0;
    this.ssGroups = {};
    this._sectionDirty = true;
    this._pendingSecCanvas = null;
    this._secMeshKey = null;
    this._sectionDrawCount = 0;
    this._sectionCapBuildCount = 0;

    // Renderer
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.localClippingEnabled = true;
    Object.assign(r.domElement.style, { display: 'block', width: '100%', height: '100%', outline: 'none' });
    container.appendChild(r.domElement);

    // Sahne & kamera
    const s = (this.scene = new THREE.Scene());
    s.background = new THREE.Color(0x0a0e14);
    s.fog = new THREE.Fog(0x0a0e14, 16, 38);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.03, 120);
    this.camera.position.set(5.8, 4.4, 7.2);

    this.controls = new OrbitControls(this.camera, r.domElement);
    Object.assign(this.controls, {
      enableDamping: true, dampingFactor: 0.08, minDistance: 0.6, maxDistance: 26, maxPolarAngle: Math.PI * 0.94
    });
    this.controls.target.set(0, -0.25, 0);
    this.controls.addEventListener('start', () => { this.camAnim = null; });

    // Kesit düzlemleri (her zaman aktif; kapalıyken uzağa taşınır — shader yeniden derlenmez)
    this.clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1000);
    this.ghostPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -1000);
    this.clips = [this.clipPlane];

    this.glowTex = makeGlowTexture();
    this.brushedTex = makeBrushedTexture();
    this._buildMaterials();
    this._buildEnvironment();
    this._buildLights();
    this._buildLab();
    this._buildPlates('v', { T: PLATE_T_DEFAULT, gRoot: 0.016, gTop: 0.15, rootFace: 0.07 });
    this.layout = 'v';
    this._buildWeldFx();
    this._buildParticles();
    this._buildSection();
    this._buildSolidStateRoot();
    this._buildThermalOverlay();
    this._initSectionPicking();

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(container);
    this.resize();

    this._tick = this._tick.bind(this);
    r.setAnimationLoop(this._tick);
  }

  // -------------------------------------------------------------------------
  // Kurulum
  // -------------------------------------------------------------------------
  _buildMaterials() {
    const std = (color, metalness, roughness, extra = {}) =>
      new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
    this.M = {
      copper: std(0xc07a45, 1.0, 0.32),
      copperDark: std(0x8e5530, 1.0, 0.4),
      ceramic: std(0xe9dcc8, 0.0, 0.72, { side: THREE.DoubleSide }),
      black: std(0x16191e, 0.2, 0.55),
      rubber: std(0x0f1114, 0.0, 0.85),
      tungsten: std(0xa3a9b1, 1.0, 0.28),
      brass: std(0xc9a24a, 1.0, 0.3, { side: THREE.DoubleSide }),
      steel: std(0x707a86, 0.9, 0.38, { side: THREE.DoubleSide }),
      steelDark: std(0x3a424c, 0.85, 0.45),
      wire: std(0xb98a52, 1.0, 0.35),
      flux: std(0x8f877a, 0.0, 0.9),
      red: std(0xb3261e, 0.3, 0.5),
      blue: std(0x1e5fb3, 0.3, 0.5),
      accent: std(0xff7a1a, 0.2, 0.4, { emissive: 0xff5a00, emissiveIntensity: 0.6 })
    };
  }

  _buildEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), new THREE.MeshBasicMaterial({ color: 0x1d2530, side: THREE.BackSide })));
    const panel = (w, h, col, pos, rotY = 0, rotX = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      m.position.copy(pos);
      m.rotation.set(rotX, rotY, 0);
      env.add(m);
    };
    panel(8, 1.2, new THREE.Color(5, 5, 5.4), new THREE.Vector3(0, 5.8, 0), 0, Math.PI / 2);
    panel(3, 4, new THREE.Color(1.6, 2.2, 3.2), new THREE.Vector3(-5.8, 1, 0), Math.PI / 2);
    panel(3, 4, new THREE.Color(3.0, 2.2, 1.4), new THREE.Vector3(5.8, 1, 2), -Math.PI / 2);
    panel(6, 1, new THREE.Color(1.2, 1.4, 1.8), new THREE.Vector3(0, 1.5, -5.8));
    this.scene.environment = pmrem.fromScene(env, 0.04).texture;
    pmrem.dispose();
  }

  _buildLights() {
    const s = this.scene;
    s.add(new THREE.HemisphereLight(0xa8bed8, 0x141a22, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(5, 9, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    s.add(key);
    const rim = new THREE.DirectionalLight(0x4fa3ff, 0.75);
    rim.position.set(-6, 4, -6);
    s.add(rim);
    this.arcLight = new THREE.PointLight(0xffd08a, 0, 10, 2);
    this.arcLight.position.set(WELD_X0, 0.3, 0);
    s.add(this.arcLight);
  }

  _buildLab() {
    const s = this.scene;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ color: 0x0c1118, metalness: 0.2, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    floor.receiveShadow = true;
    s.add(floor);
    const grid = new THREE.GridHelper(40, 80, 0x2b3a4d, 0x161e29);
    grid.position.y = FLOOR_Y + 0.003;
    grid.material.transparent = true;
    grid.material.opacity = 0.8;
    s.add(grid);

    // Kaynak masası (yarıklı çelik tabla) + ayaklar
    const table = new THREE.Group();
    const top = mesh(new THREE.BoxGeometry(10.5, 0.18, 6.2), this.M.steelDark, table, 0, TABLE_Y - 0.09, 0);
    top.receiveShadow = true;
    for (let i = -4; i <= 4; i++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 6.0), new THREE.MeshBasicMaterial({ color: 0x0b0f14 }));
      slot.position.set(i * 1.1, TABLE_Y + 0.002, 0);
      table.add(slot);
    }
    const legH = TABLE_Y - 0.18 - FLOOR_Y;
    for (const [x, z] of [[-4.8, -2.7], [4.8, -2.7], [-4.8, 2.7], [4.8, 2.7]]) {
      mesh(new THREE.BoxGeometry(0.22, legH, 0.22), this.M.steelDark, table, x, FLOOR_Y + legH / 2, z);
    }
    s.add(table);

    // Plaka destek blokları (yerleşime ve plaka kalınlığına göre yükseklik ayarlanır; kesitte kırpılır)
    this.supportMat = new THREE.MeshStandardMaterial({
      color: 0x67727e, metalness: 0.88, roughness: 0.4, clippingPlanes: this.clips, clipShadows: true, side: THREE.DoubleSide
    });
    this.supports = [-1, 1].map((side) => {
      const b = mesh(new THREE.BoxGeometry(PLATE_L * 0.94, 1, 0.38), this.supportMat, s, 0, 0, side * (PLATE_W - 0.34));
      b.receiveShadow = true;
      return b;
    });

    // EBW vakum odası ipucu (tel kafes çerçeve)
    const ch = new THREE.Group();
    const boxGeo = new THREE.BoxGeometry(PLATE_L + 1.8, 5.1, 2 * PLATE_W + 1.6);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(boxGeo),
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
    );
    const walls = new THREE.Mesh(
      boxGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.035, depthWrite: false, side: THREE.BackSide })
    );
    ch.add(edges, walls);
    ch.position.set(0, TABLE_Y + 2.55, 0);
    ch.visible = false;
    s.add(ch);
    this.chamber = ch;
  }

  _plateProfiles(layout, fz = this.fz) {
    const T = fz?.T ?? this.plateT ?? PLATE_T_DEFAULT;
    const W = PLATE_W;
    if (layout === 'lap') {
      return [
        [[-W, -T], [0.8, -T], [0.8, -T / 2], [-W, -T / 2]],
        [[-0.8, -T / 2], [W, -T / 2], [W, 0], [-0.8, 0]]
      ];
    }
    if (layout === 'square') {
      const g = fz?.gRoot ?? 0.004;
      return [
        [[g, -T], [W, -T], [W, 0], [g, 0]],
        [[-W, -T], [-g, -T], [-g, 0], [-W, 0]]
      ];
    }
    const gRoot = fz?.gRoot ?? 0.016;
    const gTop = fz?.gTop ?? 0.15;
    const rf = fz?.rootFace ?? T * 0.16;
    return [
      [[gRoot, -T], [W, -T], [W, 0], [gTop, 0], [gRoot, -T + rf]],
      [[-W, -T], [-gRoot, -T], [-gRoot, -T + rf], [-gTop, 0], [-W, 0]]
    ];
  }

  _buildPlates(layout, fz = this.fz) {
    const T = fz?.T ?? this.plateT ?? PLATE_T_DEFAULT;
    this.plateT = T;
    if (this.plateGroup) {
      this._forgetThermalTree?.(this.plateGroup);
      this.scene.remove(this.plateGroup);
      disposeTree(this.plateGroup, this.thermalMat);
    }
    if (this.ghostGroup) {
      this._forgetThermalTree?.(this.ghostGroup);
      this.scene.remove(this.ghostGroup);
      disposeTree(this.ghostGroup, this.thermalMat);
      this.ghostGroup = null;
    }
    if (!this.plateMat) {
      this.plateMat = new THREE.MeshStandardMaterial({
        color: 0x5d666f, metalness: 0.88, roughness: 0.5, map: this.brushedTex,
        clippingPlanes: this.clips, clipShadows: true, side: THREE.FrontSide, envMapIntensity: 1.0
      });
    }
    if (!this.plateMatRight) {
      this.plateMatRight = new THREE.MeshStandardMaterial({
        color: 0x5d666f, metalness: 0.88, roughness: 0.5, map: this.brushedTex,
        clippingPlanes: this.clips, clipShadows: true, side: THREE.FrontSide, envMapIntensity: 1.0
      });
    }
    const g = (this.plateGroup = new THREE.Group());
    for (const prof of this._plateProfiles(layout, fz)) {
      const avgZ = prof.reduce((acc, pt) => acc + pt[0], 0) / Math.max(1, prof.length);
      const shape = new THREE.Shape(prof.map(([z, y]) => new THREE.Vector2(z, y)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: PLATE_L, bevelEnabled: false });
      geo.rotateY(-Math.PI / 2);
      geo.translate(PLATE_L / 2, 0, 0);
      const mat = avgZ >= 0 ? this.plateMat : this.plateMatRight;
      const m = new THREE.Mesh(geo, mat);
      m.userData.origMat = mat;
      m.castShadow = m.receiveShadow = true;
      m.renderOrder = 1;
      g.add(m);
    }
    this.scene.add(g);
    // Destek blokları (dinamik plaka kalınlığına göre)
    this.supports.forEach((b, i) => {
      const side = i === 0 ? -1 : 1;
      const topY = layout === 'lap' && side > 0 ? -T / 2 : -T;
      const h = Math.max(0.08, topY - TABLE_Y);
      b.scale.y = h;
      b.position.y = TABLE_Y + h / 2;
    });
  }

  _buildWeldFx() {
    const s = this.scene;
    // --- Katı 3B kaynak dikişi dolgu gövdesi (oluğu kökten taca kadar boşluksuz doldurur) ---
    this.weldBodyU = {
      uTorchX: { value: WELD_X0 },
      uHeat: { value: 0 },
      uDecay: { value: 1.0 }
    };
    this.weldBodyMat = new THREE.MeshStandardMaterial({
      color: 0x9aa7b8, metalness: 0.84, roughness: 0.30, map: this.brushedTex,
      clippingPlanes: this.clips, clipShadows: true, envMapIntensity: 1.15
    });
    this.weldBodyMat.onBeforeCompile = (sh) => {
      sh.uniforms.uTorchX = this.weldBodyU.uTorchX;
      sh.uniforms.uHeat = this.weldBodyU.uHeat;
      sh.uniforms.uDecay = this.weldBodyU.uDecay;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uTorchX, uHeat, uDecay;\nvarying vec3 vWorldPos;')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float dtx = uTorchX - vWorldPos.x;
          float hTail = uHeat * (dtx >= 0.0 ? exp(-dtx / max(0.2, uDecay)) : exp(-dtx * dtx / 0.015));
          vec3 hCol = mix(vec3(0.55,0.04,0.0), vec3(1.0,0.42,0.05), smoothstep(0.12,0.5,hTail));
          hCol = mix(hCol, vec3(1.0,0.95,0.85), smoothstep(0.65,1.0,hTail));
          totalEmissiveRadiance += hCol * hTail * hTail * 4.5;
          diffuseColor.rgb *= (1.0 - 0.68 * hTail);`
        );
    };
    this.weldBody = null;

    // --- Kaynak dikişi üst pul/dalga dokusu (instanced elipsoit zinciri + ısı tabanlı emisyon) ---
    const beadGeo = new THREE.SphereGeometry(1, 16, 10);
    this.beadHeat = new Float32Array(BEAD_N);
    this.beadHeatAttr = new THREE.InstancedBufferAttribute(this.beadHeat, 1);
    this.beadHeatAttr.setUsage(THREE.DynamicDrawUsage);
    beadGeo.setAttribute('aHeat', this.beadHeatAttr);
    const beadMat = (this.beadMat = new THREE.MeshStandardMaterial({
      color: 0x9aa7b8, metalness: 0.8, roughness: 0.32, clippingPlanes: this.clips, envMapIntensity: 1.1
    }));
    beadMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aHeat;\nvarying float vHeat;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHeat = aHeat;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vHeat;')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          vec3 hc = mix(vec3(0.55,0.04,0.0), vec3(1.0,0.42,0.05), smoothstep(0.12,0.5,vHeat));
          hc = mix(hc, vec3(1.0,0.95,0.85), smoothstep(0.62,1.0,vHeat));
          totalEmissiveRadiance += hc * vHeat * vHeat * 5.0;
          diffuseColor.rgb *= (1.0 - 0.75 * vHeat);`
        );
    };
    this.bead = new THREE.InstancedMesh(beadGeo, beadMat, BEAD_N);
    this.bead.count = 0;
    this.bead.frustumCulled = false;
    this.bead.castShadow = true;
    this.bead.receiveShadow = true;
    s.add(this.bead);

    // --- Cüruf kabuğu ---
    this.slagMat = new THREE.MeshStandardMaterial({
      color: 0x2e2620, metalness: 0.15, roughness: 0.92, transparent: true, opacity: 0.9, clippingPlanes: this.clips
    });
    this.slag = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 14, 8),
      this.slagMat,
      BEAD_N
    );
    this.slag.count = 0;
    this.slag.frustumCulled = false;
    s.add(this.slag);

    // --- SAW granüler toz yığını ---
    this.fluxMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.05, roughness: 0.95, clippingPlanes: this.clips });
    this.flux = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 0),
      this.fluxMat,
      FLUX_N
    );
    this.flux.frustumCulled = false;
    this.flux.count = 0;
    this.fluxX = new Float32Array(FLUX_N);
    this._fluxShade = new Float32Array(FLUX_N);
    this._fluxTintKey = null;
    {
      const rnd = mulberry32(42);
      const d = new THREE.Object3D();
      const xs = Array.from({ length: FLUX_N }, () => lerp(WELD_X0 + 0.04, WELD_X1 - 0.04, rnd())).sort((a, b) => a - b);
      xs.forEach((x, i) => {
        const z = (rnd() + rnd() + rnd() - 1.5) * 0.36;
        const hMax = 0.24 * Math.max(0, 1 - Math.pow(z / 0.54, 2));
        d.position.set(x, rnd() * hMax + 0.012, z);
        d.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
        d.scale.setScalar(0.020 + rnd() * 0.022);
        d.updateMatrix();
        this.flux.setMatrixAt(i, d.matrix);
        this._fluxShade[i] = rnd();
        this.fluxX[i] = x;
      });
      this.flux.instanceMatrix.needsUpdate = true;
    }
    this._updateSawFluxColors('saw_basic');
    s.add(this.flux);

    // --- Erimiş kaynak havuzu + ark parlaması ---
    this.pool = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, 0.8), transparent: true, opacity: 0.95 })
    );
    this.pool.visible = false;
    s.add(this.pool);
    const spr = (op) =>
      new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffd08a, blending: THREE.AdditiveBlending, transparent: true, opacity: op, depthWrite: false })
      );
    this.glowCore = spr(1.0);
    this.glowHalo = spr(0.35);
    this.glowCore.visible = this.glowHalo.visible = false;
    s.add(this.glowCore, this.glowHalo);

    // --- Plaka yüzeyi ısı haritası (ITAB / temper renkleri — dikiş kenarlarında plaka üst yüzeyinde) ---
    this.heatU = {
      uTorchX: { value: WELD_X0 }, uStartX: { value: WELD_X0 }, uHeat: { value: 0 }, uWidth: { value: 0.5 },
      uBeadHalf: { value: 0.2 }, uHazU: { value: 0.35 },
      uDecay: { value: 1.2 }, uResidual: { value: 0 }, uClean: { value: 0 }, uSpot: { value: 0 },
      uHazTint: { value: new THREE.Color(0xf97316) }
    };
    const heatMat = new THREE.ShaderMaterial({
      uniforms: this.heatU,
      transparent: true,
      depthWrite: false,
      clipping: true,
      clippingPlanes: this.clips,
      vertexShader: `
        #include <clipping_planes_pars_vertex>
        varying vec3 vPos;
        void main(){
          vPos = (modelMatrix * vec4(position,1.0)).xyz;
          vec4 mvPosition = modelViewMatrix * vec4(position,1.0);
          #include <clipping_planes_vertex>
          gl_Position = projectionMatrix * mvPosition;
        }`,
      fragmentShader: `
        #include <clipping_planes_pars_fragment>
        uniform float uTorchX, uStartX, uHeat, uWidth, uBeadHalf, uHazU, uDecay, uResidual, uClean, uSpot;
        uniform vec3 uHazTint;
        varying vec3 vPos;
        void main(){
          #include <clipping_planes_fragment>
          float dz = abs(vPos.z);
          float dx = uTorchX - vPos.x;
          float along = vPos.x < uStartX - 0.02 ? 0.0 : (dx >= 0.0 ? exp(-dx / uDecay) : exp(-dx*dx / 0.015));
          if (uSpot > 0.5) along = exp(-dx*dx / (uWidth*uWidth));
          float across = exp(-dz*dz / (uWidth*uWidth));
          float h = clamp(uHeat * along * across, 0.0, 1.0);
          vec3 c = mix(vec3(0.35,0.02,0.0), vec3(0.95,0.18,0.02), smoothstep(0.05,0.35,h));
          c = mix(c, vec3(1.0,0.62,0.12), smoothstep(0.35,0.7,h));
          c = mix(c, vec3(1.0,0.96,0.85), smoothstep(0.72,0.98,h));
          float aHeat = smoothstep(0.04,0.32,h) * 0.88;
          float welded = uSpot > 0.5 ? 0.0 : step(uStartX, vPos.x) * step(vPos.x, uTorchX);
          float outsideBead = uSpot > 0.5 ? 1.0 : smoothstep(uBeadHalf * 0.90, uBeadHalf * 1.12, dz);
          float distToe = max(0.0, dz - uBeadHalf);
          float hazSpan = max(uHazU * 1.15, 0.12);
          float r = distToe / hazSpan;
          float aT = welded * outsideBead * uResidual * smoothstep(1.18, 0.05, r) * 0.26;
          vec3 temper = mix(vec3(0.82,0.66,0.34), uHazTint, smoothstep(0.05,0.45,r));
          temper = mix(temper, vec3(0.28,0.36,0.76), smoothstep(0.55,1.0,r));
          float aC = welded * outsideBead * uClean * smoothstep(0.65, 0.25, r) * smoothstep(0.0, 0.12, r) * 0.34;
          vec3 col = temper; float a = aT;
          col = mix(col, vec3(0.93,0.96,1.0), aC / (a + aC + 1e-4)); a = max(a, aC);
          col = mix(col, c * 2.2, aHeat / (max(a, aHeat) + 1e-4)); a = max(a, aHeat);
          if (a < 0.003) discard;
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const heatGeo = new THREE.PlaneGeometry(PLATE_L, 2 * PLATE_W, 1, 1);
    heatGeo.rotateX(-Math.PI / 2);
    this.heatPlane = new THREE.Mesh(heatGeo, heatMat);
    this.heatPlane.position.y = 0.0025;
    this.heatPlane.renderOrder = 3;
    s.add(this.heatPlane);

    // --- RSW punta izleri (elektrot baskı izi + temper halkası) ---
    this.spotMarks = [];
    for (let i = 0; i < RSW_SPOTS; i++) {
      const grp = new THREE.Group();
      const discMat = new THREE.MeshStandardMaterial({
        color: 0x4a4f58, metalness: 0.7, roughness: 0.5, emissive: 0xff5a10, emissiveIntensity: 0, clippingPlanes: this.clips
      });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 32), discMat);
      disc.rotation.x = -Math.PI / 2;
      disc.userData.ownMat = true;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1, 1.5, 40),
        new THREE.MeshBasicMaterial({ color: 0x8a6a3a, transparent: true, opacity: 0.7, clippingPlanes: this.clips, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.001;
      grp.add(disc, ring);
      grp.position.set(CUT_X + (i - 2) * RSW_PITCH, 0.003, 0);
      grp.visible = false;
      grp.userData = { disc, ring, heat: 0 };
      s.add(grp);
      this.spotMarks.push(grp);
    }
  }

  _buildParticles() {
    const mk = (n, size, blending, opacity) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(n * 3).fill(-100);
      const col = new Float32Array(n * 4);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
      const mat = new THREE.PointsMaterial({
        size, map: this.glowTex, vertexColors: true, transparent: true, opacity, depthWrite: false, blending, sizeAttenuation: true
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      this.scene.add(pts);
      return { pts, pos, col, vel: new Float32Array(n * 3), life: new Float32Array(n), max: new Float32Array(n), n, cursor: 0 };
    };
    this.sparks = mk(SPARK_N, 0.055, THREE.AdditiveBlending, 1.0);
    this.smoke = mk(SMOKE_N, 0.75, THREE.NormalBlending, 0.55);
    this.sparkAcc = 0;
    this.smokeAcc = 0;
  }

  _buildSection() {
    // Katı 3B enine kesit end-cap grubu (plaka kesitleri, katmanlı ITAB, metalik FZ, 3B hatalar)
    this.sectionCaps = new THREE.Group();
    this.sectionCaps.visible = false;
    this.scene.add(this.sectionCaps);
    this.xray = this.sectionCaps; // geriye dönük referans uyumluluğu

    // Kesit kapağı şeffaf makro-dağlama çizgi & CAD ölçü/etiket katmanı
    this.secCanvas = document.createElement('canvas');
    this.secTex = new THREE.CanvasTexture(this.secCanvas);
    this.secTex.colorSpace = THREE.SRGBColorSpace;
    this.secTex.anisotropy = 8;
    this.capMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2 * PLATE_W, 1),
      new THREE.MeshBasicMaterial({
        map: this.secTex, transparent: true, depthWrite: false, side: THREE.FrontSide, toneMapped: false
      })
    );
    this.capMesh.rotation.y = Math.PI / 2;
    this.capMesh.renderOrder = 10;
    this.capMesh.visible = false;
    this.scene.add(this.capMesh);
    this._buildSectionProbe();
    this._resizeSectionCanvas(PLATE_T_DEFAULT);
  }

  _buildSectionProbe() {
    // 2B Sertlik Grafiği hover ile kesit düzlemi üzerinde eşzamanlı kayan parlak 3B prob halkası + çizgisi
    this.sectionProbe = new THREE.Group();
    this.sectionProbe.visible = false;
    this._probeState = null;

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.96,
      toneMapped: false,
      depthTest: false
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
      depthTest: false
    });
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      toneMapped: false,
      depthTest: false
    });

    this._probeRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.015, 10, 32), ringMat);
    this._probeRing.renderOrder = 25;

    this._probeCore = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 10), coreMat);
    this._probeCore.renderOrder = 26;

    this._probeLine = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 1.0), lineMat);
    this._probeLine.renderOrder = 24;

    this.sectionProbe.add(this._probeLine, this._probeRing, this._probeCore);
    this.scene.add(this.sectionProbe);
  }

  /**
   * 2B Sertlik Grafiğinden gelen { mm, hv, zone } örnek noktasını 3B kesit düzlemine yansıtır.
   * sample === null veya Canlı Kesit kapalıysa 3B prob gizlenir.
   */
  setSectionProbe(sample) {
    if (!this.sectionProbe) return;
    if (!sample || !this.sectionOn || !this.ev) {
      this.sectionProbe.visible = false;
      this._probeState = null;
      return;
    }
    this._probeState = sample;
    const mm = Number(sample.mm) || 0;
    const zones = this.ev.zones || {};
    const zoneColor =
      sample.zone === 'FZ' || sample.zone === 'NZ' || sample.zone === 'INTERFACE'
        ? 0xfb923c
        : sample.zone === 'HAZ' || sample.zone === 'TMAZ'
        ? 0x22d3ee
        : 0xe2e8f0;
    this._probeRing.material.color.setHex(zoneColor);
    this._probeLine.material.color.setHex(zoneColor);

    if (this.isSolidState) {
      if (this.ssType === 'FSW') {
        const T = this.ssGroups.FSW?.userData?.T || 0.48;
        const z = -clamp(mm * 0.11, -PLATE_W + 0.12, PLATE_W - 0.12);
        this.sectionProbe.rotation.set(0, Math.PI / 2, 0);
        this.sectionProbe.position.set(CUT_X + 0.032, -T * 0.46, z);
        this._probeLine.rotation.set(0, 0, 0);
        this._probeLine.scale.set(1, Math.max(0.28, T * 1.18), 1);
      } else if (this.ssType === 'DFW') {
        const bh = this._ssGeoCache?.bh || 0.56;
        const maxMm = Math.max(1, Math.abs(zones.maxDistanceMm || 8));
        const y = clamp((mm / maxMm) * bh * 0.92, -bh * 0.94, bh * 0.94);
        this.sectionProbe.rotation.set(0, Math.PI / 2, 0);
        this.sectionProbe.position.set(CUT_X + 0.032, y, 0);
        this._probeLine.rotation.set(0, 0, Math.PI / 2);
        this._probeLine.scale.set(1, (this._ssGeoCache?.bd2 || 1.3) * 1.85, 1);
      } else if (this.ssType === 'EXW') {
        const tB = this._ssGeoCache?.tB || 0.42;
        const tF = this._ssGeoCache?.tF || 0.28;
        const maxMm = Math.max(1, Math.abs(zones.maxDistanceMm || 6));
        const y = mm >= 0
          ? clamp((mm / maxMm) * tF * 0.92, 0, tF * 0.94)
          : clamp((mm / maxMm) * tB * 0.92, -tB * 0.94, 0);
        this.sectionProbe.rotation.set(0, 0, 0);
        this.sectionProbe.position.set(0, y, 0.035);
        this._probeLine.rotation.set(0, 0, Math.PI / 2);
        this._probeLine.scale.set(1, 3.6, 1);
      } else if (this.ssType === 'FRW') {
        const R = this._ssGeoCache?.R || 0.52;
        const yC = this._ssGeoCache?.yC ?? 0.16;
        const x = clamp(mm * 0.15, -2.5, 2.5);
        this.sectionProbe.rotation.set(0, 0, 0);
        this.sectionProbe.position.set(x, yC, 0.035);
        this._probeLine.rotation.set(0, 0, 0);
        this._probeLine.scale.set(1, R * 2.15, 1);
      }
      this.sectionProbe.visible = true;
      return;
    }

    // Ergitme Kaynağı Kesiti (x = CUT_X, ekran solu = +z, ekran sağı = -z)
    const fz = this.fz;
    if (!fz) {
      this.sectionProbe.visible = false;
      return;
    }
    const fzHalfU = this.layout === 'lap' ? (fz.nw || 0.22) : Math.max(0.06, fz.cw2 || 0.20);
    const hazU = Math.max(0.05, fz.hazU || 0.24);
    const absMm = Math.abs(mm);
    const sign = zones.isBilateral ? (mm < 0 ? -1 : 1) : 1; // +1 => sağ (-z), -1 => sol (+z)

    const fzEdgeMm = zones.isBilateral
      ? Math.max(0.15, Math.abs(mm < 0 ? (zones.fzLeftMm ?? -2) : (zones.fzRightMm ?? 2)))
      : Math.max(0.15, Number(zones.fzEndMm) || 2);
    const hazEdgeMm = zones.isBilateral
      ? Math.max(fzEdgeMm + 0.2, Math.abs(mm < 0 ? (zones.hazLeftMm ?? -5) : (zones.hazRightMm ?? 5)))
      : Math.max(fzEdgeMm + 0.2, Number(zones.hazEndMm) || 5);
    const maxEdgeMm = Math.max(hazEdgeMm + 0.5, Math.abs(zones.maxDistanceMm || 10));

    let absZ = 0;
    if (absMm <= fzEdgeMm) {
      absZ = (absMm / fzEdgeMm) * fzHalfU;
    } else if (absMm <= hazEdgeMm) {
      const t = (absMm - fzEdgeMm) / Math.max(0.1, hazEdgeMm - fzEdgeMm);
      absZ = fzHalfU + t * hazU;
    } else {
      const t = clamp((absMm - hazEdgeMm) / Math.max(0.2, maxEdgeMm - hazEdgeMm), 0, 1);
      const bmMaxU = Math.max(fzHalfU + hazU + 0.08, PLATE_W - 0.14);
      absZ = (fzHalfU + hazU) + t * (bmMaxU - (fzHalfU + hazU));
    }

    const worldZ = -sign * clamp(absZ, 0, PLATE_W - 0.12);
    const worldY = this.layout === 'lap' ? -fz.T * 0.5 : -fz.T * 0.44;
    this.sectionProbe.rotation.set(0, Math.PI / 2, 0);
    this.sectionProbe.position.set(CUT_X + 0.032, worldY, worldZ);
    this._probeLine.rotation.set(0, 0, 0);
    this._probeLine.scale.set(1, Math.max(0.24, fz.T * 1.22), 1);
    this.sectionProbe.visible = true;
  }

  setTouchOrbitEnabled(enabled) {
    const on = Boolean(enabled);
    if (this.controls) this.controls.enabled = on;
    if (this.renderer?.domElement) {
      this.renderer.domElement.style.touchAction = on ? 'none' : 'pan-y';
    }
  }

  _resizeSectionCanvas(T, widthUnits = 2 * PLATE_W, y0Override = null, y1Override = null, axis = 'x') {
    this.secY0 = y0Override !== null ? y0Override : -T - SEC_BOTTOM_PAD;
    this.secY1 = y1Override !== null ? y1Override : SEC_Y1;
    this.secWidthUnits = widthUnits;
    const hUnits = Math.max(0.4, this.secY1 - this.secY0);
    const targetW = 2560;
    const targetH = clamp(Math.round(targetW * (hUnits / Math.max(0.5, widthUnits))), 420, 2048);
    if (this.secCanvas.width !== targetW || this.secCanvas.height !== targetH) {
      this.secCanvas.width = targetW;
      this.secCanvas.height = targetH;
      this.secCtx = this.secCanvas.getContext('2d');
      this.secTex.dispose();
      this.secTex = new THREE.CanvasTexture(this.secCanvas);
      this.secTex.colorSpace = THREE.SRGBColorSpace;
      this.secTex.anisotropy = 8;
      this.capMesh.material.map = this.secTex;
      this.capMesh.material.needsUpdate = true;
    }
    const meshKey = `${widthUnits.toFixed(3)}|${this.secY0.toFixed(3)}|${this.secY1.toFixed(3)}|${axis}`;
    if (meshKey !== this._secMeshKey) {
      this._secMeshKey = meshKey;
      this.capMesh.geometry.dispose();
      this.capMesh.geometry = new THREE.PlaneGeometry(widthUnits, hUnits);
    }
    const yMid = (this.secY0 + this.secY1) / 2;
    if (axis === 'z') {
      this.capMesh.rotation.set(0, 0, 0);
      this.capMesh.position.set(0, yMid, 0.025);
    } else {
      this.capMesh.rotation.set(0, Math.PI / 2, 0);
      this.capMesh.position.set(CUT_X + 0.02, yMid, 0);
    }
  }

  _ensureSectionUpToDate() {
    if (!this._sectionDirty || !this.ev) return;
    this._sectionDirty = false;
    if (this.isSolidState) {
      if (this._pendingSecCanvas) {
        const c = this._pendingSecCanvas;
        this._resizeSectionCanvas(c.T, c.widthUnits, c.y0, c.y1, c.axis);
      }
      this._buildSolidStateSectionCaps();
      this._drawSolidStateSection();
    } else if (this.fz) {
      this._resizeSectionCanvas(this.fz.T, 2 * PLATE_W, null, null, 'x');
      this._buildSectionCaps();
      this._drawSection();
    }
  }

  // -------------------------------------------------------------------------
  // 3B Torç / Huzme Modelleri (10 yöntem)
  // -------------------------------------------------------------------------
  _arcCone(parent, r, h, color, op, y0 = 0) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24, 1, true), addMat(color, op));
    m.position.y = y0 + h / 2;
    m.userData.op = op;
    m.visible = false;
    parent.add(m);
    return m;
  }

  _buildTorch(style) {
    const M = this.M;
    const g = new THREE.Group();
    const t = { group: g, arcs: [], tilt: 0, tip: 0.08 };
    const cyl = (rt, rb, h, seg = 24, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);

    if (style === 'tig' || style === 'paw') {
      const paw = style === 'paw';
      const arcLen = paw ? 0.15 : 0.09;
      t.tip = arcLen;
      t.tilt = 0.26;
      if (paw) {
        mesh(cyl(0.016, 0.016, 0.55, 12), M.tungsten, g, 0, arcLen + 0.05 + 0.275, 0);
        const tipC = mesh(new THREE.ConeGeometry(0.016, 0.05, 12), M.tungsten, g, 0, arcLen + 0.025, 0);
        tipC.rotation.x = Math.PI;
      } else {
        // Dinamik 3B Tungsten Elektrot (çap & uç geometrisi DCEN / AC / DCEP seçimine göre canlı değişir!)
        t.tungstenMat = new THREE.MeshStandardMaterial({
          color: 0xb4bcc6, metalness: 0.94, roughness: 0.24, emissive: 0xff6a1a, emissiveIntensity: 0
        });
        const shaftLen = 0.54;
        t.tungstenShaft = mesh(cyl(1, 1, shaftLen, 18), t.tungstenMat, g, 0, arcLen + 0.075 + shaftLen / 2, 0);
        t.tungstenShaft.scale.set(0.014, 1, 0.014);

        // 1) 1.6 mm İnce — Sivri Konik Uç (DCEN ideal)
        t.tipPointed = new THREE.Group();
        const pCone = mesh(new THREE.ConeGeometry(0.014, 0.082, 16), t.tungstenMat, t.tipPointed, 0, arcLen + 0.041, 0);
        pCone.rotation.x = Math.PI;
        g.add(t.tipPointed);

        // 2) 2.4 mm Orta — Hafif Yuvarlatılmış Uç (AC ideal)
        t.tipRounded = new THREE.Group();
        mesh(cyl(0.026, 0.016, 0.058, 18), t.tungstenMat, t.tipRounded, 0, arcLen + 0.049, 0);
        mesh(new THREE.SphereGeometry(0.016, 16, 12), t.tungstenMat, t.tipRounded, 0, arcLen + 0.018, 0);
        t.tipRounded.visible = false;
        g.add(t.tipRounded);

        // 3) 4.0–6.4 mm Kalın — Künt / Topaklanmış Uç (DCEP ideal)
        t.tipBalled = new THREE.Group();
        mesh(cyl(0.046, 0.044, 0.048, 20), t.tungstenMat, t.tipBalled, 0, arcLen + 0.060, 0);
        mesh(new THREE.SphereGeometry(0.052, 18, 14), t.tungstenMat, t.tipBalled, 0, arcLen + 0.044, 0);
        t.tipBalled.visible = false;
        g.add(t.tipBalled);

        // DCEP + 1.6 mm ince tungsten uç erimesi akkor parlaması ve damlayan eriyik W damlası
        t.meltTipGlow = new THREE.Mesh(
          new THREE.SphereGeometry(0.032, 14, 10),
          addMat(0xffbb55, 0.92)
        );
        t.meltTipGlow.position.set(0, arcLen + 0.014, 0);
        t.meltTipGlow.visible = false;
        g.add(t.meltTipGlow);

        t.tungstenDrop = new THREE.Mesh(
          new THREE.SphereGeometry(0.022, 14, 10),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.3, 1.0) })
        );
        t.tungstenDrop.position.set(0, arcLen, 0);
        t.tungstenDrop.visible = false;
        g.add(t.tungstenDrop);

        // Yan açıdan beslenen ince TIG ilave tel çubuğu
        t.fillerMat = new THREE.MeshStandardMaterial({ color: 0xd0dae4, metalness: 0.92, roughness: 0.25 });
        const fillerPivot = (t.fillerPivot = new THREE.Group());
        fillerPivot.position.set(0.06, 0.024, 0.02);
        fillerPivot.rotation.set(0, -0.34, 0.22); // +X ekseni plaka üstünden ~27° yukarı öne uzanır
        const fGeo = cyl(0.010, 0.010, 1.45, 10);
        fGeo.rotateZ(-Math.PI / 2);
        fGeo.translate(0.725, 0, 0);
        t.fillerRod = mesh(fGeo, t.fillerMat, fillerPivot, 0, 0, 0);
        t.fillerRod.castShadow = false;
        g.add(fillerPivot);
      }

      const ny = arcLen + (paw ? 0.12 : 0.17);
      if (paw) mesh(cyl(0.08, 0.042, 0.13), M.copper, g, 0, ny + 0.02, 0);
      const tigCeramic = paw
        ? M.copperDark
        : new THREE.MeshStandardMaterial({ color: 0xd99b8c, metalness: 0.04, roughness: 0.46, side: THREE.DoubleSide });
      mesh(cyl(0.135, 0.09, 0.32, 28, true), tigCeramic, g, 0, ny + 0.16 + (paw ? 0.06 : 0), 0);
      mesh(cyl(0.14, 0.135, 0.34, 28), M.black, g, 0, ny + 0.5, 0);
      mesh(cyl(0.06, 0.06, 0.55, 16), M.black, g, 0, ny + 0.92, 0);
      const handle = mesh(cyl(0.075, 0.09, 0.85, 16), M.rubber, g, -0.34, ny + 0.78, 0);
      handle.rotation.z = Math.PI / 2.6;
      if (paw) {
        const col = new THREE.Mesh(cyl(0.018, 0.028, arcLen, 16, true), addMat(0xf1e9ff, 0.95));
        col.position.y = arcLen / 2;
        col.userData.op = 0.95;
        col.visible = false;
        g.add(col);
        t.arcs.push(col, this._arcCone(g, 0.05, arcLen, 0x8f7bff, 0.35));
      } else {
        t.arcs.push(this._arcCone(g, 0.075, arcLen, 0x9fc4ff, 0.55), this._arcCone(g, 0.025, arcLen, 0xffffff, 0.9));
      }
    } else if (style === 'mig' || style === 'fcaw') {
      const arcLen = 0.08;
      const stick = 0.16;
      t.tip = arcLen;
      t.tilt = 0.3;
      t.wireMat = new THREE.MeshStandardMaterial({ color: 0xb98a52, metalness: 0.94, roughness: 0.30 });
      mesh(cyl(0.011, 0.011, stick + 0.1, 10), t.wireMat, g, 0, arcLen + (stick + 0.1) / 2, 0);
      mesh(cyl(0.032, 0.022, 0.1, 16), M.copper, g, 0, arcLen + stick + 0.05, 0);
      const nTop = arcLen + stick - 0.04 + 0.42;
      mesh(cyl(0.12, 0.1, 0.42, 28, true), style === 'fcaw' ? M.steel : M.brass, g, 0, nTop - 0.21, 0);
      mesh(cyl(0.125, 0.125, 0.07, 28), M.black, g, 0, nTop + 0.035, 0);
      const a = Math.PI * 0.42;
      const neck = mesh(new THREE.TorusGeometry(0.45, 0.065, 12, 28, a), M.black, g, -0.45, nTop + 0.07, 0);
      neck.userData.k = 1;
      const end = new THREE.Vector3(-0.45 + 0.45 * Math.cos(a), nTop + 0.07 + 0.45 * Math.sin(a), 0);
      const tan = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0);
      const handle = mesh(cyl(0.085, 0.1, 0.9, 18), M.rubber, g);
      handle.position.copy(end).addScaledVector(tan, 0.45);
      handle.rotation.z = a;
      mesh(new THREE.BoxGeometry(0.05, 0.08, 0.06), M.red, g, handle.position.x + 0.07, handle.position.y - 0.12, 0).rotation.z = a;
      t.arcs.push(this._arcCone(g, 0.075, arcLen, 0xfff1d0, 0.65), this._arcCone(g, 0.03, arcLen, 0xffffff, 0.9));
    } else if (style === 'stick') {
      const arcLen = 0.06;
      t.tip = arcLen;
      t.tilt = -0.25;
      t.fluxMat = new THREE.MeshStandardMaterial({ color: 0xbcb5a6, metalness: 0.02, roughness: 0.94 });
      t.idBandMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.1, roughness: 0.6 });
      // İç metalik çekirdek tel (penseden ark ucuna kadar kesintisiz)
      const coreGeo = cyl(0.015, 0.015, 1, 12);
      coreGeo.translate(0, 0.5, 0);
      t.coreRod = mesh(coreGeo, M.tungsten, g, 0, arcLen - 0.008, 0);
      // Dış flux örtü kaplaması (Bazik / Rutil / Selülozik rengi ve kalınlığı dinamik değişir!)
      const rodGeo = cyl(1, 1, 1, 18);
      rodGeo.translate(0, 0.5, 0);
      t.rod = mesh(rodGeo, t.fluxMat, g, 0, arcLen + 0.012, 0);
      t.rod.scale.set(0.042, 0.96, 0.042);
      t.fluxRadius = 0.042;
      // Elektrot üst tanımlama halkası
      t.idBand = mesh(cyl(1.04, 1.04, 0.045, 18), t.idBandMat, g, 0, arcLen + 0.93, 0);
      t.idBand.scale.set(0.042, 1, 0.042);

      // Açılı elektrot pensesi (bakır çene + izole sap + kırmızı mandal kolu)
      const holder = (t.holder = new THREE.Group());
      mesh(cyl(0.016, 0.016, 0.11, 10), M.steel, holder, 0, 0.04, 0);
      mesh(new THREE.BoxGeometry(0.15, 0.095, 0.11), M.copperDark, holder, 0, 0.11, 0);
      const jawTop = mesh(new THREE.BoxGeometry(0.16, 0.045, 0.085), M.copper, holder, 0.03, 0.165, 0);
      jawTop.rotation.z = -0.18;
      const body = mesh(cyl(0.072, 0.062, 0.66, 16), M.black, holder, 0.24, 0.31, 0);
      body.rotation.z = -1.0;
      mesh(cyl(0.078, 0.078, 0.045, 16), M.red, holder, 0.13, 0.24, 0).rotation.z = -1.0;
      const lever = mesh(new THREE.BoxGeometry(0.32, 0.038, 0.05), M.red, holder, 0.22, 0.42, 0);
      lever.rotation.z = -0.82;
      g.add(holder);
      t.rodLen = 1.08;
      t.arcs.push(this._arcCone(g, 0.065, arcLen, 0xffc27a, 0.7), this._arcCone(g, 0.025, arcLen, 0xffffff, 0.85));
    } else if (style === 'saw') {
      t.tip = 0.2;
      t.tilt = 0;
      mesh(cyl(0.012, 0.012, 0.22, 10), M.wire, g, 0, 0.11, 0);
      mesh(cyl(0.035, 0.035, 0.7, 16), M.copper, g, 0, 0.22 + 0.35, 0);
      mesh(new THREE.BoxGeometry(0.32, 0.36, 0.3), M.steelDark, g, 0, 1.0, 0);
      const spool = mesh(new THREE.TorusGeometry(0.22, 0.06, 10, 28), M.wire, g, -0.32, 1.45, 0);
      spool.rotation.y = Math.PI / 2;
      // Toz besleme hunisi + içinde seçili Bazik/Rutil tonda görünür kaynak tozu dolumu
      mesh(cyl(0.34, 0.07, 0.48, 24), M.steel, g, 0.38, 1.42, 0);
      mesh(cyl(0.345, 0.345, 0.04, 24), M.steelDark, g, 0.38, 1.67, 0);
      t.hopperPowderMat = new THREE.MeshStandardMaterial({ color: 0xcfc9bc, metalness: 0.04, roughness: 0.95 });
      t.hopperPowder = mesh(new THREE.ConeGeometry(0.31, 0.12, 24), t.hopperPowderMat, g, 0.38, 1.71, 0);
      const hose = mesh(cyl(0.04, 0.04, 1.0, 12), M.rubber, g, 0.35, 0.7, 0);
      hose.rotation.z = 0.04;
      mesh(cyl(0.065, 0.05, 0.14, 16), M.steel, g, 0.33, 0.27, 0);
      // Huni ucundan dökülen granüler kaynak tozu akışı
      t.fluxStreamMat = new THREE.MeshStandardMaterial({
        color: 0xcfc9bc, metalness: 0.04, roughness: 0.95, transparent: true, opacity: 0.86
      });
      t.fluxStream = mesh(cyl(0.035, 0.12, 0.22, 16), t.fluxStreamMat, g, 0.33, 0.11, 0);
      t.fluxStream.visible = false;
    } else if (style === 'ofw') {
      t.tilt = 0.62;
      const fl = (t.flame = new THREE.Group());
      const coneGeo = () => {
        const c = new THREE.ConeGeometry(1, 1, 24, 1, true);
        c.rotateX(Math.PI);
        c.translate(0, -0.5, 0);
        return c;
      };
      t.flameEnv = new THREE.Mesh(coneGeo(), addMat(0x4f7dff, 0.38));
      t.flameFeather = new THREE.Mesh(coneGeo(), addMat(0xfff1c4, 0.55));
      t.flameCore = new THREE.Mesh(coneGeo(), addMat(0xe8f3ff, 0.95));
      fl.add(t.flameEnv, t.flameFeather, t.flameCore);
      g.add(fl);
      t.body = new THREE.Group();
      mesh(cyl(0.024, 0.017, 0.55, 14), M.copper, t.body, 0, 0.275, 0);
      mesh(cyl(0.05, 0.05, 0.25, 16), M.brass, t.body, 0, 0.65, 0);
      mesh(cyl(0.065, 0.065, 0.9, 18), M.brass, t.body, 0, 1.22, 0);
      mesh(cyl(0.07, 0.07, 0.5, 18), M.rubber, t.body, 0, 1.4, 0);
      for (const [mat, z] of [[M.red, 0.09], [M.blue, -0.09]]) {
        const v = mesh(cyl(0.04, 0.04, 0.12, 14), mat, t.body, 0, 1.0, z);
        v.rotation.x = Math.PI / 2;
      }
      g.add(t.body);
    } else if (style === 'ebw') {
      t.tip = 0;
      mesh(cyl(0.3, 0.3, 1.3, 32), M.steelDark, g, 0, 2.45, 0);
      mesh(cyl(0.38, 0.38, 0.08, 32), M.steel, g, 0, 1.8, 0);
      const coil = mesh(new THREE.TorusGeometry(0.2, 0.06, 12, 32), M.copper, g, 0, 1.66, 0);
      coil.rotation.x = Math.PI / 2;
      mesh(cyl(0.12, 0.05, 0.25, 24), M.steel, g, 0, 1.5, 0);
      const beam = new THREE.Mesh(cyl(0.022, 0.006, 1.38, 16, true), addMat(0x8fd3ff, 0.9));
      beam.position.y = 0.69;
      const halo = new THREE.Mesh(cyl(0.065, 0.016, 1.38, 16, true), addMat(0x3fa9ff, 0.25));
      halo.position.y = 0.69;
      beam.userData.op = 0.9;
      halo.userData.op = 0.25;
      beam.visible = halo.visible = false;
      g.add(beam, halo);
      t.arcs.push(beam, halo);
    } else if (style === 'lbw') {
      t.tip = 0;
      mesh(new THREE.BoxGeometry(0.42, 0.6, 0.42), M.steelDark, g, 0, 1.75, 0);
      mesh(new THREE.BoxGeometry(0.43, 0.06, 0.43), M.accent, g, 0, 1.62, 0);
      mesh(cyl(0.1, 0.07, 0.55, 24), M.steel, g, 0, 1.2, 0);
      mesh(cyl(0.07, 0.04, 0.18, 20), M.copper, g, 0, 0.86, 0);
      const beam = new THREE.Mesh(cyl(0.045, 0.006, 0.77, 16, true), addMat(0xff3355, 0.6));
      beam.position.y = 0.385;
      const core = new THREE.Mesh(cyl(0.014, 0.003, 0.77, 10, true), addMat(0xffd0dc, 0.95));
      core.position.y = 0.385;
      beam.userData.op = 0.6;
      core.userData.op = 0.95;
      beam.visible = core.visible = false;
      g.add(beam, core);
      t.arcs.push(beam, core);
      const reflGeo = cyl(0.035, 0.006, 1.3, 12, true);
      reflGeo.translate(0, 0.65, 0);
      t.refl = new THREE.Mesh(reflGeo, addMat(0xff3355, 0.45));
      t.refl.rotation.z = -0.95;
      t.refl.rotation.x = 0.35;
      t.refl.visible = false;
      g.add(t.refl);
    } else if (style === 'rsw') {
      t.tip = 0;
      const electrode = (dir) => {
        const e = new THREE.Group();
        const capGeo = cyl(0.1, 0.05, 0.16, 24);
        mesh(capGeo, M.copper, e, 0, 0.08, 0);
        mesh(cyl(0.1, 0.1, 0.55, 24), M.copper, e, 0, 0.16 + 0.275, 0);
        mesh(cyl(0.14, 0.14, 0.3, 24), M.steelDark, e, 0, 0.86, 0);
        mesh(new THREE.BoxGeometry(0.24, 0.24, 3.2), M.steel, e, 0, 1.05, -1.6);
        if (dir < 0) e.rotation.x = Math.PI;
        return e;
      };
      t.upper = electrode(1);
      t.lower = electrode(-1);
      mesh(new THREE.BoxGeometry(0.42, 0.6, 0.42), M.steelDark, t.upper, 0, 1.45, 0);
      t.lower.position.y = -this.plateT;
      t.upper.position.y = RSW_OPEN;
      g.add(t.upper, t.lower);
      t.nugget = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.2, 0.3), transparent: true, opacity: 0.9 })
      );
      t.nugget.position.y = -this.plateT / 2;
      t.nugget.visible = false;
      g.add(t.nugget);
    }

    // Keyhole (anahtar deliği) parlak kılcal boşluğu — EBW / LBW / PAW
    if (style === 'ebw' || style === 'lbw' || style === 'paw') {
      const kg = new THREE.CylinderGeometry(0.014, 0.004, 1, 12, 1, true);
      kg.translate(0, -0.5, 0);
      t.keyhole = new THREE.Mesh(kg, addMat(0xfff0c0, 0.95));
      t.keyhole.visible = false;
      t.keyhole.renderOrder = 8;
      g.add(t.keyhole);
    }
    g.traverse((o) => { if (o.isMesh && o.material.blending === THREE.AdditiveBlending) o.castShadow = false; });
    g.rotation.z = t.tilt;
    g.visible = false;
    this.scene.add(g);
    return t;
  }

  _getTorch(style) {
    if (!this.torches[style]) this.torches[style] = this._buildTorch(style);
    return this.torches[style];
  }

  _applyFlame(type) {
    const t = this.torches.ofw;
    if (!t) return;
    const P = {
      neutral: { core: 0.11, coreR: 0.022, feather: 0, featherR: 0.04, env: 0.5, envR: 0.085, envCol: 0x4f7dff, coreCol: 0xe8f3ff },
      oxidizing: { core: 0.065, coreR: 0.02, feather: 0, featherR: 0.03, env: 0.34, envR: 0.07, envCol: 0x7a5cff, coreCol: 0xd7e4ff },
      reducing: { core: 0.11, coreR: 0.022, feather: 0.3, featherR: 0.042, env: 0.56, envR: 0.1, envCol: 0xffa84a, coreCol: 0xf2f6ff }
    }[type] || null;
    const p = P || { core: 0.11, coreR: 0.022, feather: 0, featherR: 0.04, env: 0.5, envR: 0.085, envCol: 0x4f7dff, coreCol: 0xe8f3ff };
    t.flameP = p;
    t.flameCore.scale.set(p.coreR, p.core, p.coreR);
    t.flameCore.material.color.setHex(p.coreCol);
    t.flameFeather.visible = p.feather > 0;
    t.flameFeather.scale.set(p.featherR, Math.max(0.001, p.feather), p.featherR);
    t.flameEnv.scale.set(p.envR, p.env, p.envR);
    t.flameEnv.material.color.setHex(p.envCol);
    t.tip = p.core + 0.035;
    t.flame.position.y = t.tip;
    t.body.position.y = t.tip;
  }

  // -------------------------------------------------------------------------
  // Konfigürasyon
  // -------------------------------------------------------------------------
  updateConfig(evalResult) {
    if (!evalResult) return;
    if (this.weld) this._finishWeld(true);
    this._applyConfig(evalResult);
    this._resetWeldVisuals();
    if (this.sectionOn) this._fillPreview();
    if (this.sectionProbe?.visible && this._probeRing) {
      const s = 1 + 0.08 * Math.sin(this.time * 7.5);
      this._probeRing.scale.setScalar(s);
    }
    if (this._thermalOn) this._updateThermalUniforms();
  }

  /** Adli Metalurji (Arıza Dedektifi) modu için kaynağı tamamlanmış numuneyi sahneye yükler */
  showCompletedWeld(evalResult) {
    if (!evalResult) return;
    if (this.weld) this._finishWeld(true);
    this._applyConfig(evalResult);
    this._resetWeldVisuals();
    this._fillPreview();
    this.hasWeld = true;
    this.preview = false;
    if (this.sectionOn) {
      this._updateWeldReach();
      if (this.isSolidState) this._drawSolidStateSection();
      else this._drawSection();
    }
    this._syncThermalMaterials();
    if (this.sectionProbe?.visible && this._probeRing) {
      const s = 1 + 0.08 * Math.sin(this.time * 7.5);
      this._probeRing.scale.setScalar(s);
    }
    if (this._thermalOn) this._updateThermalUniforms();
  }

  _applyConfig(ev) {
    this.ev = ev;
    const h = (this.hints = ev.visualHints || {});
    if (ev.isSolidState || h.solidState) {
      this._applySolidStateConfig(ev);
      return;
    }

    // Ergitme moduna dönüş — tüm katı hal mesh/gruplarını ve kesit düzlemini temiz sıfırla
    const wasSS = this.isSolidState;
    this.isSolidState = false;
    this.ssType = null;
    this.sectionAxis = 'x';
    this._syncModeVisibility();

    const style = h.torchStyle || 'stick';
    const layout = style === 'rsw' ? 'lap' : h.visualType === 'beam' ? 'square' : 'v';
    this.layout = layout;

    // 1) Önce nüfuziyet ve vaka kalınlığına göre dinamik plaka/ağız/havuz geometrisini hesapla
    this.fz = this._computeGeometry(ev, layout);
    const fz = this.fz;
    const plateKey = `${layout}|${fz.T.toFixed(3)}|${fz.gTop.toFixed(3)}|${fz.gRoot.toFixed(3)}`;
    if (plateKey !== this.plateKey) {
      this._buildPlates(layout, fz);
      this.plateKey = plateKey;
    }
    this.secY0 = -fz.T - SEC_BOTTOM_PAD;
    this.secY1 = SEC_Y1;
    this.secWidthUnits = 2 * PLATE_W;
    this._pendingSecCanvas = { T: fz.T, widthUnits: 2 * PLATE_W, y0: null, y1: null, axis: 'x' };

    // 2) Malzeme görünümü (her zaman katı, opak metalik yüzey; farklı metal çiftinde sol/sağ ayrı ton)
    const look = MATERIAL_LOOK[ev.params.material] || MATERIAL_LOOK.LOW_CARBON_STEEL;
    const leftLook = look.left || look;
    const rightLook = look.right || look;
    this._setMatPbr(this.plateMat, {
      color: leftLook.color, metalness: leftLook.metalness, roughness: leftLook.roughness,
      transparent: false, opacity: 1, depthWrite: true
    });
    this._setMatPbr(this.plateMatRight, {
      color: rightLook.color, metalness: rightLook.metalness, roughness: rightLook.roughness,
      transparent: false, opacity: 1, depthWrite: true
    });

    // 3) Torç
    Object.values(this.torches).forEach((t) => { t.group.visible = false; });
    this.style = style;
    this.torch = this._getTorch(style);
    if (style === 'rsw') {
      if (this.torch.lower) this.torch.lower.position.y = -fz.T;
      if (this.torch.nugget) this.torch.nugget.position.y = -fz.T / 2;
    }
    this._syncTorchVisibility();
    if (style === 'ofw') this._applyFlame(h.flameType || 'neutral');
    this._applyTorchConsumables(h);
    if (this.torch.refl) this.torch.refl.visible = false;
    this.chamber.visible = style === 'ebw';

    const arcCol = style === 'ofw' && h.flameType === 'reducing' ? 0xffc070 : ARC_COLORS[style] || 0xffd08a;
    this.arcLight.color.setHex(arcCol);
    this._setMatColor(this.glowCore?.material, arcCol);
    this._setMatColor(this.glowHalo?.material, arcCol);

    // 4) Kaynak metali, üst dikiş dalgaları ve yüzey ısı renklenmesi
    const beadHex = parseHex(h.beadColorHex);
    this._setMatColor(this.beadMat, beadHex);
    this._setMatPbr(this.weldBodyMat, {
      color: mixHex(beadHex, look.color, 0.15),
      metalness: Math.min(0.92, Math.max(0.72, look.metalness * 0.94)),
      roughness: Math.max(0.24, Math.min(0.42, look.roughness * 0.72))
    });
    this.heatU.uHazTint.value.setHex(parseHex(h.hazTintHex, 0xf97316));
    this.heatU.uWidth.value = layout === 'lap' ? Math.max(fz.nw * 1.4, 0.15) : Math.max(fz.cw2 + fz.hazU, 0.22);
    this.heatU.uBeadHalf.value = layout === 'lap' ? 0.0 : fz.cw2;
    this.heatU.uHazU.value = fz.hazU;
    this.heatU.uClean.value = h.showCathodicCleaning ? 1 : 0;
    this.heatU.uSpot.value = layout === 'lap' ? 1 : 0;
    this.coolTime = COOL_TIME[ev.coolingRate?.code] || 2.4;
    this.heatU.uDecay.value = this.coolTime * 0.45;
    this.weldBodyU.uDecay.value = this.coolTime * 0.4;
    this.spatter = spatterLevel(h);
    this.smokeLevel = h.showZnFume ? 1 : style === 'stick' || style === 'fcaw' ? 0.35 : style === 'ofw' ? 0.12 : 0;

    this._applySlagStyle(h);
    this._buildWeldBody();
    this._layoutBead();
    if (layout === 'lap') {
      this.spotMarks.forEach((m) => {
        m.userData.disc.scale.setScalar(fz.nw * 1.15 + 0.03);
        m.userData.ring.scale.setScalar(fz.nw * 1.15 + 0.03);
      });
    }
    if (this.sectionOn) {
      this._resizeSectionCanvas(fz.T, 2 * PLATE_W, null, null, 'x');
      this._buildSectionCaps();
      this._drawSection();
      this._sectionDirty = false;
    } else {
      this._sectionDirty = true;
    }
    this._syncThermalMaterials();
    if (wasSS && this.sectionOn && this.preset === 'section') {
      this.setCameraPreset('section');
    }
  }

  _computeGeometry(ev, layout = this.layout) {
    const p = ev.penetration || {};
    const thMm = Math.max(0.8, Number(ev.params?.thickness) || 6);
    const depthMm = Math.max(0.35, Number(p.depthMm) || 2.0);
    const widthMm = Math.max(0.35, Number(p.widthMm) || 3.0);
    const hazMm = Math.max(0.3, Number(ev.hazWidthMm) || 1.5);
    const codes = new Set((ev.defects || []).map((d) => d.code));
    const lof = codes.has('lack_of_fusion');
    const shape = p.profileShape || 'standard';
    const keyhole = shape === 'keyhole';

    // 1) Gerçekçi ve yalnızca malzeme kalınlığına (thickness) bağlı 3B plaka kalınlığı (sahne birimi)
    let T;
    if (layout === 'lap') {
      // İki üst üste ince sac (0.9 mm -> 0.24, 2 mm -> 0.30, 4 mm -> 0.38)
      T = clamp(0.18 + Math.pow(thMm, 0.72) * 0.068, 0.22, 0.48);
    } else {
      T = clamp(0.11 + 0.072 * Math.pow(thMm, 0.76), 0.20, 1.02);
    }

    const ellipse = (cx, cy, rx, ry, n = 64) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      });

    // --- RSW Bindirme (Lap) ---
    if (layout === 'lap') {
      const tDisp = Math.max(thMm * 2, depthMm * 1.15, 1.8);
      const k = T / tDisp;
      const nh = clamp(depthMm * k * 0.52, T * 0.14, T * 0.40) * (lof ? 0.46 : 1);
      const nw = clamp(widthMm * k * 0.5, T * 0.45, 0.52) * (lof ? 0.55 : 1);
      const hazU = clamp(hazMm * k, 0.038, 0.28);
      const poly = ellipse(0, -T / 2, nw, nh);
      const hazLapPolys = (s) => {
        const rx = nw + s;
        const ry = nh + s * 0.78;
        const topPts = [];
        const botPts = [];
        const N = 48;
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI; // 0..PI (üst yarım)
          topPts.push([clamp(Math.cos(a) * rx, -0.79, PLATE_W - 0.01), clamp(-T / 2 + Math.sin(a) * ry, -T / 2, -0.001)]);
        }
        for (let i = 0; i <= N; i++) {
          const a = Math.PI + (i / N) * Math.PI; // PI..2PI (alt yarım)
          botPts.push([clamp(Math.cos(a) * rx, -PLATE_W + 0.01, 0.79), clamp(-T / 2 + Math.sin(a) * ry, -T + 0.001, -T / 2)]);
        }
        return [topPts, botPts];
      };
      return {
        T, k, tDisp, wU: nw * 2, hazU, dU: nh * 2, dFill: nh * 2, nh, nw,
        gRoot: 0, gTop: 0, rootFace: 0, rootDrop: 0, full: !lof, lof, codes, layout,
        cw2: nw, crownH: 0, fzPoly: poly, fzPolyCrown: poly,
        hazBandPolys: hazLapPolys, hazPoly: (s) => ellipse(0, -T / 2, nw + s, nh + s * 0.78)
      };
    }

    // --- Alın Birleştirmeleri (V-ağız & Küt Işın) ---
    // Hatasız kaynakta (!lof) kaynak metali köke kadar boşluksuz birleşir ve D/G oranını birebir korur.
    // Kök boşluğu SADECE lack_of_fusion hatası gerçekten üretildiğinde çizilir.
    const full = !lof;
    const dFill = full ? T : T * clamp(depthMm / Math.max(thMm, depthMm * 1.9), 0.22, 0.56);
    const k = dFill / depthMm;
    const tDisp = T / k;
    const wU = clamp(widthMm * k, keyhole ? 0.044 : 0.14, PLATE_W * 1.04);
    const hazU = clamp(hazMm * k, keyhole ? 0.03 : 0.05, Math.max(0.12, PLATE_W * 0.68 - wU * 0.50));
    const dU = dFill;

    // Dinamik V-ağız / küt alın geometrisi (plaka kalınlığı ve kaynak genişliğiyle orantılı)
    let gRoot = 0.004;
    let gTop = 0.004;
    let rootFace = 0;
    if (layout === 'v') {
      rootFace = T * 0.16;
      gRoot = lof ? clamp(T * 0.068, 0.018, 0.048) : clamp(T * 0.038, 0.012, 0.028);
      const stdBevelTop = gRoot + (T - rootFace) * 0.42;
      gTop = lof
        ? clamp(stdBevelTop, 0.065, T * 0.48)
        : clamp(Math.min(stdBevelTop, wU * 0.40), gRoot + 0.028, wU * 0.42);
    } else if (layout === 'square') {
      gRoot = gTop = lof ? clamp(T * 0.032, 0.014, 0.034) : 0.004;
    }

    const plateInner = (yy) => {
      if (layout === 'square') return gRoot;
      if (yy < T - rootFace) return lerp(gTop, gRoot, yy / Math.max(0.001, T - rootFace));
      return gRoot;
    };

    const hw = wU / 2;
    const rootHalf = full
      ? (keyhole ? Math.max(wU * 0.36, gRoot + 0.012) : Math.max(gRoot + 0.024, wU * 0.17))
      : 0;
    const rootDrop = full
      ? (keyhole ? clamp(T * 0.025, 0.008, 0.02) : clamp(T * 0.055, 0.014, 0.034))
      : 0;

    const half = (yy) => {
      const t = clamp(yy / Math.max(dFill, 0.001), 0, 1);
      let h;
      if (keyhole) {
        // EBW / LBW dar derin 20:1 / 12:1 anahtar deliği (üstte hafif çivi başı + paralel dar gövde)
        const stem = Math.max(hw * 0.56, rootHalf);
        const flare = hw * 0.62 * Math.exp(-t * 10.5);
        h = full ? stem + flare : (stem + flare) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 5)));
      } else if (shape === 'deep_v') {
        h = full ? lerp(hw, rootHalf, Math.pow(t, 0.85)) : hw * Math.pow(Math.max(0, 1 - t), 0.78);
      } else if (shape === 'wide_shallow') {
        h = full
          ? Math.max(rootHalf, hw * Math.pow(Math.max(0, 1 - Math.pow(t, 2.1)), 0.42))
          : hw * Math.pow(Math.max(0, 1 - Math.pow(t, 2.2)), 0.5);
      } else {
        // Standart yayvan ark havuzu — hatasızda köke kadar pürüzsüz daralan tam birleşme
        h = full ? lerp(rootHalf, hw, Math.pow(1 - t, 0.62)) : hw * Math.sqrt(Math.max(0, 1 - t * t));
      }
      if (full) {
        // Hatasız kaynakta kaynak metali V-ağzın duvarlarını daima eritip kapsar (boşluksuz temas)
        h = Math.max(h, plateInner(Math.min(yy, T)) + 0.018);
      }
      return Math.max(h, 0.004);
    };

    const N = 40;
    const right = [];
    for (let i = 0; i <= N; i++) {
      const yy = (dFill * i) / N;
      right.push([half(yy), -yy]);
    }
    const left = right.slice().reverse().map(([z, y]) => [-z, y]);

    // Kök geçişi (sadece tam nüfuziyetli hatasız kaynakta hafif kök takviyesi)
    const rootArc = [];
    if (full && rootDrop > 0) {
      const rSpan = right[right.length - 1][0];
      for (let i = 1; i < 12; i++) {
        const a = (i / 12) * Math.PI; // 0..PI (+rSpan -> -rSpan)
        rootArc.push([rSpan * Math.cos(a), -T - rootDrop * Math.sin(a)]);
      }
    }

    const cw2 = right[0][0];
    const crownH = keyhole
      ? clamp(T * 0.036, 0.012, 0.025)
      : ev.params.method === 'SAW'
      ? clamp(T * 0.14, 0.048, 0.11)
      : clamp(T * 0.15, 0.034, 0.082);

    const crown = [];
    for (let i = 1; i < 24; i++) {
      const a = Math.PI - (i / 24) * Math.PI; // PI -> 0 (-cw2 -> +cw2)
      crown.push([cw2 * Math.cos(a), crownH * Math.sin(a)]);
    }

    const fzPoly = [...right, ...rootArc, ...left];
    const fzPolyCrown = [...right, ...rootArc, ...left, ...crown];

    // ITAB (HAZ) şeritleri: sol ve sağ plakaların KATI GÖVDESİ içine sıkıca kırpılmış (sıfır boşluk, taşma yok!)
    const hazBandPolys = (s) => {
      const yMax = full ? T : Math.min(dFill + s, T);
      const outerR = [];
      const innerR = [];
      const M = 36;
      for (let i = 0; i <= M; i++) {
        const yy = (yMax * i) / M;
        const pIn = plateInner(yy);
        let zIn;
        let zOut;
        if (yy <= dFill) {
          const hVal = half(yy);
          zIn = Math.max(pIn, hVal) - 0.002;
          zOut = Math.min(hVal + s, PLATE_W - 0.004);
        } else {
          const frac = clamp((yy - dFill) / Math.max(0.001, s), 0, 1);
          const arc = s * Math.sqrt(Math.max(0, 1 - frac * frac));
          zIn = pIn;
          zOut = Math.min(Math.max(half(dFill) + arc, pIn + arc * 0.85), PLATE_W - 0.004);
        }
        if (zOut > zIn + 0.002) {
          outerR.push([zOut, -yy]);
          innerR.push([zIn, -yy]);
        }
      }
      if (outerR.length < 2) return [];
      const polyR = [...outerR, ...innerR.slice().reverse()];
      const polyL = polyR.map(([z, y]) => [-z, y]).reverse();
      return [polyR, polyL];
    };

    // Tekil dış ITAB konturu (kesik çizgi sınırı için — sadece katı plaka sınırları içinde)
    const hazOuterEdges = (s) => {
      const yMax = full ? T : Math.min(dFill + s, T);
      const rightEdge = [];
      const M = 36;
      for (let i = 0; i <= M; i++) {
        const yy = (yMax * i) / M;
        const pIn = plateInner(yy);
        let zOut;
        if (yy <= dFill) {
          zOut = Math.min(half(yy) + s, PLATE_W - 0.004);
        } else {
          const frac = clamp((yy - dFill) / Math.max(0.001, s), 0, 1);
          const arc = s * Math.sqrt(Math.max(0, 1 - frac * frac));
          zOut = Math.min(Math.max(half(dFill) + arc, pIn + arc * 0.85), PLATE_W - 0.004);
        }
        rightEdge.push([zOut, -yy]);
      }
      const leftEdge = rightEdge.map(([z, y]) => [-z, y]);
      return [rightEdge, leftEdge];
    };

    return {
      T, k, tDisp, wU, hazU, dU, dFill, full, lof, codes, layout,
      gRoot, gTop, rootFace, rootDrop, plateInner, half, cw2, crownH,
      fzPoly, fzPolyCrown, hazBandPolys, hazOuterEdges
    };
  }

  _buildWeldBody() {
    if (this.weldBody) {
      this._thermalSaved?.delete(this.weldBody);
      this.scene.remove(this.weldBody);
      this.weldBody.geometry.dispose();
      this.weldBody = null;
    }
    const fz = this.fz;
    if (!fz || this.layout === 'lap') return;
    const shape = new THREE.Shape(fz.fzPolyCrown.map(([z, y]) => new THREE.Vector2(z, y)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 8 });
    geo.rotateY(-Math.PI / 2);
    geo.translate(1, 0, 0);
    const m = new THREE.Mesh(geo, this.weldBodyMat);
    m.position.set(WELD_X0 - 0.002, 0, 0);
    m.scale.set(0.001, 1, 1);
    m.castShadow = true;
    m.receiveShadow = true;
    m.renderOrder = 2;
    m.visible = false;
    this.scene.add(m);
    this.weldBody = m;
  }

  _updateSawFluxColors(fluxType = 'saw_basic') {
    const key = fluxType === 'saw_rutile' ? 'saw_rutile' : 'saw_basic';
    if (!this.flux || !this._fluxShade || this._fluxTintKey === key) return;
    this._fluxTintKey = key;
    const col = new THREE.Color();
    for (let i = 0; i < FLUX_N; i++) {
      const r = this._fluxShade[i];
      if (key === 'saw_rutile') {
        // Rutil SAW tozu: sıcak altın-bej / açık kahve granüller
        col.setHSL(0.08 + r * 0.025, 0.36 + r * 0.16, 0.42 + r * 0.18);
      } else {
        // Bazik SAW tozu: serin mineral krem-gri granüller
        col.setHSL(0.11 + r * 0.02, 0.10 + r * 0.08, 0.48 + r * 0.16);
      }
      this.flux.setColorAt(i, col);
    }
    if (this.flux.instanceColor) this.flux.instanceColor.needsUpdate = true;
  }

  _applyTorchConsumables(h) {
    const t = this.torch;
    if (!t || !h) return;

    // 1) SMAW — Seçili örtü (flux) tipine göre dış örtü rengi, dokusu ve çapı
    if (this.style === 'stick' && t.fluxMat) {
      const ft = h.fluxType || 'basic';
      if (ft === 'cellulosic') {
        this._setMatPbr(t.fluxMat, { color: 0x6f3628, roughness: 0.90, metalness: 0.03 });
        this._setMatColor(t.idBandMat, 0xdc2626);
        t.fluxRadius = 0.033;
      } else if (ft === 'rutile') {
        this._setMatPbr(t.fluxMat, { color: 0xd6d1c6, roughness: 0.70, metalness: 0.04 });
        this._setMatColor(t.idBandMat, 0xf59e0b);
        t.fluxRadius = 0.038;
      } else {
        // Bazik (E7018): mat krem-gri, daha kalın kaplama
        this._setMatPbr(t.fluxMat, { color: 0xbcb5a6, roughness: 0.95, metalness: 0.02 });
        this._setMatColor(t.idBandMat, 0x3b82f6);
        t.fluxRadius = 0.044;
      }
      if (t.rod) t.rod.scale.set(t.fluxRadius, Math.max(0.2, (t.rodLen || 1.08) - 0.10), t.fluxRadius);
      if (t.idBand) t.idBand.scale.set(t.fluxRadius, 1, t.fluxRadius);
    }

    // 2) TIG — Kutuplama ve kullanıcı seçimine göre 3B tungsten çapı, uç geometrisi, erime ve ilave tel rengi
    if (this.style === 'tig' && t.tungstenShaft) {
      const eff = h.tungstenEffectiveId || 'W_16';
      const isThick = eff === 'W_40';
      const isMid = eff === 'W_24';
      const rShaft = isThick ? 0.046 : isMid ? 0.026 : 0.014;
      t.tungstenShaft.scale.set(rShaft, 1, rShaft);
      if (t.tipPointed) t.tipPointed.visible = !isMid && !isThick;
      if (t.tipRounded) t.tipRounded.visible = isMid;
      if (t.tipBalled) t.tipBalled.visible = isThick;

      if (h.tungstenMelting) {
        this._setMatEmissive(t.tungstenMat, 0xff6b1a, 1.35);
        if (t.meltTipGlow) t.meltTipGlow.visible = true;
        if (t.tungstenDrop) {
          t.tungstenDrop.visible = true;
          t.tungstenDrop.position.set(0, t.tip - 0.004, 0);
        }
      } else if (h.tungstenOverheated) {
        this._setMatEmissive(t.tungstenMat, 0xff4500, 0.55);
        if (t.meltTipGlow) t.meltTipGlow.visible = false;
        if (t.tungstenDrop) t.tungstenDrop.visible = false;
      } else {
        this._setMatEmissive(t.tungstenMat, 0xff6a1a, 0);
        if (t.meltTipGlow) t.meltTipGlow.visible = false;
        if (t.tungstenDrop) t.tungstenDrop.visible = false;
      }

      if (t.fillerMat && h.wireColorHex) {
        this._setMatColor(t.fillerMat, parseHex(h.wireColorHex, 0xd0dae4));
      }
      if (t.fillerPivot) {
        t.fillerPivot.visible = h.showFillerRod !== false;
      }
    }

    // 3) MIG / FCAW — İlave tel rengi
    if ((this.style === 'mig' || this.style === 'fcaw') && t.wireMat && h.wireColorHex) {
      this._setMatColor(t.wireMat, parseHex(h.wireColorHex, 0xb98a52));
    }

    // 4) SAW — Granüler toz ve huni dolum rengi (Bazik vs Rutil)
    if (this.style === 'saw') {
      const fType = h.fluxType === 'saw_rutile' ? 'saw_rutile' : 'saw_basic';
      this._updateSawFluxColors(fType);
      const powHex = parseHex(h.powderColorHex, fType === 'saw_rutile' ? 0xcca774 : 0xcfc9bc);
      this._setMatColor(t.hopperPowderMat, powHex);
      this._setMatColor(t.fluxStreamMat, powHex);
    }
  }

  _applySlagStyle(h) {
    if (!this.slagMat || !h) return;
    const st = h.slagStyle || 'basic';
    if (st === 'basic') {
      // Bazik (E7018): kalın, koyu mat koruyucu cüruf
      this._setMatPbr(this.slagMat, { color: 0x1e1916, metalness: 0.06, roughness: 0.96, opacity: 0.96, transparent: true });
    } else if (st === 'rutile') {
      // Rutil (E6013): orta kalınlıkta pürüzsüz, yarı parlak camsı cüruf
      this._setMatPbr(this.slagMat, { color: 0x3f352e, metalness: 0.28, roughness: 0.34, opacity: 0.88, transparent: true });
    } else if (st === 'cellulosic') {
      // Selülozik (E6010): çok ince ve seyrek/parçalı cüruf
      this._setMatPbr(this.slagMat, { color: 0x523f32, metalness: 0.12, roughness: 0.78, opacity: 0.58, transparent: true });
    } else if (st === 'saw_rutile') {
      this._setMatPbr(this.slagMat, { color: 0x3b2d22, metalness: 0.24, roughness: 0.36, opacity: 0.90, transparent: true });
    } else if (st === 'saw_basic') {
      this._setMatPbr(this.slagMat, { color: 0x221f1c, metalness: 0.10, roughness: 0.78, opacity: 0.92, transparent: true });
    } else {
      this._setMatPbr(this.slagMat, { color: 0x2e2620, metalness: 0.15, roughness: 0.88, opacity: 0.90, transparent: true });
    }
  }

  _layoutBead() {
    const fz = this.fz;
    const d = new THREE.Object3D();
    const xStart = WELD_X0 + 0.03;
    const xEnd = WELD_X1 - 0.03;
    const seg = (xEnd - xStart) / (BEAD_N - 1);
    const bw = this.layout === 'lap' ? 0.01 : fz.cw2 * 0.94;
    const bh = this.layout === 'lap' ? 0.01 : Math.max(fz.crownH * 0.92, 0.014);
    const slagSt = this.hints?.slagStyle || 'basic';
    const slagRnd = mulberry32(1337);
    for (let i = 0; i < BEAD_N; i++) {
      const x = lerp(xStart, xEnd, i / (BEAD_N - 1));
      const rip = 1 + 0.045 * Math.sin(i * 1.65);
      d.position.set(x, bh * 0.14, 0);
      d.rotation.set(0, 0, 0);
      d.scale.set(seg * 1.75, bh * rip, bw * (1 + 0.025 * Math.sin(i * 0.9)));
      d.updateMatrix();
      this.bead.setMatrixAt(i, d.matrix);

      // Örtü tipine göre 3B cüruf kabuğu kalınlık, genişlik ve süreklilik profili
      if (slagSt === 'cellulosic') {
        const keep = slagRnd() > 0.48;
        if (!keep) {
          d.position.set(x, -10, 0);
          d.scale.set(0.0001, 0.0001, 0.0001);
        } else {
          d.position.set(x, bh * 0.16, (slagRnd() - 0.5) * bw * 0.25);
          d.scale.set(seg * 1.15, bh * 0.62 + 0.002, bw * 0.82);
        }
      } else if (slagSt === 'basic') {
        const lump = 1 + 0.10 * Math.sin(i * 0.95);
        d.position.set(x, bh * 0.24, 0);
        d.scale.set(seg * 1.95, bh * rip * 1.38 * lump + 0.009, bw * 1.16);
      } else if (slagSt === 'rutile') {
        d.position.set(x, bh * 0.19, 0);
        d.scale.set(seg * 1.85, bh * 1.08 + 0.004, bw * 1.05);
      } else {
        d.position.set(x, bh * 0.18, 0);
        d.scale.set(seg * 1.85, bh * rip * 1.12 + 0.004, bw * 1.05);
      }
      d.updateMatrix();
      this.slag.setMatrixAt(i, d.matrix);
    }
    this.bead.instanceMatrix.needsUpdate = true;
    this.slag.instanceMatrix.needsUpdate = true;
  }

  _resetWeldVisuals() {
    if (this.isSolidState) {
      this._resetSolidStateVisuals();
      return;
    }
    this.bead.count = 0;
    this.slag.count = 0;
    this.flux.count = 0;
    this.beadHeat.fill(0);
    this.beadHeatAttr.needsUpdate = true;
    this.heatU.uHeat.value = 0;
    this.heatU.uResidual.value = 0;
    this.heatU.uTorchX.value = WELD_X0;
    this.weldBodyU.uHeat.value = 0;
    this.weldBodyU.uTorchX.value = WELD_X0;
    this.hasWeld = false;
    this.preview = false;
    this.torchParked = false;
    this.torchParkAnim = null;
    this.fluxRemoveAt = -1;
    this.reachX = WELD_X0 - 0.05;
    this.spotMarks.forEach((m) => {
      m.visible = false;
      m.userData.heat = 0;
      const dm = m.userData.disc?.material;
      if (dm && 'emissiveIntensity' in dm) dm.emissiveIntensity = 0;
    });
    this._setArcVisible(false);
    const startX = this.layout === 'lap' ? CUT_X - 2 * RSW_PITCH : WELD_X0;
    this._setTorchX(startX);
    if (this.torch?.upper) this.torch.upper.position.y = RSW_OPEN;
    if (this.torch?.rod) {
      const r = this.torch.fluxRadius || 0.042;
      this.torch.rodLen = 1.08;
      this.torch.rod.scale.set(r, 0.98, r);
      if (this.torch.coreRod) this.torch.coreRod.scale.y = 1.16;
      if (this.torch.idBand) {
        this.torch.idBand.scale.set(r, 1, r);
        this.torch.idBand.position.y = this.torch.tip + 0.95;
      }
      this.torch.holder.position.y = this.torch.tip + this.torch.rodLen;
      this.torch.group.rotation.z = this.torch.tilt;
    }
    if (this.torch?.fillerRod) {
      this.torch.fillerRod.position.x = 0;
    }
    if (this.torch?.fluxStream) {
      this.torch.fluxStream.visible = false;
    }
    if (this.style === 'saw') {
      // SAW başlangıçta huni önünde hazır küçük bir granüler toz tepeciği görünsün
      let lo = 0;
      let hi = FLUX_N;
      const lim = WELD_X0 + 0.65;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (this.fluxX[mid] < lim) lo = mid + 1; else hi = mid;
      }
      this.flux.count = lo;
    }
    if (this.torch?.nugget) this.torch.nugget.visible = false;
    this._applyTorchConsumables(this.hints);
    this._updateWeldReach();
  }

  _fillPreview() {
    if (this.isSolidState) {
      this._fillSolidStatePreview();
      return;
    }
    if (this.hasWeld || this.weld || !this.ev) return;
    this.preview = true;
    if (this.layout === 'lap') {
      this.spotMarks.forEach((m) => { m.visible = true; });
    } else {
      this.bead.count = BEAD_N;
      this.beadHeat.fill(0);
      this.beadHeatAttr.needsUpdate = true;
      this.slag.count = this.hints?.hasSlag ? BEAD_N : 0;
      this.heatU.uTorchX.value = WELD_X1 + 0.02;
      this.heatU.uResidual.value = 1;
      this.weldBodyU.uHeat.value = 0;
    }
    this.reachX = WELD_X1 + 0.02;
    this._updateWeldReach();
  }

  _setArcVisible(on) {
    const t = this.torch;
    if (t) {
      t.arcs.forEach((m) => { m.visible = on; });
      if (t.keyhole) t.keyhole.visible = on && !!this.hints?.showKeyhole;
      if (t.flame) t.flame.visible = true;
      if (t.refl) t.refl.visible = on && !!this.hints?.showLaserReflection;
      if (t.fluxStream) t.fluxStream.visible = on && this.style === 'saw';
      if (!on && this.style === 'tig') {
        const melting = Boolean(this.hints?.tungstenMelting);
        if (t.meltTipGlow) t.meltTipGlow.visible = melting;
        if (t.tungstenDrop) {
          t.tungstenDrop.visible = melting;
          t.tungstenDrop.position.set(0, t.tip - 0.004, 0);
        }
      }
    }
    this.pool.visible = on && this.layout !== 'lap';
    this.glowCore.visible = this.glowHalo.visible = on;
    if (!on) this.arcLight.intensity = 0;
  }

  _syncTorchVisibility() {
    if (this.isSolidState) {
      Object.values(this.torches).forEach((t) => { t.group.visible = false; });
      if (this.ssGroups.FSW?.userData?.tool) {
        const hideTool = this.sectionOn && (!this.weld || this.torchX > CUT_X + 0.14);
        this.ssGroups.FSW.userData.tool.visible = !hideTool;
      }
      if (this.ssGroups.DFW?.userData?.upperPress) {
        this.ssGroups.DFW.userData.upperPress.visible = !this.sectionOn;
      }
      return;
    }
    if (!this.torch) return;
    const hideInSection = this.sectionOn && (!this.weld || this.torchX > CUT_X + 0.12);
    this.torch.group.visible = !hideInSection;
  }

  _setTorchX(x) {
    this.torchX = x;
    if (this.torch) this.torch.group.position.set(x, 0, 0);
    this._syncTorchVisibility();
  }

  _parkPose() {
    if (this.style === 'rsw') {
      return new THREE.Vector3(PLATE_L / 2 + 0.55, 0.14, 0);
    }
    if (this.style === 'ebw') {
      return new THREE.Vector3(WELD_X1 + 0.25, 0.46, -0.95);
    }
    if (this.style === 'lbw') {
      return new THREE.Vector3(WELD_X1 + 0.35, 0.58, -1.05);
    }
    return new THREE.Vector3(WELD_X1 + 0.35, 0.82, -1.12);
  }

  _updateTorchPark(dt) {
    const a = this.torchParkAnim;
    if (!a || !this.torch) return;
    a.t = Math.min(1, a.t + dt / a.dur);
    const e = easeInOut(a.t);
    this.torch.group.position.lerpVectors(a.from, a.to, e);
    if (this.torch.upper) {
      this.torch.upper.position.y = lerp(RSW_OPEN, RSW_OPEN + 0.18, e);
    }
    if (a.t >= 1) this.torchParkAnim = null;
  }

  // -------------------------------------------------------------------------
  // Katı 3B Enine Kesit End-Cap'leri (Plakalar + ITAB + FZ + 3B Hatalar)
  // -------------------------------------------------------------------------
  _buildSectionCaps() {
    this._sectionCapBuildCount++;
    const grp = this.sectionCaps;
    while (grp.children.length) {
      const c = grp.children.pop();
      disposeTree(c);
    }
    this.sectionWeldGroup = null;
    const ev = this.ev;
    const fz = this.fz;
    if (!ev || !fz) return;

    const T = fz.T;
    const lap = this.layout === 'lap';
    const look = MATERIAL_LOOK[ev.params.material] || MATERIAL_LOOK.LOW_CARBON_STEEL;
    const hazHex = parseHex(this.hints.hazTintHex, 0xf97316);
    const beadHex = parseHex(this.hints.beadColorHex);
    const rng = mulberry32(hashStr(JSON.stringify(ev.params)) ^ 0x9e3779b9);

    const own = (o) => { o.userData.ownMat = true; return o; };
    const makeCapMesh = (pts, mat, xOff, renderOrder = 4) => {
      if (!pts || pts.length < 3) return null;
      // Shape(-z, y) + rotateY(+PI/2) -> world z = +z, normal = (+1, 0, 0)
      const shape = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
      const geo = new THREE.ShapeGeometry(shape, 16);
      geo.rotateY(Math.PI / 2);
      const m = own(new THREE.Mesh(geo, mat));
      m.position.x = CUT_X + xOff;
      m.renderOrder = renderOrder;
      return m;
    };

    // 1) Katı Ana Metal Kesit Kapakları (plakalar kesildiğinde içi boş kutu görünmez; farklı metalde çift ton!)
    const leftLook = look.left || look;
    const rightLook = look.right || look;
    const makePlateCapMat = (lk) => {
      const isBrightStainless = lk.color >= 0xb5c0cc && lk.roughness <= 0.28;
      return new THREE.MeshStandardMaterial({
        color: isBrightStainless ? mixHex(lk.color, 0xf8fafc, 0.42) : mixHex(lk.color, 0xcbd5e1, 0.16),
        emissive: isBrightStainless ? 0x263140 : 0x000000,
        emissiveIntensity: isBrightStainless ? 0.35 : 0,
        metalness: isBrightStainless ? 0.58 : Math.min(0.84, lk.metalness * 0.9),
        roughness: isBrightStainless ? 0.30 : Math.max(0.32, lk.roughness * 0.72),
        side: THREE.DoubleSide,
        envMapIntensity: 1.15
      });
    };
    for (const prof of this._plateProfiles(this.layout, fz)) {
      const avgZ = prof.reduce((acc, pt) => acc + pt[0], 0) / Math.max(1, prof.length);
      const m = makeCapMesh(prof, makePlateCapMat(avgZ >= 0 ? leftLook : rightLook), 0.001, 4);
      if (m) grp.add(m);
    }

    // 1b) Kesilen destek bloklarının ön uç kapakları (destek blokları da içi boş görünmesin)
    const supCapMat = new THREE.MeshStandardMaterial({
      color: 0x3b4450, metalness: 0.82, roughness: 0.48, side: THREE.DoubleSide
    });
    for (const side of [-1, 1]) {
      const topY = lap && side > 0 ? -T / 2 : -T;
      const cz = side * (PLATE_W - 0.34);
      const hwS = 0.19;
      const supProf = [[cz - hwS, TABLE_Y], [cz + hwS, TABLE_Y], [cz + hwS, topY], [cz - hwS, topY]];
      const sm = makeCapMesh(supProf, supCapMat.clone(), 0.0005, 3);
      if (sm) grp.add(sm);
    }
    supCapMat.dispose();

    // Kaynak kesite ulaştığında görünen iç grup (ITAB + FZ + Hatalar)
    const wg = (this.sectionWeldGroup = new THREE.Group());
    grp.add(wg);

    // 2) Katmanlı ITAB (HAZ) Bölgesi — FZ'yi dıştan sıkıca ve boşluksuz sarar, plaka dışına taşmaz
    const hazBands = [
      [1.0, 0.34, 0.16, 0.003],
      [0.64, 0.56, 0.24, 0.0045],
      [0.32, 0.78, 0.34, 0.006]
    ];
    for (const [frac, blend, emi, xOff] of hazBands) {
      const bandColor = mixHex(look.color, hazHex, blend);
      const bandPolys = fz.hazBandPolys(Math.max(fz.hazU * frac, 0.012));
      for (const poly of bandPolys) {
        const mat = new THREE.MeshStandardMaterial({
          color: bandColor,
          emissive: hazHex,
          emissiveIntensity: emi,
          metalness: 0.45,
          roughness: 0.42,
          side: THREE.DoubleSide
        });
        const m = makeCapMesh(poly, mat, xOff, 5);
        if (m) wg.add(m);
      }
    }

    // 3) Parlak Metalik Erimiş Kaynak Metali (FZ) Kesit Kapağı
    const fzMat = new THREE.MeshStandardMaterial({
      color: mixHex(beadHex, 0xf8fafc, 0.26),
      emissive: mixHex(beadHex, 0x94a3b8, 0.3),
      emissiveIntensity: 0.1,
      metalness: 0.78,
      roughness: 0.24,
      side: THREE.DoubleSide,
      envMapIntensity: 1.25
    });
    const fzCap = makeCapMesh(fz.fzPolyCrown, fzMat, 0.008, 6);
    if (fzCap) wg.add(fzCap);

    // 4) Kesit Düzlemi İçindeki Net 3B Hata Temsilleri (sadece gerçekten hata varsa)
    const sampleFZ = (tMin, tMax, zf) => {
      if (lap) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * 0.68;
        return [Math.cos(a) * r * fz.nw, -T / 2 + Math.sin(a) * r * fz.nh];
      }
      const yy = lerp(tMin, tMax, rng()) * fz.dFill;
      return [(rng() * 2 - 1) * zf * fz.half(yy), -yy];
    };
    const addCrackTube = (pts2d, colorHex, rad, xOff = 0.013) => {
      if (pts2d.length < 2) return;
      const pts3 = pts2d.map(([z, y]) => new THREE.Vector3(CUT_X + xOff, y, z));
      const curve = new THREE.CatmullRomCurve3(pts3);
      const back = own(new THREE.Mesh(
        new THREE.TubeGeometry(curve, Math.max(12, pts3.length * 3), rad * 1.4, 7, false),
        new THREE.MeshBasicMaterial({ color: 0x090c12, toneMapped: false })
      ));
      back.position.x = -rad * 0.9;
      back.renderOrder = 7;
      const core = own(new THREE.Mesh(
        new THREE.TubeGeometry(curve, Math.max(12, pts3.length * 3), rad, 8, false),
        new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false })
      ));
      core.position.x = rad * 0.35;
      core.renderOrder = 8;
      wg.add(back, core);
    };

    this._defectAnchors = {};
    for (const d of ev.defects || []) {
      const crit = d.severity === 'critical';
      if (d.code === 'porosity' || d.code === 'zn_vaporization') {
        const zn = d.code === 'zn_vaporization';
        const n = zn ? 16 : crit ? 12 : 7;
        const maxR = Math.min(T * 0.06, fz.cw2 * 0.22);
        const minR = Math.max(0.008, maxR * 0.45);
        for (let i = 0; i < n; i++) {
          const [z, y] = zn ? sampleFZ(0.08, 0.42, 0.68) : sampleFZ(0.14, 0.8, 0.65);
          const r = lerp(minR, maxR, rng());
          const pit = own(new THREE.Mesh(
            new THREE.SphereGeometry(r, 14, 10),
            new THREE.MeshStandardMaterial({ color: 0x05080d, emissive: 0x062030, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.4 })
          ));
          pit.scale.set(0.45, 1, 1);
          pit.position.set(CUT_X + 0.0105, y, z);
          pit.renderOrder = 7;
          const rim = own(new THREE.Mesh(
            new THREE.TorusGeometry(r, Math.max(0.0022, r * 0.22), 8, 20),
            new THREE.MeshBasicMaterial({ color: zn ? 0xa7f3d0 : 0x38bdf8, toneMapped: false })
          ));
          rim.rotation.y = Math.PI / 2;
          rim.position.set(CUT_X + 0.012, y, z);
          rim.renderOrder = 8;
          wg.add(pit, rim);
          if (i === 0) this._defectAnchors[d.code] = [z, y];
        }
      } else if (d.code === 'hot_crack') {
        const pts = [];
        const amp = Math.min(0.014, fz.cw2 * 0.16);
        if (lap) {
          for (let i = 0; i <= 10; i++) {
            pts.push([lerp(-fz.nw * 0.62, fz.nw * 0.62, i / 10), -T / 2 + (i % 2 ? 1 : -1) * Math.min(0.012, fz.nh * 0.2)]);
          }
        } else {
          for (let i = 0; i <= 10; i++) {
            pts.push([(i % 2 ? 1 : -1) * amp * (0.6 + rng() * 0.6), -lerp(0.08, 0.82, i / 10) * fz.dFill]);
          }
        }
        addCrackTube(pts, 0xff2e2e, clamp(T * 0.016, 0.005, 0.012));
        this._defectAnchors[d.code] = pts[3];
      } else if (d.code === 'cold_crack') {
        if (lap) {
          const pts = [];
          for (let i = 0; i <= 6; i++) {
            pts.push([fz.nw + (i / 6) * fz.hazU * 0.85, clamp(-T / 2 + (i % 2 ? 0.008 : -0.008) - i * 0.004, -T + 0.01, -0.01)]);
          }
          addCrackTube(pts, 0xff2d6f, clamp(T * 0.014, 0.0045, 0.011));
          this._defectAnchors[d.code] = pts[2];
        } else {
          const y0 = fz.dFill * 0.48;
          const z0 = fz.half(y0) + 0.008;
          const pts = [];
          for (let i = 0; i <= 7; i++) {
            const frac = i / 7;
            const y = clamp(-(y0 + frac * Math.min(T - y0 - 0.02, T * 0.28)) + (i % 2 ? 0.008 : -0.008), -T + 0.015, -0.015);
            pts.push([-(z0 + frac * fz.hazU * 0.72), y]);
          }
          addCrackTube(pts, 0xff2d6f, clamp(T * 0.015, 0.005, 0.012));
          const toe = [];
          for (let i = 0; i <= 5; i++) {
            const frac = i / 5;
            toe.push([fz.cw2 + 0.012 + frac * fz.hazU * 0.3 + (i % 2 ? 0.007 : -0.004), -frac * Math.min(T * 0.35, 0.16)]);
          }
          addCrackTube(toe, 0xff2d6f, clamp(T * 0.013, 0.0045, 0.01));
          this._defectAnchors[d.code] = pts[3];
        }
      } else if (d.code === 'lack_of_fusion') {
        // Kök boşluğu SADECE lack_of_fusion hatası varken çizilir!
        if (lap) {
          const hGap = Math.max(0.012, T * 0.055);
          for (const side of [-1, 1]) {
            const span = Math.max(0.08, 0.78 - fz.nw);
            const m = own(new THREE.Mesh(
              new THREE.BoxGeometry(0.02, hGap, span),
              new THREE.MeshBasicMaterial({ color: 0x04070b, toneMapped: false })
            ));
            m.position.set(CUT_X + 0.009, -T / 2, side * (fz.nw + span / 2));
            m.renderOrder = 7;
            wg.add(m);
          }
          this._defectAnchors[d.code] = [fz.nw + 0.18, -T / 2];
        } else {
          const voidPts = [];
          const yTop = fz.dFill;
          for (let i = 0; i <= 10; i++) {
            const yy = lerp(yTop, T, i / 10);
            voidPts.push([fz.plateInner(yy), -yy]);
          }
          for (let i = 10; i >= 0; i--) {
            const yy = lerp(yTop, T, i / 10);
            voidPts.push([-fz.plateInner(yy), -yy]);
          }
          const voidMat = new THREE.MeshBasicMaterial({ color: 0x04070c, side: THREE.DoubleSide, toneMapped: false });
          const vm = makeCapMesh(voidPts, voidMat, 0.007, 7);
          if (vm) wg.add(vm);
          // Kök boşluğu vurgulu cyan sınır çerçevesi
          const rimPts = [...voidPts, voidPts[0]].map(([z, y]) => new THREE.Vector3(CUT_X + 0.013, y, z));
          const rimLine = own(new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(rimPts),
            new THREE.LineBasicMaterial({ color: 0x22d3ee, toneMapped: false })
          ));
          rimLine.renderOrder = 8;
          wg.add(rimLine);
          this._defectAnchors[d.code] = [0, -(yTop + T) / 2];
        }
      } else if (d.code === 'undercut') {
        if (!lap) {
          const cw = fz.cw2;
          const notchW = clamp(T * 0.12, 0.032, 0.07);
          const notchH = clamp(T * 0.11, 0.025, 0.055);
          for (const s of [1, -1]) {
            const tri = [[s * (cw - 0.004), 0.002], [s * (cw + notchW), 0.002], [s * (cw + notchW * 0.35), -notchH]];
            const nm = makeCapMesh(tri, new THREE.MeshBasicMaterial({ color: 0x06090f, side: THREE.DoubleSide, toneMapped: false }), 0.011, 7);
            if (nm) wg.add(nm);
            addCrackTube([tri[1], tri[2], tri[0]], 0xff9f1a, clamp(T * 0.012, 0.004, 0.009), 0.0135);
          }
          this._defectAnchors[d.code] = [-(cw + notchW * 0.5), -notchH * 0.45];
        }
      } else if (d.code === 'slag') {
        const n = crit ? 6 : 4;
        const radBase = clamp(T * 0.045, 0.014, 0.032);
        for (let i = 0; i < n; i++) {
          const [z, y] = sampleFZ(0.18, 0.72, 0.72);
          const m = own(new THREE.Mesh(
            new THREE.DodecahedronGeometry(radBase * (0.7 + rng() * 0.6), 0),
            new THREE.MeshStandardMaterial({ color: 0x4a3118, emissive: 0x3b1f08, emissiveIntensity: 0.45, roughness: 0.88 })
          ));
          m.scale.set(0.42, 0.75, 1.45);
          m.position.set(CUT_X + 0.011, y, z);
          m.rotation.set(rng() * 3, rng() * 3, rng() * 3);
          m.renderOrder = 7;
          wg.add(m);
          if (i === 0) this._defectAnchors[d.code] = [z, y];
        }
      } else if (d.code === 'oxide_defect') {
        const n = 7;
        for (let i = 0; i < n; i++) {
          const [z, y] = sampleFZ(0.12, 0.74, 0.68);
          const fl = own(new THREE.Mesh(
            new THREE.BoxGeometry(0.012, clamp(T * 0.025, 0.007, 0.016), clamp(fz.cw2 * 0.28, 0.028, 0.075)),
            new THREE.MeshStandardMaterial({ color: 0xdbe4ee, emissive: 0x475569, emissiveIntensity: 0.35, roughness: 0.4 })
          ));
          fl.position.set(CUT_X + 0.0115, y, z);
          fl.rotation.x = (rng() - 0.5) * 0.8;
          fl.renderOrder = 7;
          wg.add(fl);
          if (i === 0) this._defectAnchors[d.code] = [z, y];
        }
      } else if (d.code === 'tungsten_inclusion') {
        // Kesitte parlak gri-beyaz yüksek yoğunluklu tungsten kalıntısı noktaları
        const n = crit ? 8 : 5;
        const radBase = clamp(T * 0.036, 0.011, 0.026);
        for (let i = 0; i < n; i++) {
          const [z, y] = sampleFZ(0.14, 0.72, 0.62);
          const r = radBase * (0.65 + rng() * 0.65);
          const speck = own(new THREE.Mesh(
            new THREE.OctahedronGeometry(r, 1),
            new THREE.MeshStandardMaterial({
              color: 0xf1f5f9, emissive: 0xcbd5e1, emissiveIntensity: 0.6, metalness: 0.96, roughness: 0.16
            })
          ));
          speck.scale.set(0.45, 1.0, 1.15);
          speck.position.set(CUT_X + 0.0115, y, z);
          speck.renderOrder = 8;
          const halo = own(new THREE.Mesh(
            new THREE.TorusGeometry(r * 1.18, Math.max(0.0022, r * 0.2), 8, 18),
            new THREE.MeshBasicMaterial({ color: 0xf8fafc, toneMapped: false })
          ));
          halo.rotation.y = Math.PI / 2;
          halo.position.set(CUT_X + 0.0128, y, z);
          halo.renderOrder = 9;
          wg.add(speck, halo);
          if (i === 0) this._defectAnchors[d.code] = [z, y];
        }
      } else if (
        ['haz_softening', 'sensitization', 'sigma_phase', 'excess_ferrite', 'grain_growth', 'pwht_ineffective'].includes(d.code)
      ) {
        const zAnchor = lap
          ? -(fz.nw + fz.hazU * 0.48)
          : -(fz.half(fz.dFill * 0.4) + fz.hazU * 0.52);
        this._defectAnchors[d.code] = [clamp(zAnchor, -PLATE_W + 0.2, PLATE_W - 0.2), lap ? -T / 2 : -fz.dFill * 0.4];
      }
    }

    this._updateWeldReach();
  }

  _updateWeldReach() {
    const reach = this.reachX;
    if (this.weldBody) {
      const l = clamp(reach - WELD_X0 + 0.004, 0, PLATE_L + 0.004);
      this.weldBody.visible = this.layout !== 'lap' && l > 0.008;
      this.weldBody.scale.x = Math.max(l, 0.001);
    }
    const reachedSection = reach >= CUT_X - 0.04;
    if (this.sectionWeldGroup) {
      this.sectionWeldGroup.visible = reachedSection;
    }
    if (this.sectionOn && !this._sectionDirty && reachedSection !== this._lastSecReached) {
      this._lastSecReached = reachedSection;
      this._drawSection();
    } else {
      this._lastSecReached = reachedSection;
    }
  }

  // -------------------------------------------------------------------------
  // Canlı Enine Kesit Şeffaf Makro-Dağlama & CAD Ölçü/Etiket Katmanı
  // -------------------------------------------------------------------------
  _drawSection() {
    const ev = this.ev;
    const fz = this.fz;
    if (!ev || !fz || !this.secCtx) return;
    this._sectionDrawCount++;
    const cv = this.secCanvas;
    const g = this.secCtx;
    const W = cv.width;
    const H = cv.height;
    const T = fz.T;
    const lap = this.layout === 'lap';
    const X = (z) => ((PLATE_W - z) / (2 * PLATE_W)) * W; // ekranda sol = +z
    const Y = (y) => ((this.secY1 - y) / (this.secY1 - this.secY0)) * H;
    const ppu = W / (2 * PLATE_W);
    const path = (pts, close = true) => {
      if (!pts || pts.length < 2) return;
      g.beginPath();
      pts.forEach(([z, y], i) => (i ? g.lineTo(X(z), Y(y)) : g.moveTo(X(z), Y(y))));
      if (close) g.closePath();
    };
    const plates = this._plateProfiles(this.layout, fz);
    const hazHex = parseHex(this.hints.hazTintHex, 0xf97316);
    const font = (px, w = 600) => `${w} ${px}px "Segoe UI", Inter, Roboto, sans-serif`;
    const reached = this.reachX >= CUT_X - 0.04;

    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round';
    g.lineCap = 'round';

    const platesPath = () => {
      g.beginPath();
      plates.forEach((p) => {
        p.forEach(([z, y], i) => (i ? g.lineTo(X(z), Y(y)) : g.moveTo(X(z), Y(y))));
        g.closePath();
      });
    };

    // 1) Plaka dış hatları (keskin CAD kenar çizgisi)
    platesPath();
    g.strokeStyle = 'rgba(203,213,225,0.65)';
    g.lineWidth = 2.4;
    g.stroke();

    // RSW bindirme arayüzey çizgisi (çekirdek dışında)
    if (lap && reached) {
      g.save();
      g.strokeStyle = 'rgba(15,23,42,0.85)';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(X(0.8), Y(-T / 2)); g.lineTo(X(fz.nw), Y(-T / 2));
      g.moveTo(X(-fz.nw), Y(-T / 2)); g.lineTo(X(-0.8), Y(-T / 2));
      g.stroke();
      g.restore();
    }

    // Başlık
    g.font = font(26, 800);
    g.textAlign = 'left';
    g.fillStyle = '#f8fafc';
    g.fillText('ENİNE KESİT — MAKRO DAĞLAMA / RÖNTGEN', 100, 38);
    g.font = font(19, 500);
    g.fillStyle = '#94a3b8';
    g.fillText(
      `${ev.effectiveMethodLabel} • Kalınlık ${ev.params.thickness} mm • E = ${ev.heatInputKjMm} kJ/mm • ITAB ${ev.hazWidthMm} mm • ${ev.coolingRate?.class || ''} soğuma`,
      100,
      68
    );

    if (!reached) {
      g.font = font(21, 700);
      g.fillStyle = '#38bdf8';
      g.fillText('Torç kesit düzlemine (X = 0) ilerliyor…', 100, 118);
      this.secTex.needsUpdate = true;
      return;
    }

    // 2) Ergime bölgesi (FZ) kolonsal dendrit çizgileri ve parlak füzyon sınırı
    const fzPath = () => path(fz.fzPolyCrown);
    const cy = lap ? -T / 2 : -(fz.dFill * 0.38);
    g.save();
    fzPath();
    g.clip();
    g.strokeStyle = 'rgba(15,23,42,0.22)';
    g.lineWidth = 1.6;
    const bpts = fz.fzPoly;
    for (let i = 0; i < bpts.length; i += 2) {
      const [z, y] = bpts[i];
      g.beginPath();
      g.moveTo(X(z), Y(y));
      g.lineTo(X(lerp(z, 0, 0.58)), Y(lerp(y, cy, 0.58)));
      g.stroke();
    }
    g.restore();

    // Füzyon çizgisi (parlak beyaz kontur)
    fzPath();
    g.strokeStyle = 'rgba(248,250,252,0.88)';
    g.lineWidth = 2.6;
    g.stroke();

    // ITAB dış sınırı (kesikli çizgi — yalnızca katı plaka içinde)
    g.save();
    g.setLineDash([10, 8]);
    g.strokeStyle = rgba(hazHex, 0.95);
    g.lineWidth = 2.4;
    if (lap) {
      platesPath();
      g.clip();
      path(fz.hazPoly(fz.hazU));
      g.stroke();
    } else if (fz.hazOuterEdges) {
      for (const edge of fz.hazOuterEdges(fz.hazU)) {
        path(edge, false);
        g.stroke();
      }
    }
    g.restore();

    // RSW elektrot baskı izleri
    if (lap) {
      g.save();
      g.strokeStyle = 'rgba(248,250,252,0.55)';
      g.lineWidth = 2;
      for (const yy of [0, -T]) {
        g.beginPath();
        g.moveTo(X(fz.nw * 1.15), Y(yy));
        g.lineTo(X(-fz.nw * 1.15), Y(yy));
        g.stroke();
      }
      g.restore();
    }

    // 3) Ölçü çizgileri (D, G — evaluateWeld çıktısıyla birebir hizalı)
    const p = ev.penetration;
    const drawDimPill = (lines, x, y, align = 'center') => {
      g.save();
      const widths = lines.map((ln, idx) => {
        g.font = idx === 0 ? font(21, 700) : font(17, 500);
        return g.measureText(ln).width;
      });
      const maxW = Math.max(...widths);
      const padX = 11;
      const lineH = 23;
      const boxW = maxW + padX * 2;
      const boxH = lines.length * lineH + 10;
      const bxD = clamp(align === 'center' ? x - boxW / 2 : align === 'left' ? x : x - boxW, 60, W - 60 - boxW);
      const byD = clamp(y - boxH / 2, 85, H - 18 - boxH);
      g.fillStyle = 'rgba(8,12,18,0.88)';
      g.strokeStyle = 'rgba(226,232,240,0.52)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.roundRect(bxD, byD, boxW, boxH, 7);
      g.fill();
      g.stroke();
      g.textAlign = align === 'center' ? 'center' : 'left';
      lines.forEach((ln, idx) => {
        g.font = idx === 0 ? font(21, 700) : font(17, 500);
        g.fillStyle = idx === 0 ? '#f8fafc' : '#cbd5e1';
        const tx = align === 'center' ? bxD + boxW / 2 : bxD + padX;
        g.fillText(ln, tx, byD + 22 + idx * lineH);
      });
      g.restore();
    };
    g.strokeStyle = '#f1f5f9';
    g.fillStyle = '#f1f5f9';
    g.lineWidth = 2.2;
    const arrowV = (x, y1, y2) => {
      const span = Math.abs(y2 - y1);
      const ah = Math.min(10, span * 0.25);
      g.beginPath();
      g.moveTo(x, y1); g.lineTo(x, y2);
      g.moveTo(x - 6, y1 + ah); g.lineTo(x, y1); g.lineTo(x + 6, y1 + ah);
      g.moveTo(x - 6, y2 - ah); g.lineTo(x, y2); g.lineTo(x + 6, y2 - ah);
      g.stroke();
    };
    const arrowH = (y, x1, x2) => {
      const span = Math.abs(x2 - x1);
      const ah = Math.min(10, span * 0.3);
      g.beginPath();
      g.moveTo(x1, y); g.lineTo(x2, y);
      if (span > 16) {
        g.moveTo(x1 + ah, y - 6); g.lineTo(x1, y); g.lineTo(x1 + ah, y + 6);
        g.moveTo(x2 - ah, y - 6); g.lineTo(x2, y); g.lineTo(x2 - ah, y + 6);
      }
      g.stroke();
    };
    if (lap) {
      const ay = Y(0) - 22;
      arrowH(ay, X(fz.nw), X(-fz.nw));
      drawDimPill([`Çekirdek Ø ≈ ${p.widthMm} mm`], X(0), ay - 26, 'center');
    } else {
      const dx = X(-(fz.cw2 + clamp(fz.hazU * 0.5, 0.14, 0.44)));
      arrowV(dx, Y(0), Y(-fz.dFill));
      drawDimPill(
        [`D = ${p.depthMm} mm`, `(D/G = ${p.aspectRatio}:1${p.isKeyhole ? ' • keyhole' : ''})`],
        dx + 14,
        Y(-fz.dFill / 2),
        'left'
      );
      const wy = Y(fz.crownH) - 18;
      const halfG = Math.max(fz.cw2, 0.04);
      arrowH(wy, X(halfG), X(-halfG));
      drawDimPill([`G = ${p.widthMm} mm`], X(0), wy - 26, 'center');
    }

    // 4) Ölçek çubuğu (plakanın hemen alt-sol boşluğunda — kesiti asla kapatmaz)
    const mmBar = fz.k * ppu * 5 > 320 ? 1 : fz.k * ppu * 10 < 120 ? 10 : 5;
    const barPx = clamp(fz.k * ppu * mmBar, 40, 320);
    const bx = 110;
    const by = Y(-T) + 64;
    g.fillStyle = 'rgba(10,14,20,0.88)';
    g.strokeStyle = 'rgba(148,163,184,0.48)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.roundRect(bx - 10, by - 36, Math.max(barPx, 78) + 20, 46, 7);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(bx, by - 4, barPx, 6);
    g.font = font(19, 700);
    g.textAlign = 'left';
    g.fillText(`${mmBar} mm`, bx, by - 13);

    // 5) Bölge ve Hata Etiketleri
    const clipText = (txt, maxLen) => (txt.length > maxLen ? `${txt.slice(0, maxLen - 1).trimEnd()}…` : txt);
    const drawLabel = (text, anchor, color, lx, ly, align) => {
      g.font = font(21, 700);
      const tw = g.measureText(text).width;
      const boxW = tw + 24;
      let bxL = align === 'left' ? lx : lx - boxW;
      bxL = clamp(bxL, 80, W - 80 - boxW);
      g.fillStyle = 'rgba(8,12,18,0.92)';
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(bxL, ly - 18, boxW, 34, 8);
      g.fill();
      g.stroke();
      g.fillStyle = color;
      g.textAlign = 'left';
      g.fillText(text, bxL + 12, ly + 7);
      if (anchor) {
        const ax = X(anchor[0]);
        const ay = Y(anchor[1]);
        const sx = align === 'left' ? bxL + boxW : bxL;
        g.beginPath();
        g.moveTo(sx, ly);
        g.lineTo(ax, ay);
        g.stroke();
        g.beginPath();
        g.arc(ax, ay, 5, 0, Math.PI * 2);
        g.fill();
      }
    };

    const hazAnchorZ = lap
      ? Math.min(0.72, fz.nw + fz.hazU * 0.45)
      : Math.min(PLATE_W - 0.25, fz.half(fz.dFill * 0.35) + fz.hazU * 0.48);
    const bmAnchorZ = lap
      ? PLATE_W * 0.68
      : Math.min(PLATE_W - 0.14, Math.max(PLATE_W * 0.68, fz.half(T * 0.5) + fz.hazU + 0.18));
    const zoneL = [
      {
        t: lap ? 'PUNTA ÇEKİRDEĞİ (FZ)' : 'ERGİME BÖLGESİ (FZ)',
        a: lap ? [fz.nw * 0.3, -T / 2] : [fz.half(fz.dFill * 0.32) * 0.35, -fz.dFill * 0.32],
        c: '#f8fafc'
      },
      {
        t: clipText(`ITAB (HAZ) — ${ev.hardnessSummary?.behaviorLabel || ''}`, 60),
        a: [hazAnchorZ, lap ? -T / 2 : -fz.dFill * 0.35],
        c: rgba(hazHex)
      },
      {
        t:
          ev.params.material === 'DISSIMILAR_CS_304'
            ? 'SOL: KARBON ÇELİĞİ • SAĞ: AISI 304'
            : ev.params.material === 'ASYM_COLD_WORKED'
            ? 'SOL: %30 P.D. • SAĞ: %45 P.D.'
            : 'ANA METAL (AM)',
        a: [bmAnchorZ, -T * 0.5],
        c: '#cbd5e1'
      }
    ];
    zoneL.forEach((z, i) => drawLabel(z.t, z.a, z.c, 100, 114 + i * 42, 'left'));

    const defects = ev.defects || [];
    if (!defects.length) {
      drawLabel('✓ Hatasız kesit — kritik kusur yok', null, '#4ade80', W - 100, 114, 'right');
    } else {
      defects.slice(0, 5).forEach((d, i) => {
        const crit = d.severity === 'critical';
        const anchor = this._defectAnchors?.[d.code] || [0, lap ? -T / 2 : -fz.dFill * 0.4];
        drawLabel(
          clipText((crit ? '⚠ ' : '• ') + d.title, 60),
          anchor,
          DEFECT_COLORS[d.code] || '#ffffff',
          W - 100,
          114 + i * 42,
          'right'
        );
      });
    }

    this.secTex.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // Kaynak Animasyonu
  // -------------------------------------------------------------------------
  startWeld(evalResult, onProgress) {
    if (this.weld) this._finishWeld(true);
    if (evalResult) this._applyConfig(evalResult);
    if (!this.ev) return Promise.resolve({ cancelled: true });
    this._resetWeldVisuals();
    if (this.isSolidState) {
      const ssDur = { FSW: 5.2, EXW: 3.4, FRW: 5.0, DFW: 4.8 }[this.ssType] || 4.8;
      this._lastFollowX = this.torchX;
      return new Promise((resolve) => {
        this.weld = { t: 0, duration: ssDur, rsw: false, solidState: true, onProgress, resolve };
      });
    }
    const rsw = this.layout === 'lap';
    const sp = Number(this.ev.params.speed) || 4;
    const duration = rsw ? RSW_SPOTS * RSW_CYCLE : clamp(64 / (sp + 4.5), 3.2, 9.5);
    this._lastFollowX = this.torchX;
    return new Promise((resolve) => {
      this.weld = { t: 0, duration, rsw, solidState: false, onProgress, resolve };
    });
  }

  cancelWeld() {
    if (this.weld) this._finishWeld(true);
  }

  isWelding() {
    return !!this.weld;
  }

  _finishWeld(cancelled) {
    const w = this.weld;
    if (!w) return;
    this.weld = null;
    if (w.solidState || this.isSolidState) {
      this.arcLight.intensity = 0;
      if (!cancelled) {
        this.hasWeld = true;
        this.ssProgress = 1;
        this.reachX = WELD_X1 + 0.02;
        this._applySolidStateProgress(1, true);
        if (this.sectionOn) this._drawSolidStateSection();
      }
      this._syncTorchVisibility();
      try {
        if (!cancelled && w.onProgress) w.onProgress(1, 'Katı hal birleştirme tamamlandı — kesiti inceleyebilirsiniz');
      } catch (e) { /* yoksay */ }
      w.resolve({ cancelled });
      return;
    }
    this._setArcVisible(false);
    if (this.torch?.nugget) this.torch.nugget.visible = false;
    if (this.torch?.upper) this.torch.upper.position.y = RSW_OPEN;
    if (!cancelled) {
      this.hasWeld = true;
      this.reachX = WELD_X1 + 0.02;
      this.bead.count = this.layout === 'lap' ? 0 : BEAD_N;
      this.heatU.uTorchX.value = WELD_X1 + 0.02;
      this.weldBodyU.uTorchX.value = WELD_X1 + 0.02;
      if (this.style === 'saw') this.fluxRemoveAt = this.time + 1.3;
      this._updateWeldReach();
      // Torç bitiş park pozisyonu: dikişin ve kesitin görüşünü kapatmadan yukarı ve yana park et
      if (this.torch) {
        this.torchParked = true;
        this.torchParkAnim = {
          t: 0,
          dur: 0.55,
          from: this.torch.group.position.clone(),
          to: this._parkPose()
        };
      }
    }
    this._syncTorchVisibility();
    try {
      if (!cancelled && w.onProgress) w.onProgress(1, 'Kaynak tamamlandı — dikiş soğuyor');
    } catch (e) { /* UI geri çağrısı hatası sahneyi durdurmamalı */ }
    w.resolve({ cancelled });
  }

  _updateWeld(dt) {
    const w = this.weld;
    if (w.solidState || this.isSolidState) {
      this._updateSolidStateWeld(dt);
      return;
    }
    w.t += dt;
    const p = clamp(w.t / w.duration, 0, 1);
    let label;
    if (w.rsw) {
      label = this._updateRSW(w.t, dt);
    } else {
      const pm = clamp((p - 0.04) / 0.92, 0, 1);
      const x = lerp(WELD_X0, WELD_X1, pm);
      this._setTorchX(x);
      const h = this.hints;
      label =
        p < 0.04
          ? (h.visualType === 'beam' ? 'Huzme odaklanıyor — anahtar deliği (keyhole) açılıyor' : h.visualType === 'flame' ? 'Alev ayarı — ön ısıtma & ergime başlangıcı' : 'Ark tutuşturma / ön gaz akışı')
          : p < 0.96
          ? `Kaynak ilerliyor — erimiş havuz & dikiş oluşuyor (%${Math.round(pm * 100)})`
          : 'Krater doldurma / son gaz akışı';
      const n = p < 0.04 ? 0 : Math.min(BEAD_N, Math.floor(pm * (BEAD_N - 1)) + 1);
      for (let i = Math.max(0, n - 3); i < n; i++) this.beadHeat[i] = 1;
      this.bead.count = n;
      this.reachX = p < 0.04 ? WELD_X0 : x;
      this.heatU.uTorchX.value = x;
      this.heatU.uStartX.value = WELD_X0;
      const heatVal = p < 0.04 ? p / 0.04 : 1;
      this.heatU.uHeat.value = heatVal;
      this.heatU.uResidual.value = 1;
      this.weldBodyU.uTorchX.value = x;
      this.weldBodyU.uHeat.value = heatVal;
      if (this.style === 'saw') {
        let lo = 0;
        let hi = FLUX_N;
        const lim = x + 0.35;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (this.fluxX[mid] < lim) lo = mid + 1; else hi = mid;
        }
        this.flux.count = lo;
      }
      this._animateTorch(dt, p, x);
    }
    this._updateWeldReach();
    try {
      if (w.onProgress) w.onProgress(p, label);
    } catch (e) { /* yoksay */ }
    if (p >= 1) this._finishWeld(false);
  }

  _animateTorch(dt, p, x) {
    const t = this.torch;
    const h = this.hints;
    const fz = this.fz;
    const flick = 0.78 + Math.random() * 0.3;
    this._setArcVisible(true);
    t.arcs.forEach((m) => { m.material.opacity = (m.userData.op || 0.7) * (0.75 + Math.random() * 0.3); });
    if (t.keyhole) {
      t.keyhole.visible = !!h.showKeyhole;
      t.keyhole.scale.y = Math.min(fz.dFill, fz.T + 0.02);
      t.keyhole.material.opacity = 0.7 + Math.random() * 0.3;
    }
    if (t.refl) t.refl.visible = !!h.showLaserReflection;
    if (t.rod) {
      const r = t.fluxRadius || 0.042;
      t.rodLen = 1.08 - 0.60 * p;
      const coatLen = Math.max(0.20, t.rodLen - 0.10);
      t.rod.scale.set(r, coatLen, r);
      if (t.coreRod) t.coreRod.scale.y = t.rodLen + 0.08;
      if (t.idBand) t.idBand.position.y = t.tip + Math.max(0.16, coatLen - 0.03);
      t.holder.position.y = t.tip + t.rodLen;
      t.group.rotation.z = -(0.2 + 0.22 * p) + Math.sin(this.time * 9) * 0.015;
    }
    if (this.style === 'tig') {
      // Yan açıdan beslenen ilave telin hafif ileri-geri (dabbing) besleme hareketi
      if (t.fillerRod) {
        t.fillerRod.position.x = 0.035 * (0.5 + 0.5 * Math.sin(this.time * 10));
      }
      // DCEP + 1.6 mm ince tungsten: uç parlak beyaz-turuncu akkorlaşır ve eriyip havuza damlar!
      if (h.tungstenMelting) {
        const pulse = 3.2 + Math.sin(this.time * 28) * 1.1 + Math.random() * 1.2;
        this._setMatEmissive(t.tungstenMat, 0xffaa33, pulse);
        if (t.meltTipGlow) {
          t.meltTipGlow.visible = true;
          t.meltTipGlow.scale.setScalar(0.9 + Math.random() * 0.45);
        }
        if (t.tungstenDrop) {
          t.tungstenDrop.visible = true;
          const dropPhase = (this.time * 2.8) % 1;
          t.tungstenDrop.position.set(0, lerp(t.tip, 0.008, dropPhase * dropPhase), 0);
          t.tungstenDrop.scale.setScalar(dropPhase > 0.88 ? 1.35 : 0.92);
        }
      } else if (h.tungstenOverheated) {
        this._setMatEmissive(t.tungstenMat, 0xff5a1a, 1.4 + Math.random() * 0.5);
        if (t.meltTipGlow) t.meltTipGlow.visible = false;
        if (t.tungstenDrop) t.tungstenDrop.visible = false;
      } else {
        this._setMatEmissive(t.tungstenMat, 0xff6a1a, 0.45);
      }
    }
    if (t.fluxStream) {
      t.fluxStream.visible = this.style === 'saw';
    }
    if (t.flame) {
      const fp = t.flameP;
      t.flameCore.scale.y = fp.core * (0.95 + Math.random() * 0.1);
      t.flameEnv.scale.set(fp.envR * (0.92 + Math.random() * 0.16), fp.env * (0.9 + Math.random() * 0.2), fp.envR);
    }
    // Havuz, parlama ve ışık
    const tipWorld = new THREE.Vector3(0, Math.max(t.tip * 0.5, 0.03), 0);
    t.group.localToWorld(tipWorld);
    const bw = this.layout === 'lap' ? 0.1 : fz.cw2;
    const beam = h.visualType === 'beam';
    this.pool.position.set(x, 0.006, 0);
    this.pool.scale.set(bw * (beam ? 1.6 : 1.25), Math.max(fz.crownH, 0.02) * 0.95, bw * 0.95);
    this.pool.visible = true;
    const glowS = beam ? 0.5 : this.style === 'saw' ? 0.35 : this.style === 'ofw' ? 0.7 : 0.9;
    this.glowCore.position.copy(tipWorld);
    this.glowCore.scale.setScalar(glowS * flick);
    this.glowHalo.position.copy(tipWorld);
    this.glowHalo.scale.setScalar(glowS * 4.2 * flick);
    this.glowHalo.material.opacity = this.style === 'saw' ? 0.12 : 0.32;
    this.arcLight.position.set(x, 0.35, 0.05);
    this.arcLight.intensity = (ARC_POWER[this.style] || 15) * flick;
    // Parçacıklar
    this._emitSparks(dt, this.spatter, new THREE.Vector3(x, 0.03, 0));
    this._emitSmoke(dt, this.smokeLevel, new THREE.Vector3(x, 0.08, 0));
    if (h.showLaserReflection && Math.random() < 0.3) this._emitSparks(dt, 0.15, new THREE.Vector3(x, 0.02, 0));
  }

  _updateRSW(t, dt) {
    const tor = this.torch;
    const fz = this.fz;
    const spot = Math.min(RSW_SPOTS - 1, Math.floor(t / RSW_CYCLE));
    let local = t - spot * RSW_CYCLE;
    let ph = 0;
    while (ph < RSW_PHASES.length - 1 && local > RSW_PHASES[ph][1]) {
      local -= RSW_PHASES[ph][1];
      ph++;
    }
    const f = clamp(local / RSW_PHASES[ph][1], 0, 1);
    const sx = CUT_X + (spot - 2) * RSW_PITCH;
    const mark = this.spotMarks[spot];
    let x = sx;
    let heat = 0;
    this._setArcVisible(false);
    tor.nugget.visible = false;
    switch (ph) {
      case 0:
        tor.upper.position.y = lerp(RSW_OPEN, 0, easeInOut(f));
        break;
      case 1: {
        this.reachX = Math.max(this.reachX, sx);
        tor.upper.position.y = -0.012 * f;
        heat = Math.min(1, 0.3 + f);
        tor.nugget.visible = true;
        const s = Math.sqrt(f);
        tor.nugget.scale.set(fz.nw * s + 0.005, fz.nh * s + 0.003, fz.nw * s + 0.005);
        mark.visible = true;
        mark.userData.heat = heat;
        this.glowCore.visible = this.glowHalo.visible = true;
        this.glowCore.position.set(sx, 0.02, 0);
        this.glowCore.scale.setScalar(0.35 + 0.25 * f);
        this.glowHalo.position.set(sx, 0.02, 0);
        this.glowHalo.scale.setScalar(1.6 * (0.6 + f));
        this.arcLight.position.set(sx, 0.3, 0.2);
        this.arcLight.intensity = ARC_POWER.rsw * (0.4 + f) * (0.9 + Math.random() * 0.2);
        if ((this.ev.rswCurrentKa || 0) > 16.5) this._emitSparks(dt, 0.5, new THREE.Vector3(sx, -fz.T / 2, 0.15));
        break;
      }
      case 2:
        tor.upper.position.y = -0.012;
        heat = 1 - f * 0.6;
        mark.userData.heat = heat;
        tor.nugget.visible = true;
        tor.nugget.material.opacity = 0.9 * (1 - f * 0.7);
        break;
      case 3:
        tor.upper.position.y = lerp(0, RSW_OPEN, easeInOut(f));
        heat = 0.4 * (1 - f);
        break;
      default: {
        tor.upper.position.y = RSW_OPEN;
        const nx = spot < RSW_SPOTS - 1 ? sx + RSW_PITCH : sx;
        x = lerp(sx, nx, easeInOut(f));
        break;
      }
    }
    if (ph !== 2) tor.nugget.material.opacity = 0.9;
    this._setTorchX(x);
    this.heatU.uTorchX.value = sx;
    this.heatU.uHeat.value = heat;
    return `Punta ${spot + 1}/${RSW_SPOTS} — ${ph + 1}/5 ${RSW_PHASES[ph][0]}`;
  }

  // -------------------------------------------------------------------------
  // Parçacıklar (kıvılcım / sıçrama & duman)
  // -------------------------------------------------------------------------
  _emitSparks(dt, level, origin) {
    if (level <= 0) return;
    const S = this.sparks;
    this.sparkAcc += level * dt * 650;
    while (this.sparkAcc >= 1) {
      this.sparkAcc -= 1;
      const i = S.cursor;
      S.cursor = (S.cursor + 1) % S.n;
      S.pos[i * 3] = origin.x + (Math.random() - 0.5) * 0.04;
      S.pos[i * 3 + 1] = origin.y;
      S.pos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.04;
      const a = Math.random() * Math.PI * 2;
      const up = 0.3 + Math.random() * 0.9;
      const sp = (1.2 + Math.random() * 2.8) * (0.6 + level * 0.6);
      S.vel[i * 3] = Math.cos(a) * sp * (1 - up * 0.5);
      S.vel[i * 3 + 1] = up * sp;
      S.vel[i * 3 + 2] = Math.sin(a) * sp * (1 - up * 0.5);
      S.life[i] = S.max[i] = 0.35 + Math.random() * 0.8;
    }
  }

  _emitSmoke(dt, level, origin) {
    if (level <= 0) return;
    const S = this.smoke;
    this.smokeAcc += level * dt * 45;
    while (this.smokeAcc >= 1) {
      this.smokeAcc -= 1;
      const i = S.cursor;
      S.cursor = (S.cursor + 1) % S.n;
      S.pos[i * 3] = origin.x + (Math.random() - 0.5) * 0.1;
      S.pos[i * 3 + 1] = origin.y;
      S.pos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.1;
      S.vel[i * 3] = (Math.random() - 0.5) * 0.2;
      S.vel[i * 3 + 1] = 0.35 + Math.random() * 0.45;
      S.vel[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
      S.life[i] = S.max[i] = 1.6 + Math.random() * 1.4;
    }
  }

  _updateParticles(dt) {
    const S = this.sparks;
    let any = false;
    for (let i = 0; i < S.n; i++) {
      if (S.life[i] <= 0) continue;
      any = true;
      S.life[i] -= dt;
      const k = i * 3;
      if (S.life[i] <= 0) {
        S.pos[k + 1] = -100;
        S.col[i * 4 + 3] = 0;
        continue;
      }
      S.vel[k + 1] -= 6.5 * dt;
      S.pos[k] += S.vel[k] * dt;
      S.pos[k + 1] += S.vel[k + 1] * dt;
      S.pos[k + 2] += S.vel[k + 2] * dt;
      if (S.pos[k + 1] < 0.004 && Math.abs(S.pos[k + 2]) < PLATE_W && Math.abs(S.pos[k]) < PLATE_L / 2 && S.vel[k + 1] < 0) {
        S.pos[k + 1] = 0.004;
        S.vel[k + 1] *= -0.28;
        S.vel[k] *= 0.6;
        S.vel[k + 2] *= 0.6;
      }
      const f = S.life[i] / S.max[i];
      S.col[i * 4] = 1;
      S.col[i * 4 + 1] = 0.45 + 0.5 * f;
      S.col[i * 4 + 2] = 0.12 + 0.6 * f * f;
      S.col[i * 4 + 3] = Math.min(1, f * 1.6);
    }
    if (any || this._sparksDirty) {
      S.pts.geometry.attributes.position.needsUpdate = true;
      S.pts.geometry.attributes.color.needsUpdate = true;
    }
    this._sparksDirty = any;

    const M = this.smoke;
    const zn = this.hints?.showZnFume;
    let anyS = false;
    for (let i = 0; i < M.n; i++) {
      if (M.life[i] <= 0) continue;
      anyS = true;
      M.life[i] -= dt;
      const k = i * 3;
      if (M.life[i] <= 0) {
        M.pos[k + 1] = -100;
        M.col[i * 4 + 3] = 0;
        continue;
      }
      M.pos[k] += M.vel[k] * dt;
      M.pos[k + 1] += M.vel[k + 1] * dt;
      M.pos[k + 2] += M.vel[k + 2] * dt;
      const f = M.life[i] / M.max[i];
      const c = zn ? 0.92 : 0.55;
      M.col[i * 4] = c;
      M.col[i * 4 + 1] = c;
      M.col[i * 4 + 2] = c + 0.03;
      M.col[i * 4 + 3] = Math.sin(f * Math.PI) * (zn ? 0.5 : 0.3);
    }
    if (anyS || this._smokeDirty) {
      M.pts.geometry.attributes.position.needsUpdate = true;
      M.pts.geometry.attributes.color.needsUpdate = true;
    }
    this._smokeDirty = anyS;
  }

  // -------------------------------------------------------------------------
  // Soğuma (dikiş rengi, cüruf, punta izleri)
  // -------------------------------------------------------------------------
  _updateCooling(dt) {
    const n = this.bead.count;
    if (n > 0) {
      const hotFrom = this.weld && !this.weld.rsw ? n - 3 : n;
      let changed = false;
      const rate = dt / this.coolTime;
      for (let i = 0; i < n; i++) {
        if (i >= hotFrom) continue;
        if (this.beadHeat[i] > 0) {
          this.beadHeat[i] = Math.max(0, this.beadHeat[i] - rate);
          changed = true;
        }
      }
      if (changed) this.beadHeatAttr.needsUpdate = true;
      if (this.hints?.hasSlag) {
        let c = 0;
        while (c < n && this.beadHeat[c] < 0.45) c++;
        this.slag.count = c;
      }
    }
    if (!this.weld) {
      if (this.heatU.uHeat.value > 0) {
        this.heatU.uHeat.value = Math.max(0, this.heatU.uHeat.value - dt / (this.coolTime * 1.4));
      }
      if (this.weldBodyU.uHeat.value > 0) {
        this.weldBodyU.uHeat.value = Math.max(0, this.weldBodyU.uHeat.value - dt / (this.coolTime * 1.2));
      }
    }
    for (const m of this.spotMarks) {
      const u = m.userData;
      if (!m.visible) continue;
      if (!this.weld || this.weld.rsw) {
        if (!(this.weld && u.heat >= 0.99)) u.heat = Math.max(0, u.heat - dt / (this.coolTime * 1.2));
      }
      const dm = u.disc?.material;
      if (dm && 'emissiveIntensity' in dm) dm.emissiveIntensity = u.heat * u.heat * 3.5;
    }
    if (this.fluxRemoveAt > 0 && this.time >= this.fluxRemoveAt) {
      this.flux.count = Math.max(0, this.flux.count - Math.ceil(FLUX_N * dt * 1.2));
      if (this.flux.count === 0) this.fluxRemoveAt = -1;
    }
  }

  // -------------------------------------------------------------------------
  // Kamera
  // -------------------------------------------------------------------------
  _presetPose(name) {
    const x = this.torchX;
    const st = this.style;
    const T = this.plateT || PLATE_T_DEFAULT;
    const rawAspect = this.camera.aspect || 1.6;
    const aspect = Math.max(0.45, rawAspect);
    const ovScale = rawAspect < 1 ? clamp(1.08 / aspect, 1.12, 1.72) : 1.0;
    const yShiftPortrait = rawAspect < 1 ? 0.30 : 0;

    if (this.isSolidState) {
      if (name === 'arc') {
        if (this.ssType === 'FSW') return [new THREE.Vector3(x + 1.45, 1.25, 2.2), new THREE.Vector3(x, 0.08, 0)];
        if (this.ssType === 'EXW') return [new THREE.Vector3(x + 1.8, 1.35, 3.2), new THREE.Vector3(x, 0.12, 0)];
        if (this.ssType === 'FRW') return [new THREE.Vector3(1.1, 0.95, 2.5), new THREE.Vector3(0, 0.08, 0)];
        if (this.ssType === 'DFW') return [new THREE.Vector3(2.4, 1.0, 2.6), new THREE.Vector3(0, 0.0, 0)];
      }
      if (name === 'section') {
        const halfFov = THREE.MathUtils.degToRad(this.camera.fov / 2);
        const wSpan = (this.secWidthUnits || 2 * PLATE_W) * 1.12;
        const distW = wSpan / (2 * Math.tan(halfFov) * aspect);
        const hSpan = (this.secY1 - this.secY0) * 1.42;
        const distH = hSpan / (2 * Math.tan(halfFov));
        const yMid = (this.secY0 + this.secY1) * 0.5;
        if (this.sectionAxis === 'z') {
          const dist = clamp(Math.max(distW, distH), 4.6, 15.0);
          return [
            new THREE.Vector3(0.24, yMid + 0.28 + yShiftPortrait, dist),
            new THREE.Vector3(0, yMid - 0.02 + yShiftPortrait, 0)
          ];
        }
        const dist = clamp(Math.max(distW, distH), 3.8, 12.2);
        return [
          new THREE.Vector3(CUT_X + dist, yMid + 0.30 + yShiftPortrait, 0.34),
          new THREE.Vector3(CUT_X, yMid - 0.02 + yShiftPortrait, 0)
        ];
      }
      if (this.ssType === 'DFW') return [new THREE.Vector3(5.2 * ovScale, 3.5 * ovScale, 6.2 * ovScale), new THREE.Vector3(0, 0.05, 0)];
      if (this.ssType === 'FRW') return [new THREE.Vector3(5.4 * ovScale, 3.4 * ovScale, 6.8 * ovScale), new THREE.Vector3(0, 0.05, 0)];
      return [new THREE.Vector3(5.8 * ovScale, 4.3 * ovScale, 7.1 * ovScale), new THREE.Vector3(0, -0.15, 0)];
    }
    if (name === 'arc') {
      if (st === 'ebw' || st === 'lbw') return [new THREE.Vector3(x + 1.6, 1.4, 2.5), new THREE.Vector3(x, 0.4, 0)];
      if (st === 'rsw') return [new THREE.Vector3(x + 1.7, 0.5, 2.7), new THREE.Vector3(x, -T / 2, 0)];
      if (st === 'saw') return [new THREE.Vector3(x + 1.6, 1.0, 2.2), new THREE.Vector3(x, 0.25, 0)];
      return [new THREE.Vector3(x + 1.25, 0.75, 1.8), new THREE.Vector3(x, 0.12, 0)];
    }
    if (name === 'section') {
      const halfFov = THREE.MathUtils.degToRad(this.camera.fov / 2);
      const distW = 5.3 / (2 * Math.tan(halfFov) * aspect);
      const hSpan = (this.secY1 - this.secY0) * 1.45;
      const distH = hSpan / (2 * Math.tan(halfFov));
      const dist = clamp(Math.max(distW, distH), 3.7, 12.0);
      const yMid = (this.secY0 + this.secY1) * 0.5;
      return [
        new THREE.Vector3(CUT_X + dist, yMid + 0.34 + yShiftPortrait, 0.36),
        new THREE.Vector3(CUT_X, yMid - 0.02 + yShiftPortrait, 0)
      ];
    }
    return [new THREE.Vector3(5.8 * ovScale, 4.4 * ovScale, 7.2 * ovScale), new THREE.Vector3(0, -T * 0.45, 0)];
  }

  setCameraPreset(name = 'overview') {
    if (!['overview', 'arc', 'section'].includes(name)) name = 'overview';
    this.preset = name;
    const [to, toT] = this._presetPose(name);
    this.camAnim = {
      name, t: 0, dur: 1.1, to, toT,
      from: this.camera.position.clone(), fromT: this.controls.target.clone()
    };
    this._lastFollowX = this.torchX;
  }

  _updateCamera(dt) {
    const a = this.camAnim;
    if (a) {
      a.t = Math.min(1, a.t + dt / a.dur);
      if (a.name === 'arc' && this.weld) {
        const [to, toT] = this._presetPose('arc');
        a.to.copy(to);
        a.toT.copy(toT);
      }
      const e = easeInOut(a.t);
      this.camera.position.lerpVectors(a.from, a.to, e);
      this.controls.target.lerpVectors(a.fromT, a.toT, e);
      if (a.t >= 1) this.camAnim = null;
      this._lastFollowX = this.torchX;
    } else if (this.preset === 'arc' && this.weld) {
      const dx = this.torchX - (this._lastFollowX ?? this.torchX);
      this.camera.position.x += dx;
      this.controls.target.x += dx;
      this._lastFollowX = this.torchX;
    }
  }

  // -------------------------------------------------------------------------
  // Kesit / Röntgen Modu
  // -------------------------------------------------------------------------
  setSectionMode(enabled) {
    const on = !!enabled;
    this.sectionOn = on;
    if (this.sectionAxis === 'z') {
      this.clipPlane.normal.set(0, 0, -1);
      this.ghostPlane.normal.set(0, 0, 1);
      this.clipPlane.constant = on ? 0 : 1000;
      this.ghostPlane.constant = on ? 0 : -1000;
    } else {
      this.clipPlane.normal.set(-1, 0, 0);
      this.ghostPlane.normal.set(1, 0, 0);
      this.clipPlane.constant = on ? CUT_X : 1000;
      this.ghostPlane.constant = on ? -CUT_X : -1000;
    }
    this.capMesh.visible = on;
    if (!on && this.sectionProbe) {
      this.sectionProbe.visible = false;
      this._probeState = null;
    }

    if (this.isSolidState) {
      this.sectionCaps.visible = false;
      this.ssSectionCaps.visible = on;
      if (on) {
        if (!this.hasWeld && !this.weld) this._fillSolidStatePreview();
        if (this._sectionDirty) this._ensureSectionUpToDate();
        else this._drawSolidStateSection();
      } else if (this.preview && !this.hasWeld) {
        this._resetSolidStateVisuals();
      }
      this._syncTorchVisibility();
      return;
    }

    this.ssSectionCaps.visible = false;
    this.sectionCaps.visible = on;
    // Plakalar her iki modda da katı ve opak kalır (kesitte içleri boş görünmez)
    this.plateMat.transparent = false;
    this.plateMat.opacity = 1;
    this.plateMat.depthWrite = true;
    this.plateMat.needsUpdate = true;
    if (this.plateMatRight) {
      this.plateMatRight.transparent = false;
      this.plateMatRight.opacity = 1;
      this.plateMatRight.depthWrite = true;
      this.plateMatRight.needsUpdate = true;
    }
    if (on) {
      if (!this.hasWeld && !this.weld) this._fillPreview();
      if (this._sectionDirty) {
        this._ensureSectionUpToDate();
      } else {
        this._updateWeldReach();
        this._drawSection();
      }
    } else if (this.preview && !this.hasWeld) {
      this._resetWeldVisuals();
    }
    this._syncTorchVisibility();
  }

  isSectionMode() {
    return this.sectionOn;
  }

  // -------------------------------------------------------------------------
  // Döngü, boyutlandırma, temizlik
  // -------------------------------------------------------------------------
  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.time += dt;
    if (this.weld) this._updateWeld(dt);
    else if (this.isSolidState) {
      this._updateSolidStateIdle(dt);
    } else {
      this._updateTorchPark(dt);
      if (this.torch?.flame) {
        const fp = this.torch.flameP;
        this.torch.flameEnv.scale.y = fp.env * (0.95 + Math.random() * 0.08);
      }
    }
    if (!this.isSolidState) {
      this._updateCooling(dt);
      this._updateParticles(dt);
    }
    if (this.sectionProbe?.visible && this._probeRing) {
      const s = 1 + 0.08 * Math.sin(this.time * 7.5);
      this._probeRing.scale.setScalar(s);
    }
    if (this._thermalOn) this._updateThermalUniforms();
    this._updateCamera(dt);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  // -------------------------------------------------------------------------
  // Termal Kamera (FLIR IR) Görünümü — Ironbow Palet & Dinamik İzotermler
  // -------------------------------------------------------------------------
  _buildThermalOverlay() {
    this._thermalOn = false;
    this._thermalSaved = new Map();
    this.thermalU = {
      uSourceX: { value: 0.6 },
      uHeatScale: { value: 1.0 },
      uPeclet: { value: 1.2 },
      uPreheat: { value: 0.02 },
      uMaxNorm: { value: 0.98 },
      uSpotMode: { value: 0.0 },
      uUniformMode: { value: 0.0 },
      uFrwMode: { value: 0.0 },
      uExwMode: { value: 0.0 }
    };

    this.thermalMat = new THREE.ShaderMaterial({
      uniforms: this.thermalU,
      clipping: true,
      clippingPlanes: this.clips,
      side: THREE.DoubleSide,
      vertexShader: `
        #include <common>
        #include <clipping_planes_pars_vertex>
        varying vec3 vWorldPos;
        varying vec3 vNorm;
        void main() {
          vec4 localPos = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            localPos = instanceMatrix * localPos;
          #endif
          vec4 worldPos = modelMatrix * localPos;
          vWorldPos = worldPos.xyz;
          vNorm = normalize(mat3(modelMatrix) * normal);
          vec4 mvPosition = viewMatrix * worldPos;
          #include <clipping_planes_vertex>
          gl_Position = projectionMatrix * mvPosition;
        }`,
      fragmentShader: `
        #include <clipping_planes_pars_fragment>
        uniform float uSourceX, uHeatScale, uPeclet, uPreheat, uMaxNorm, uSpotMode, uUniformMode, uFrwMode, uExwMode;
        varying vec3 vWorldPos;
        varying vec3 vNorm;

        vec3 ironbow(float t) {
          t = clamp(t, 0.0, 1.0);
          vec3 c0 = vec3(0.05, 0.02, 0.17); // 25 C koyu mor
          vec3 c1 = vec3(0.16, 0.14, 0.56); // ~220 C lacivert/mavi
          vec3 c2 = vec3(0.66, 0.10, 0.54); // ~550 C magenta
          vec3 c3 = vec3(0.95, 0.38, 0.10); // ~950 C turuncu
          vec3 c4 = vec3(0.99, 0.88, 0.28); // ~1300 C parlak sari
          vec3 c5 = vec3(1.00, 1.00, 0.96); // 1500+ C beyaz
          vec3 col = mix(c0, c1, smoothstep(0.00, 0.22, t));
          col = mix(col, c2, smoothstep(0.22, 0.45, t));
          col = mix(col, c3, smoothstep(0.45, 0.68, t));
          col = mix(col, c4, smoothstep(0.68, 0.88, t));
          col = mix(col, c5, smoothstep(0.88, 1.00, t));
          return col;
        }

        void main() {
          #include <clipping_planes_fragment>
          float field = 0.0;

          if (uUniformMode > 0.5) {
            // DFW vakum firini homojen isitma (T < T_erg)
            float radial = length(vWorldPos.xz) * 0.14;
            field = clamp(uMaxNorm * (0.94 - radial * 0.25), 0.15, uMaxNorm);
          } else if (uFrwMode > 0.5) {
            // FRW eksenel surtunme duzlemi (x = 0 merkez)
            float dx = abs(vWorldPos.x);
            field = uMaxNorm * exp(-dx / max(0.32, 0.55 * uHeatScale));
          } else if (uExwMode > 0.5) {
            // EXW patlamali kaynak: tam genislikli (Z'den bagimsiz) arayuz ve sok cephesi isinmasi
            float dy = abs(vWorldPos.y);
            float ifaceBand = exp(-(dy * dy) / max(0.025, 0.085 * uHeatScale));
            float xi = vWorldPos.x - uSourceX;
            float shockFront = exp(-(xi * xi) / 0.28);
            float behindWake = xi <= 0.0 ? exp(xi / max(1.8, 3.8 * uHeatScale)) : exp(-xi * 3.2);
            float axialProfile = clamp(max(shockFront * 1.05, behindWake * 0.78), 0.0, 1.0);
            field = uMaxNorm * ifaceBand * axialProfile;
          } else if (uSpotMode > 0.5) {
            // RSW punta sicak odaklari
            float best = 0.0;
            for (int i = -2; i <= 2; i++) {
              float sx = float(i) * 1.4;
              float r = length(vec2(vWorldPos.x - sx, vWorldPos.z));
              best = max(best, exp(-(r * r) / max(0.08, 0.24 * uHeatScale)));
            }
            field = uMaxNorm * best;
          } else {
            // Rosenthal hareketli isi kaynagi: yuksek hizda uzayan damla, dusuk hizda genis elips
            float xi = vWorldPos.x - uSourceX;
            float rTrans = length(vec2(vWorldPos.z, vWorldPos.y * 0.7));
            float w = max(0.28, 0.62 * uHeatScale);
            float r2 = sqrt(xi * xi * (xi > 0.0 ? 2.4 : 0.48) + rTrans * rTrans * (1.25 / max(0.45, uHeatScale)));
            float pec = clamp(uPeclet, 0.25, 3.2);
            float behind = xi < 0.0 ? exp(xi / max(0.38, 1.15 * pec * uHeatScale)) : exp(-xi * (1.8 + pec * 0.95));
            float lateral = exp(-(rTrans * rTrans) / (w * w * (1.0 + max(0.0, -xi) * 0.32 / max(0.4, pec))));
            float core = exp(-r2 / max(0.22, 0.42 * uHeatScale));
            field = uMaxNorm * clamp(max(core, behind * lateral * 0.94), 0.0, 1.0);
          }

          float tempNorm = clamp(uPreheat + field * (1.0 - uPreheat * 0.65), 0.0, 1.0);
          vec3 col = ironbow(tempNorm);

          // Ince izoterm es-sicaklik kontur cizgileri
          float iso = abs(fract(tempNorm * 8.0) - 0.5);
          float isoLine = 1.0 - smoothstep(0.0, 0.035, iso);
          col = mix(col, col * 0.62 + vec3(0.18), isoLine * 0.32);

          // Cok hafif 3B hacim okunabilirligi icin yuzey egimi
          float shade = 0.88 + 0.14 * clamp(dot(normalize(vNorm), normalize(vec3(0.4, 0.85, 0.35))), 0.0, 1.0);
          gl_FragColor = vec4(col * shade, 1.0);
        }`
    });
  }

  _collectThermalMeshes() {
    const out = [];
    const pushTree = (obj) => {
      if (!obj) return;
      obj.traverse((o) => {
        if (o.isMesh && o.material) out.push(o);
      });
    };
    pushTree(this.plateGroup);
    if (this.weldBody) out.push(this.weldBody);
    if (this.bead) out.push(this.bead);
    if (this.slag) out.push(this.slag);
    if (this.ssGroups?.FSW) {
      const u = this.ssGroups.FSW.userData;
      [u.plateL, u.plateR, u.trackStrip, u.flashL, u.flashR].forEach((m) => m && out.push(m));
    }
    if (this.ssGroups?.EXW) {
      const u = this.ssGroups.EXW.userData;
      [u.basePlate, u.flyPlate].forEach((m) => m && out.push(m));
    }
    if (this.ssGroups?.FRW) {
      const u = this.ssGroups.FRW.userData;
      pushTree(u.leftRotor);
      pushTree(u.rightSlide);
      if (u.flashCollar) out.push(u.flashCollar);
    }
    if (this.ssGroups?.DFW) {
      const u = this.ssGroups.DFW.userData;
      [u.botBlock, u.topBlock].forEach((m) => m && out.push(m));
    }
    return out;
  }

  _updateThermalUniforms() {
    const ev = this.ev;
    if (!ev || !this.thermalU) return;
    const p = ev.params || {};
    const heat = clamp(Number(ev.heatInputKjMm) || 0.75, 0.12, 3.8);
    const haz = clamp(Number(ev.hazWidthMm) || 3.5, 0.4, 16);
    const speed = clamp(Number(p.speed) || 4.0, 0.8, 35);
    const preheat = ev.isSolidState ? 25 : clamp(Number(p.preheat) || 0, 0, 400);

    const srcX = this.weld ? this.torchX : (this.sectionOn ? CUT_X + 0.35 : 0.85);
    this.thermalU.uSourceX.value = srcX;
    this.thermalU.uHeatScale.value = clamp(0.45 + Math.sqrt(heat) * 0.65 + haz * 0.045, 0.42, 2.35);
    this.thermalU.uPeclet.value = clamp(0.35 + (speed / 7.5), 0.35, 3.1);
    this.thermalU.uPreheat.value = clamp((preheat) / 1450, 0.015, 0.34);

    const isSS = Boolean(ev.isSolidState);
    this.thermalU.uSpotMode.value = !isSS && this.layout === 'lap' ? 1.0 : 0.0;
    this.thermalU.uUniformMode.value = isSS && this.ssType === 'DFW' ? 1.0 : 0.0;
    this.thermalU.uFrwMode.value = isSS && this.ssType === 'FRW' ? 1.0 : 0.0;
    this.thermalU.uExwMode.value = isSS && this.ssType === 'EXW' ? 1.0 : 0.0;
    if (isSS && this.ssType === 'EXW' && !this.weld) {
      this.thermalU.uSourceX.value = 1.6;
    }
    this.thermalU.uMaxNorm.value = isSS
      ? (this.ssType === 'DFW' ? 0.62 : this.ssType === 'EXW' ? 0.56 : 0.72)
      : 0.99;
  }

  // -------------------------------------------------------------------------
  // Güvenli PBR Materyal Yardımcıları (Termal IR ShaderMaterial çakışma koruması)
  // -------------------------------------------------------------------------
  _setMatColor(mat, hex) {
    if (!mat || mat === this.thermalMat) return;
    if (mat.color && typeof mat.color.setHex === 'function') mat.color.setHex(hex);
  }

  _setMatEmissive(mat, hex, intensity) {
    if (!mat || mat === this.thermalMat) return;
    if (hex != null && mat.emissive && typeof mat.emissive.setHex === 'function') mat.emissive.setHex(hex);
    if (intensity != null && 'emissiveIntensity' in mat) mat.emissiveIntensity = intensity;
  }

  _setMatPbr(mat, props = {}) {
    if (!mat || mat === this.thermalMat) return;
    if (props.color != null && mat.color && typeof mat.color.setHex === 'function') mat.color.setHex(props.color);
    if (props.emissive != null && mat.emissive && typeof mat.emissive.setHex === 'function') mat.emissive.setHex(props.emissive);
    if (props.emissiveIntensity != null && 'emissiveIntensity' in mat) mat.emissiveIntensity = props.emissiveIntensity;
    if (props.metalness != null && 'metalness' in mat) mat.metalness = props.metalness;
    if (props.roughness != null && 'roughness' in mat) mat.roughness = props.roughness;
    if (props.opacity != null && 'opacity' in mat) mat.opacity = props.opacity;
    if (props.transparent != null && 'transparent' in mat) mat.transparent = props.transparent;
    if (props.depthWrite != null && 'depthWrite' in mat) mat.depthWrite = props.depthWrite;
  }

  _forgetThermalTree(obj) {
    if (!obj || !this._thermalSaved) return;
    obj.traverse((o) => {
      if (o.isMesh) this._thermalSaved.delete(o);
    });
  }

  _isAttachedToScene(obj) {
    let cur = obj;
    while (cur) {
      if (cur === this.scene) return true;
      cur = cur.parent;
    }
    return false;
  }

  _syncThermalMaterials() {
    if (!this._thermalOn) return;
    // Sahne dışına çıkarılmış / imha edilmiş eski mesh kayıtlarını temizle
    for (const meshObj of Array.from(this._thermalSaved.keys())) {
      if (!meshObj || !this._isAttachedToScene(meshObj)) {
        this._thermalSaved.delete(meshObj);
      }
    }
    for (const m of this._collectThermalMeshes()) {
      if (m && m.material && m.material !== this.thermalMat) {
        if (!this._thermalSaved.has(m)) this._thermalSaved.set(m, m.material);
        m.material = this.thermalMat;
      }
    }
    if (this.heatPlane) this.heatPlane.visible = false;
    this._updateThermalUniforms();
  }

  setThermalMode(enabled) {
    const on = Boolean(enabled);
    if (on === this._thermalOn) return this._thermalOn;
    this._thermalOn = on;
    if (on) {
      this._syncThermalMaterials();
      this.scene.background.setHex(0x060412);
      if (this.scene.fog) this.scene.fog.color.setHex(0x060412);
    } else {
      for (const [meshObj, origMat] of this._thermalSaved.entries()) {
        if (meshObj && origMat && origMat !== this.thermalMat) {
          meshObj.material = origMat;
          origMat.needsUpdate = true;
        }
      }
      this._thermalSaved.clear();
      // Kalıcı temel mesh'lerde PBR materyallerinin eksiksiz geri döndüğünü garanti et
      if (this.bead && this.beadMat && this.bead.material === this.thermalMat) this.bead.material = this.beadMat;
      if (this.slag && this.slagMat && this.slag.material === this.thermalMat) this.slag.material = this.slagMat;
      if (this.weldBody && this.weldBodyMat && this.weldBody.material === this.thermalMat) this.weldBody.material = this.weldBodyMat;
      if (this.plateGroup && this.plateMat) {
        this.plateGroup.traverse((o) => {
          if (o.isMesh && o.material === this.thermalMat) {
            o.material = o.userData.origMat || this.plateMat;
          }
        });
      }
      if (this.heatPlane) this.heatPlane.visible = !this.isSolidState;
      this.scene.background.setHex(0x0a0e14);
      if (this.scene.fog) this.scene.fog.color.setHex(0x0a0e14);
    }
    return this._thermalOn;
  }

  isThermalMode() {
    return Boolean(this._thermalOn);
  }

  // -------------------------------------------------------------------------
  // 3B Canlı Kesit Bölge Tıklama (Sanal Metalografi Mikroskobu İçin)
  // -------------------------------------------------------------------------
  setSectionClickHandler(callback) {
    this._sectionClickCb = typeof callback === 'function' ? callback : null;
  }

  _initSectionPicking() {
    this._sectionClickCb = null;
    this._raycaster = new THREE.Raycaster();
    this._ptrDown = null;
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this._ptrDown = { x: e.clientX, y: e.clientY };
    });
    dom.addEventListener('pointerup', (e) => {
      if (!this._ptrDown || !this.sectionOn || !this._sectionClickCb || !this.capMesh?.visible) return;
      const dist = Math.hypot(e.clientX - this._ptrDown.x, e.clientY - this._ptrDown.y);
      this._ptrDown = null;
      if (dist > 6) return;

      const rect = dom.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this._raycaster.setFromCamera(ndc, this.camera);
      const hits = this._raycaster.intersectObject(this.capMesh, false);
      if (!hits.length) return;
      const pt = hits[0].point;
      const zone = this._classifySectionPoint(pt);
      if (zone) this._sectionClickCb(zone);
    });
  }

  _classifySectionPoint(pt) {
    if (!pt) return null;
    if (this.isSolidState) {
      const gc = this._ssGeoCache || {};
      if (this.ssType === 'FSW') {
        const T = gc.T || this.ssGroups.FSW?.userData?.T || 0.48;
        if (pt.y > 0.05 || pt.y < -T - 0.02 || Math.abs(pt.z) > PLATE_W + 0.02) return null;
        const dz = Math.abs(pt.z);
        const nzLim = Math.max(0.24, (gc.nzTop || 0.40) * 0.85);
        const tmazLim = nzLim + Math.max(0.14, gc.tmazW || 0.18);
        const hazLim = tmazLim + Math.max(0.20, gc.hazW || 0.28);
        if (dz <= nzLim) return 'fz';
        if (dz <= tmazLim) return 'cghaz';
        if (dz <= hazLim) return 'fghaz';
        return 'bm';
      }
      if (this.ssType === 'EXW') {
        const u = this.ssGroups.EXW?.userData || {};
        const tB = gc.tB || u.tBase || 0.42;
        const tF = gc.tF || u.tFly || 0.28;
        const L2 = (gc.L || u.L || PLATE_L) / 2;
        if (pt.y < -tB - 0.02 || pt.y > tF + 0.02 || Math.abs(pt.x) > L2 + 0.02) return null;
        const amp = gc.amp || 0.068;
        const dy = Math.abs(pt.y);
        if (dy <= Math.max(0.085, amp + 0.03)) return 'fz';
        if (dy <= Math.max(0.16, amp + 0.095)) return 'cghaz';
        return 'bm';
      }
      if (this.ssType === 'DFW') {
        const u = this.ssGroups.DFW?.userData || {};
        const bh = gc.bh || u.bh || 0.56;
        const bd2 = gc.bd2 || (u.bd ? u.bd / 2 : 1.3);
        if (pt.y < -bh - 0.02 || pt.y > bh + 0.02 || Math.abs(pt.z) > bd2 + 0.08) return null;
        const dy = Math.abs(pt.y);
        if (dy <= 0.12) return 'fz';
        if (dy <= 0.28) return 'cghaz';
        return 'bm';
      }
      if (this.ssType === 'FRW') {
        const u = this.ssGroups.FRW?.userData || {};
        const R = gc.R || u.R || 0.52;
        const yC = gc.yC ?? u.yC ?? 0.16;
        const sL = gc.sL || u.shaftL || 2.95;
        const flashH = gc.flashH || 0.22;
        const flashW = gc.flashW || 0.28;
        const dx = Math.abs(pt.x);
        const ySpan = dx <= flashW * 1.25 ? R + flashH + 0.02 : R + 0.02;
        if (dx > sL + 0.02 || Math.abs(pt.y - yC) > ySpan) return null;
        const tmazW = Math.max(0.12, gc.tmazW || 0.14);
        const hazW = Math.max(0.16, gc.hazW || 0.22);
        if (dx <= tmazW * 1.25) return 'fz';
        if (dx <= tmazW + hazW * 0.55) return 'cghaz';
        if (dx <= tmazW + hazW * 1.15) return 'fghaz';
        return 'bm';
      }
    }

    const fz = this.fz || {};
    const T = fz.T || this.plateT || PLATE_T_DEFAULT;
    if (Math.abs(pt.z) > PLATE_W + 0.02) return null;

    if (this.layout === 'lap') {
      // RSW bindirme sacı gerçek sınırları (üst sac [-0.8, +W]×[-T/2, 0], alt sac [-W, +0.8]×[-T, -T/2])
      const inUpper = pt.z >= -0.82 && pt.z <= PLATE_W + 0.02 && pt.y <= 0.02 && pt.y >= -T / 2 - 0.015;
      const inLower = pt.z >= -PLATE_W - 0.02 && pt.z <= 0.82 && pt.y <= -T / 2 + 0.015 && pt.y >= -T - 0.02;
      if (!inUpper && !inLower) return null;
      const nw = Math.max(0.06, fz.nw || 0.22);
      const nh = Math.max(0.03, fz.nh || T * 0.28);
      const hazU = Math.max(0.05, fz.hazU || 0.16);
      const dy = pt.y - (-T / 2);
      if (Math.hypot(pt.z / nw, dy / nh) <= 1.05) return 'fz';
      const hazNorm = Math.hypot(pt.z / (nw + hazU), dy / (nh + hazU * 0.78));
      if (hazNorm <= 0.56) return 'cghaz';
      if (hazNorm <= 1.08) return 'fghaz';
      return 'bm';
    }

    // Ergitme alın kaynakları (V-ağız & küt ışın): plaka + taç + kök takviyesi dikey sınır kontrolü
    const dz = Math.abs(pt.z);
    const cw2 = Math.max(0.06, fz.cw2 || 0.22);
    const crownH = fz.crownH || 0.06;
    const rootDrop = fz.rootDrop || 0;
    const yTopLim = dz <= cw2 * 1.08 ? crownH + 0.025 : 0.015;
    const yBotLim = dz <= cw2 * 1.05 ? -(T + rootDrop + 0.025) : -(T + 0.015);
    if (pt.y > yTopLim || pt.y < yBotLim) return null;

    const dFill = fz.dFill || T;
    const hazU = Math.max(0.08, fz.hazU || 0.28);
    const depthY = clamp(-pt.y, 0, dFill);
    const halfAtY = typeof fz.half === 'function' ? Math.max(0.03, fz.half(depthY)) : cw2;
    if (pt.y >= -dFill - 0.015 && dz <= halfAtY * 1.05) return 'fz';
    const dFromFz = -pt.y <= dFill
      ? Math.max(0, dz - halfAtY)
      : Math.hypot(Math.max(0, dz - (typeof fz.half === 'function' ? fz.half(dFill) : cw2 * 0.4)), -pt.y - dFill);
    if (dFromFz <= hazU * 0.52) return 'cghaz';
    if (dFromFz <= hazU * 1.15) return 'fghaz';
    return 'bm';
  }

  // =========================================================================
  // KATI HAL KAYNAĞI 3B MODÜLÜ (FSW, EXW, FRW, DFW — Ark/Kıvılcım Yok)
  // =========================================================================
  _buildSolidStateRoot() {
    this.ssRoot = new THREE.Group();
    this.ssRoot.visible = false;
    this.scene.add(this.ssRoot);

    this.ssSectionCaps = new THREE.Group();
    this.ssSectionCaps.visible = false;
    this.scene.add(this.ssSectionCaps);

    this.ssGroups = {
      FSW: this._buildFSWGroup(),
      EXW: this._buildEXWGroup(),
      FRW: this._buildFRWGroup(),
      DFW: this._buildDFWGroup()
    };
    Object.values(this.ssGroups).forEach((g) => {
      g.visible = false;
      this.ssRoot.add(g);
    });
  }

  _clearParticles() {
    for (const S of [this.sparks, this.smoke]) {
      if (!S) continue;
      S.life.fill(0);
      S.pos.fill(-100);
      S.col.fill(0);
      S.pts.geometry.attributes.position.needsUpdate = true;
      S.pts.geometry.attributes.color.needsUpdate = true;
    }
    this.sparkAcc = 0;
    this.smokeAcc = 0;
  }

  _syncModeVisibility() {
    const ss = this.isSolidState;
    if (this.plateGroup) this.plateGroup.visible = !ss;
    if (this.weldBody) this.weldBody.visible = !ss && this.layout !== 'lap' && this.reachX > WELD_X0 + 0.01;
    if (this.bead) this.bead.visible = !ss;
    if (this.slag) this.slag.visible = !ss;
    if (this.flux) this.flux.visible = !ss;
    if (this.heatPlane) this.heatPlane.visible = !ss && !this._thermalOn;
    if (this.supports) this.supports.forEach((b) => { b.visible = !ss; });
    if (this.spotMarks && ss) this.spotMarks.forEach((m) => { m.visible = false; });

    if (ss) {
      this._setArcVisible(false);
      this.arcLight.intensity = 0;
      this.spatter = 0;
      this.smokeLevel = 0;
      this._clearParticles();
      this.chamber.visible = false;
      Object.values(this.torches).forEach((t) => { t.group.visible = false; });
      this.sectionCaps.visible = false;
      this.ssRoot.visible = true;
      Object.entries(this.ssGroups).forEach(([k, g]) => {
        g.visible = k === this.ssType;
      });
      this.ssSectionCaps.visible = this.sectionOn;
    } else {
      this.ssRoot.visible = false;
      Object.values(this.ssGroups).forEach((g) => { g.visible = false; });
      this.ssSectionCaps.visible = false;
      this.sectionCaps.visible = this.sectionOn;
    }

    // Kesit düzlemi eksenini senkronize et
    if (this.sectionAxis === 'z') {
      this.clipPlane.normal.set(0, 0, -1);
      this.ghostPlane.normal.set(0, 0, 1);
      this.clipPlane.constant = this.sectionOn ? 0 : 1000;
      this.ghostPlane.constant = this.sectionOn ? 0 : -1000;
    } else {
      this.clipPlane.normal.set(-1, 0, 0);
      this.ghostPlane.normal.set(1, 0, 0);
      this.clipPlane.constant = this.sectionOn ? CUT_X : 1000;
      this.ghostPlane.constant = this.sectionOn ? -CUT_X : -1000;
    }
    this.capMesh.visible = this.sectionOn;
    this._syncTorchVisibility();
  }

  // -------------------------------------------------------------------------
  // 1) FSW 3B GRUBU: İki Plaka + Dönen Omuz/Pim + Yarım Ay İzler + Sürtünme Isısı
  // -------------------------------------------------------------------------
  _buildFSWGroup() {
    const g = new THREE.Group();
    const T = 0.48;
    const matL = new THREE.MeshStandardMaterial({
      color: 0xc9ced4, metalness: 0.78, roughness: 0.44, map: this.brushedTex,
      clippingPlanes: this.clips, clipShadows: true
    });
    const matR = matL.clone();
    matR.clippingPlanes = this.clips;
    const anvilMat = new THREE.MeshStandardMaterial({
      color: 0x3b4450, metalness: 0.85, roughness: 0.48, clippingPlanes: this.clips, clipShadows: true
    });
    const clampMat = new THREE.MeshStandardMaterial({
      color: 0x3a424c, metalness: 0.85, roughness: 0.45, clippingPlanes: this.clips
    });

    // Alt çelik destek altlığı (backing anvil)
    const anvilH = Math.max(0.15, -T - TABLE_Y);
    const anvil = mesh(new THREE.BoxGeometry(PLATE_L + 0.4, anvilH, 2 * PLATE_W + 0.2), anvilMat, g, 0, TABLE_Y + anvilH / 2, 0);
    anvil.receiveShadow = true;

    // Sol (+Z) ve Sağ (-Z) alın plakaları
    const plateL = mesh(new THREE.BoxGeometry(PLATE_L, T, PLATE_W - 0.004), matL, g, 0, -T / 2, PLATE_W / 2 + 0.002);
    const plateR = mesh(new THREE.BoxGeometry(PLATE_L, T, PLATE_W - 0.004), matR, g, 0, -T / 2, -(PLATE_W / 2 + 0.002));
    plateL.receiveShadow = plateR.receiveShadow = true;

    // Kenar bağlama pabuçları (clamps)
    for (const sx of [-2.8, 2.8]) {
      for (const sz of [-1, 1]) {
        mesh(new THREE.BoxGeometry(0.65, 0.16, 0.55), clampMat, g, sx, 0.08, sz * (PLATE_W - 0.35));
      }
    }

    // Dikiş izi alt tabanı + yarım ay (crescent) takım izleri (InstancedMesh)
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0xb8c3cf, metalness: 0.84, roughness: 0.34, clippingPlanes: this.clips
    });
    const trackStrip = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, 0.82), trackMat);
    trackStrip.position.set(WELD_X0 + 0.4, 0.002, 0);
    trackStrip.visible = false;
    g.add(trackStrip);

    const MARK_N = 110;
    const arcGeo = new THREE.TorusGeometry(0.36, 0.014, 6, 20, Math.PI);
    arcGeo.rotateX(Math.PI / 2);
    arcGeo.rotateY(Math.PI / 2);
    const markMat = new THREE.MeshStandardMaterial({
      color: 0xdfe6ee, metalness: 0.88, roughness: 0.25, clippingPlanes: this.clips
    });
    const marks = new THREE.InstancedMesh(arcGeo, markMat, MARK_N);
    marks.count = 0;
    marks.frustumCulled = false;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < MARK_N; i++) {
      const mx = lerp(WELD_X0 + 0.45, WELD_X1 - 0.45, i / (MARK_N - 1));
      dummy.position.set(mx, 0.009, 0);
      dummy.scale.set(1, 0.55, 1);
      dummy.updateMatrix();
      marks.setMatrixAt(i, dummy.matrix);
    }
    marks.instanceMatrix.needsUpdate = true;
    g.add(marks);

    // Yan yüzey çapağı (flash) şeritleri (aşırı ısı/dalmada belirginleşir)
    const flashMat = new THREE.MeshStandardMaterial({
      color: 0x9aa6b4, metalness: 0.80, roughness: 0.40, clippingPlanes: this.clips
    });
    const flashL = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.09), flashMat);
    const flashR = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.09), flashMat);
    flashL.visible = flashR.visible = false;
    g.add(flashL, flashR);

    // Sürtünme plastikleşmiş bölge turuncu-kızıl ısı parlaması (ark yok!)
    const heatRingMat = new THREE.MeshBasicMaterial({
      map: this.glowTex, color: 0xff5a14, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const heatRing = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), heatRingMat);
    heatRing.rotation.x = -Math.PI / 2;
    heatRing.position.set(WELD_X0 + 0.45, 0.012, 0);
    g.add(heatRing);

    // Dönen FSW Takımı (İş mili + pens + omuz + pim)
    const tool = new THREE.Group();
    const spindle = new THREE.Group();
    tool.add(spindle);
    // Ana iş mili gövdesi (sabit kafa)
    mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.85, 28), this.M.steelDark, tool, 0, 1.65, 0);
    mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.1, 28), this.M.accent, tool, 0, 1.28, 0);
    // Dönen pens + omuz (shoulder) + pim (pin)
    mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 24), this.M.steel, spindle, 0, 0.96, 0);
    const shoulderMat = new THREE.MeshStandardMaterial({
      color: 0x5c6670, metalness: 0.92, roughness: 0.28, emissive: 0xff3c00, emissiveIntensity: 0
    });
    const shoulder = mesh(new THREE.CylinderGeometry(0.40, 0.41, 0.72, 32), shoulderMat, spindle, 0, 0.36, 0);
    // Dönüşü net gösteren spiral/kanallı omuz çizgileri
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      mesh(new THREE.BoxGeometry(0.05, 0.68, 0.04), this.M.copper, spindle, Math.cos(a) * 0.40, 0.36, Math.sin(a) * 0.40);
    }
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0x76828e, metalness: 0.92, roughness: 0.30, emissive: 0xff4800, emissiveIntensity: 0
    });
    const pin = mesh(new THREE.CylinderGeometry(0.14, 0.09, T * 0.90, 20), pinMat, spindle, 0, -(T * 0.45), 0);
    tool.rotation.z = -0.045; // 2.5° FSW eğim açısı
    tool.position.set(WELD_X0 + 0.45, 0.35, 0);
    g.add(tool);

    g.userData = {
      T, matL, matR, plateL, plateR, trackStrip, trackMat, marks, MARK_N,
      flashL, flashR, flashMat, heatRing, heatRingMat, tool, spindle, shoulder, shoulderMat, pin, pinMat
    };
    return g;
  }

  // -------------------------------------------------------------------------
  // 2) EXW 3B GRUBU: İki Farklı Metal Levha + Patlayıcı + Açılı Çarpışma
  // -------------------------------------------------------------------------
  _buildEXWGroup() {
    const g = new THREE.Group();
    const L = PLATE_L;
    const W = 3.2;
    const tBase = 0.42;
    const tFly = 0.28;

    const anvilH = Math.max(0.15, -tBase - TABLE_Y);
    const anvilMat = new THREE.MeshStandardMaterial({
      color: 0x38404b, metalness: 0.85, roughness: 0.5, clippingPlanes: this.clips
    });
    mesh(new THREE.BoxGeometry(L + 0.4, anvilH, W + 0.4), anvilMat, g, 0, TABLE_Y + anvilH / 2, 0);

    // Alt levha (Base plate — ör. Çelik)
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x545f6b, metalness: 0.86, roughness: 0.48, map: this.brushedTex,
      clippingPlanes: this.clips, clipShadows: true
    });
    const basePlate = mesh(new THREE.BoxGeometry(L, tBase, W), baseMat, g, 0, -tBase / 2, 0);
    basePlate.receiveShadow = true;

    // Üst levha (Flyer plate — ör. Alüminyum; 64 X segmentiyle açılı bükülür!)
    const flyMat = new THREE.MeshStandardMaterial({
      color: 0xd8e1eb, metalness: 0.82, roughness: 0.32, map: this.brushedTex,
      clippingPlanes: this.clips, clipShadows: true
    });
    const flyGeo = new THREE.BoxGeometry(L, tFly, W, 64, 1, 1);
    const flyBaseY = new Float32Array(flyGeo.attributes.position.count);
    for (let i = 0; i < flyBaseY.length; i++) {
      flyBaseY[i] = flyGeo.attributes.position.getY(i);
    }
    const flyPlate = new THREE.Mesh(flyGeo, flyMat);
    flyPlate.castShadow = flyPlate.receiveShadow = true;
    g.add(flyPlate);

    // Patlayıcı toz tabakası (üst levhanın üstünde, patlama ilerledikçe tükenir)
    const expMat = new THREE.MeshStandardMaterial({
      color: 0xb5955d, metalness: 0.05, roughness: 0.94, clippingPlanes: this.clips
    });
    const expLayer = new THREE.Mesh(new THREE.BoxGeometry(1, 0.14, W * 0.94), expMat);
    g.add(expLayer);

    // Detonatör ateşleyici (-X ucunda)
    const det = mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.24, 16), this.M.red, g, -L / 2 + 0.18, 0.65, 0);

    // Çarpışma cephesi şok/jet parlaması (elektrik arkı yok — sıcak altın-turuncu şok jeti)
    const jetMat = new THREE.MeshBasicMaterial({
      color: 0xffa438, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const jetBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, W * 1.04), jetMat);
    g.add(jetBar);

    g.userData = {
      L, W, tBase, tFly, baseMat, flyMat, basePlate, flyPlate, flyGeo, flyBaseY,
      expLayer, det, jetBar, jetMat, standOffU: 0.34
    };
    return g;
  }

  _deformEXWFlyer(progress) {
    const u = this.ssGroups.EXW?.userData;
    if (!u) return;
    const { L, tFly, flyGeo, flyBaseY, standOffU, expLayer, det, jetBar, jetMat } = u;
    const pos = flyGeo.attributes.position;
    const frontX = lerp(-L / 2 - 0.35, L / 2 + 0.45, progress);
    const rampLen = clamp(0.65 + standOffU * 1.3, 0.55, 1.45);
    const bondedMidY = tFly / 2;
    const liftedMidY = standOffU + tFly / 2;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const t = clamp((x - frontX) / rampLen, 0, 1);
      const lift = easeInOut(t);
      pos.setY(i, flyBaseY[i] + lerp(bondedMidY, liftedMidY, lift));
    }
    pos.needsUpdate = true;
    flyGeo.computeVertexNormals();

    // Kalan patlayıcı toz tabakası
    const remStart = clamp(frontX + 0.15, -L / 2, L / 2);
    const remLen = L / 2 - remStart;
    if (remLen > 0.06 && progress < 0.99) {
      expLayer.visible = true;
      expLayer.scale.x = remLen;
      expLayer.position.set(remStart + remLen / 2, liftedMidY + tFly / 2 + 0.07, 0);
    } else {
      expLayer.visible = false;
    }
    det.visible = progress < 0.08;
    det.position.y = liftedMidY + tFly / 2 + 0.18;

    const activeFront = progress > 0.02 && progress < 0.97;
    jetBar.visible = activeFront;
    if (activeFront) {
      jetBar.position.set(clamp(frontX, -L / 2, L / 2), standOffU * 0.35 + 0.04, 0);
      jetMat.opacity = 0.65 + Math.random() * 0.25;
    } else {
      jetMat.opacity = 0;
    }
  }

  // -------------------------------------------------------------------------
  // 3) FRW 3B GRUBU: Yatay İki Silindirik Mil + Döner Ayna + Simetrik 3B Çapak
  // -------------------------------------------------------------------------
  _buildFRWGroup() {
    const g = new THREE.Group();
    const R = 0.52;
    const shaftL = 2.95;
    const yC = 0.16;

    // Tezgâh gövdesi ve kızak rayları (masanın üstünde)
    const bedMat = new THREE.MeshStandardMaterial({
      color: 0x262e38, metalness: 0.82, roughness: 0.5, clippingPlanes: this.clips
    });
    const bedH = Math.max(0.16, (yC - R - 0.34) - TABLE_Y);
    mesh(new THREE.BoxGeometry(8.4, bedH, 2.5), bedMat, g, 0, TABLE_Y + bedH / 2, 0);
    // İki paralel krom lineer kızak mili
    for (const sz of [-0.95, 0.95]) {
      const rail = mesh(new THREE.CylinderGeometry(0.075, 0.075, 8.0, 16), this.M.steel, g, 0, yC - R - 0.22, sz);
      rail.rotation.z = Math.PI / 2;
    }

    // Sol mil (dönen) + döner ayna
    const leftRotor = new THREE.Group();
    leftRotor.position.set(0, yC, 0);
    g.add(leftRotor);

    const shaftMatL = new THREE.MeshStandardMaterial({
      color: 0x707a86, metalness: 0.88, roughness: 0.40, map: this.brushedTex,
      clippingPlanes: this.clips, clipShadows: true
    });
    const shaftLMesh = new THREE.Mesh(new THREE.CylinderGeometry(R, R, shaftL, 36), shaftMatL);
    shaftLMesh.rotation.z = Math.PI / 2;
    shaftLMesh.position.x = -shaftL / 2;
    shaftLMesh.castShadow = shaftLMesh.receiveShadow = true;
    leftRotor.add(shaftLMesh);

    // Dönüşü görünür kılan radyal oluk şeritleri (sol mil + ayna)
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0x303842, metalness: 0.6, roughness: 0.5, clippingPlanes: this.clips
    });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.BoxGeometry(shaftL * 0.72, 0.035, 0.06), stripeMat);
      st.position.set(-shaftL * 0.56, Math.cos(a) * (R + 0.005), Math.sin(a) * (R + 0.005));
      st.rotation.x = a;
      leftRotor.add(st);
    }

    // Döner 3 çeneli ayna (chuck)
    const chuckMat = new THREE.MeshStandardMaterial({
      color: 0x3a4350, metalness: 0.88, roughness: 0.38, clippingPlanes: this.clips
    });
    const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.78, 32), chuckMat);
    chuck.rotation.z = Math.PI / 2;
    chuck.position.x = -shaftL - 0.15;
    leftRotor.add(chuck);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.24), this.M.accent);
      jaw.position.set(-shaftL + 0.25, Math.cos(a) * (R + 0.12), Math.sin(a) * (R + 0.12));
      jaw.rotation.x = a;
      leftRotor.add(jaw);
    }

    // Sabit motor başlığı (sol uç) — kesitte kırpılır
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0x3a424c, metalness: 0.85, roughness: 0.45, clippingPlanes: this.clips
    });
    const jawMat = new THREE.MeshStandardMaterial({
      color: 0xff7a1a, metalness: 0.2, roughness: 0.4, emissive: 0xff5a00, emissiveIntensity: 0.5, clippingPlanes: this.clips
    });
    // Çeneler de kesitte kırpılsın
    leftRotor.children.forEach((ch) => {
      if (ch.material === this.M.accent) ch.material = jawMat;
    });
    mesh(new THREE.BoxGeometry(0.95, 1.85, 1.9), housingMat, g, -shaftL - 0.98, yC - 0.05, 0);

    // Sağ mil (eksenel yığma hareketli — dönmez)
    const rightSlide = new THREE.Group();
    rightSlide.position.set(0, yC, 0);
    g.add(rightSlide);

    const shaftMatR = shaftMatL.clone();
    shaftMatR.clippingPlanes = this.clips;
    const shaftRMesh = new THREE.Mesh(new THREE.CylinderGeometry(R, R, shaftL, 36), shaftMatR);
    shaftRMesh.rotation.z = Math.PI / 2;
    shaftRMesh.position.x = shaftL / 2;
    shaftRMesh.castShadow = shaftRMesh.receiveShadow = true;
    rightSlide.add(shaftRMesh);

    const clampBlock = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.55, 1.75), chuckMat);
    clampBlock.position.set(shaftL + 0.18, 0, 0);
    rightSlide.add(clampBlock);
    const pistonMat = new THREE.MeshStandardMaterial({
      color: 0x707a86, metalness: 0.9, roughness: 0.38, clippingPlanes: this.clips
    });
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.2, 20), pistonMat);
    pistonRod.rotation.z = Math.PI / 2;
    pistonRod.position.set(shaftL + 1.05, 0, 0);
    rightSlide.add(pistonRod);

    // Temas yüzeyi sürtünme kızarma halkası (emissive — ark/kıvılcım yok)
    const hotRingMat = new THREE.MeshStandardMaterial({
      color: 0x3b1a0c, emissive: 0xff4500, emissiveIntensity: 0,
      transparent: true, opacity: 0.92, roughness: 0.4, clippingPlanes: this.clips
    });
    const hotRing = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.012, R + 0.012, 0.34, 36), hotRingMat);
    hotRing.rotation.z = Math.PI / 2;
    hotRing.position.set(0, yC, 0);
    g.add(hotRing);

    // Simetrik 3B Çapak (Flash) Halkası — çift kıvrımlı LatheGeometry
    const flashPts = [
      new THREE.Vector2(R * 0.98, -0.26),
      new THREE.Vector2(R + 0.12, -0.24),
      new THREE.Vector2(R + 0.28, -0.17),
      new THREE.Vector2(R + 0.30, -0.07),
      new THREE.Vector2(R + 0.16, 0.0),
      new THREE.Vector2(R + 0.30, 0.07),
      new THREE.Vector2(R + 0.28, 0.17),
      new THREE.Vector2(R + 0.12, 0.24),
      new THREE.Vector2(R * 0.98, 0.26)
    ];
    const flashGeo = new THREE.LatheGeometry(flashPts, 42);
    flashGeo.rotateZ(Math.PI / 2);
    const flashMat = new THREE.MeshStandardMaterial({
      color: 0x6f7984, metalness: 0.84, roughness: 0.36, emissive: 0xff4200, emissiveIntensity: 0,
      clippingPlanes: this.clips, side: THREE.DoubleSide
    });
    const flashCollar = new THREE.Mesh(flashGeo, flashMat);
    flashCollar.position.set(0, yC, 0);
    flashCollar.scale.set(0.01, 0.01, 0.01);
    flashCollar.visible = false;
    g.add(flashCollar);

    g.userData = {
      R, shaftL, yC, leftRotor, rightSlide, shaftMatL, shaftMatR,
      hotRing, hotRingMat, flashCollar, flashMat
    };
    return g;
  }

  // -------------------------------------------------------------------------
  // 4) DFW 3B GRUBU: Yarı Saydam Vakum Odası + İki Metal Blok + Hidrolik Baskı
  // -------------------------------------------------------------------------
  _buildDFWGroup() {
    const g = new THREE.Group();
    const bw = 3.2; // X genişliği
    const bd = 2.6; // Z derinliği
    const bh = 0.56; // Her bir bloğun kalınlığı
    const yIface = 0.0;

    // Alt ve Üst grafit baskı plakaları (hydraulic platens)
    const platenMat = new THREE.MeshStandardMaterial({
      color: 0x262c34, metalness: 0.45, roughness: 0.72, clippingPlanes: this.clips
    });
    const lowPostMat = new THREE.MeshStandardMaterial({
      color: 0x3a424c, metalness: 0.85, roughness: 0.45, clippingPlanes: this.clips
    });
    const lowPlatenH = Math.max(0.18, (-bh - TABLE_Y) * 0.55);
    mesh(new THREE.BoxGeometry(bw + 0.5, lowPlatenH, bd + 0.5), platenMat, g, 0, -bh - lowPlatenH / 2, 0);
    const lowPostH = Math.max(0.1, (-bh - lowPlatenH) - TABLE_Y);
    mesh(new THREE.CylinderGeometry(0.45, 0.52, lowPostH, 24), lowPostMat, g, 0, TABLE_Y + lowPostH / 2, 0);

    const upperPress = new THREE.Group();
    mesh(new THREE.BoxGeometry(bw + 0.5, 0.24, bd + 0.5), platenMat, upperPress, 0, 0.12, 0);
    mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.15, 24), this.M.steel, upperPress, 0, 0.80, 0);
    upperPress.position.set(0, bh + 0.16, 0);
    g.add(upperPress);

    // Alt Blok (ör. Tungsten W) ve Üst Blok (ör. Bakır Cu)
    const botMat = new THREE.MeshStandardMaterial({
      color: 0x484f59, metalness: 0.88, roughness: 0.38, emissive: 0xff3b00, emissiveIntensity: 0,
      map: this.brushedTex, clippingPlanes: this.clips, clipShadows: true
    });
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xc87742, metalness: 0.96, roughness: 0.25, emissive: 0xff3b00, emissiveIntensity: 0,
      map: this.brushedTex, clippingPlanes: this.clips, clipShadows: true
    });
    const botBlock = mesh(new THREE.BoxGeometry(bw, bh, bd), botMat, g, 0, yIface - bh / 2, 0);
    const topBlock = mesh(new THREE.BoxGeometry(bw, bh, bd), topMat, g, 0, yIface + bh / 2, 0);
    botBlock.receiveShadow = topBlock.receiveShadow = true;

    // Zamanla silinen ara yüzey temas hattı
    const seamMat = new THREE.MeshBasicMaterial({
      color: 0x05080d, transparent: true, opacity: 0.95, clippingPlanes: this.clips
    });
    const seamBand = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.02, 0.028, bd + 0.02), seamMat);
    seamBand.position.set(0, yIface, 0);
    g.add(seamBand);

    // Fırın indüksiyon ısıtıcı halkaları (kesitte kırpılır)
    const coilMat = new THREE.MeshStandardMaterial({
      color: 0xc87742, metalness: 0.95, roughness: 0.28, emissive: 0xff4200, emissiveIntensity: 0,
      clippingPlanes: this.clips
    });
    for (const cy of [-0.42, 0.0, 0.42]) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.055, 10, 40), coilMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = cy;
      g.add(coil);
    }

    // Yarı saydam Vakum Odası çerçevesi
    const vacGeo = new THREE.BoxGeometry(bw + 2.8, 3.6, bd + 2.6);
    const vacEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(vacGeo),
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
    );
    const vacWalls = new THREE.Mesh(
      vacGeo,
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0.055, depthWrite: false, side: THREE.BackSide
      })
    );
    const vacChamber = new THREE.Group();
    vacChamber.add(vacEdges, vacWalls);
    vacChamber.position.set(0, TABLE_Y + 1.85, 0);
    g.add(vacChamber);

    g.userData = {
      bw, bd, bh, yIface, botMat, topMat, botBlock, topBlock,
      upperPress, seamBand, seamMat, coilMat, vacChamber
    };
    return g;
  }

  // -------------------------------------------------------------------------
  // Katı Hal Yapılandırma, Sıfırlama, Önizleme ve Animasyon
  // -------------------------------------------------------------------------
  _applySolidStateConfig(ev) {
    const prevType = this.ssType;
    this.isSolidState = true;
    this.ssType = ev.params.method; // 'FSW' | 'EXW' | 'FRW' | 'DFW'
    this.style = this.ssType.toLowerCase();
    this.sectionAxis = this.ssType === 'EXW' || this.ssType === 'FRW' ? 'z' : 'x';
    this.layout = 'solid_state';

    const look = MATERIAL_LOOK[ev.params.material] || MATERIAL_LOOK.LOW_CARBON_STEEL;
    const leftLook = look.left || look;
    const rightLook = look.right || look;
    const sm = ev.solidStateMetrics || {};

    if (this.ssType === 'FSW') {
      const u = this.ssGroups.FSW.userData;
      u.matL.color.setHex(leftLook.color); u.matL.metalness = leftLook.metalness; u.matL.roughness = leftLook.roughness;
      u.matR.color.setHex(rightLook.color); u.matR.metalness = rightLook.metalness; u.matR.roughness = rightLook.roughness;
      u.trackMat.color.setHex(mixHex(leftLook.color, 0xe2e8f0, 0.22));
      u.flashMat.color.setHex(mixHex(leftLook.color, 0x94a3b8, 0.15));
      this._pendingSecCanvas = { T: u.T, widthUnits: 2 * PLATE_W, y0: -u.T - 0.30, y1: 0.72, axis: 'x' };
    } else if (this.ssType === 'EXW') {
      const u = this.ssGroups.EXW.userData;
      // Dissimilar değilse üst levhayı hafifçe daha açık tonda ayırt et
      const botHex = leftLook.color;
      const topHex = look.right ? rightLook.color : mixHex(leftLook.color, 0xe2e8f0, 0.42);
      u.baseMat.color.setHex(botHex); u.baseMat.metalness = leftLook.metalness; u.baseMat.roughness = leftLook.roughness;
      u.flyMat.color.setHex(topHex); u.flyMat.metalness = rightLook.metalness; u.flyMat.roughness = Math.max(0.24, rightLook.roughness * 0.85);
      u.standOffU = clamp(0.14 + (Number(sm.standOffMm) || 2.5) * 0.085, 0.14, 0.62);
      this._pendingSecCanvas = { T: u.tBase, widthUnits: u.L + 0.4, y0: -u.tBase - 0.34, y1: 0.98, axis: 'z' };
    } else if (this.ssType === 'FRW') {
      const u = this.ssGroups.FRW.userData;
      u.shaftMatL.color.setHex(leftLook.color); u.shaftMatL.metalness = leftLook.metalness; u.shaftMatL.roughness = leftLook.roughness;
      u.shaftMatR.color.setHex(rightLook.color); u.shaftMatR.metalness = rightLook.metalness; u.shaftMatR.roughness = rightLook.roughness;
      u.flashMat.color.setHex(mixHex(leftLook.color, rightLook.color, 0.5));
      this._pendingSecCanvas = { T: u.R * 2, widthUnits: 7.2, y0: u.yC - u.R - 0.52, y1: u.yC + u.R + 0.90, axis: 'z' };
    } else if (this.ssType === 'DFW') {
      const u = this.ssGroups.DFW.userData;
      const botHex = leftLook.color;
      const topHex = look.right ? rightLook.color : mixHex(leftLook.color, 0xd8dee9, 0.35);
      u.botMat.color.setHex(botHex); u.botMat.metalness = leftLook.metalness; u.botMat.roughness = leftLook.roughness;
      u.topMat.color.setHex(topHex); u.topMat.metalness = rightLook.metalness; u.topMat.roughness = rightLook.roughness;
      this._pendingSecCanvas = { T: u.bh * 2, widthUnits: 4.6, y0: -u.bh - 0.36, y1: u.bh + 0.82, axis: 'x' };
    }

    if (this._pendingSecCanvas) {
      this.secY0 = this._pendingSecCanvas.y0;
      this.secY1 = this._pendingSecCanvas.y1;
      this.secWidthUnits = this._pendingSecCanvas.widthUnits;
    }

    this._syncModeVisibility();
    if (this.sectionOn) {
      const c = this._pendingSecCanvas;
      if (c) this._resizeSectionCanvas(c.T, c.widthUnits, c.y0, c.y1, c.axis);
      this._buildSolidStateSectionCaps();
      this._drawSolidStateSection();
      this._sectionDirty = false;
    } else {
      this._sectionDirty = true;
    }
    this._syncThermalMaterials();

    if (this.sectionOn && prevType !== this.ssType && this.preset === 'section') {
      this.setCameraPreset('section');
    }
  }

  _resetSolidStateVisuals() {
    this.hasWeld = false;
    this.preview = false;
    this.ssProgress = 0;
    this.reachX = WELD_X0 - 0.05;
    this._applySolidStateProgress(0, false);
    this._syncTorchVisibility();
  }

  _fillSolidStatePreview() {
    if (this.hasWeld || this.weld || !this.ev) return;
    this.preview = true;
    this.ssProgress = 1;
    this.reachX = WELD_X1 + 0.02;
    this._applySolidStateProgress(1, true);
    if (this.sectionOn && !this._sectionDirty) this._drawSolidStateSection();
    this._syncTorchVisibility();
  }

  _applySolidStateProgress(p, cooled = false) {
    const sm = this.ev?.solidStateMetrics || {};
    const heatMul = cooled ? 0 : 1;

    if (this.ssType === 'FSW') {
      const u = this.ssGroups.FSW.userData;
      const startX = WELD_X0 + 0.45;
      const endX = WELD_X1 - 0.45;
      const plungePhase = clamp(p / 0.14, 0, 1);
      const travelPhase = clamp((p - 0.14) / 0.82, 0, 1);
      const retractPhase = clamp((p - 0.96) / 0.04, 0, 1);
      const plungeTarget = lerp(0.16, -0.025, clamp((sm.plungePct || 95) / 100, 0.45, 1.15));
      const toolY = p <= 0 ? 0.35 : (retractPhase > 0 ? lerp(plungeTarget, 0.55, retractPhase) : lerp(0.35, plungeTarget, easeInOut(plungePhase)));
      const toolX = lerp(startX, endX, travelPhase);
      u.tool.position.set(toolX, toolY, 0);
      this.torchX = toolX;
      this.reachX = p >= 0.14 ? toolX : WELD_X0 - 0.05;

      const markCount = travelPhase > 0 ? Math.min(u.MARK_N, Math.floor(travelPhase * u.MARK_N)) : 0;
      u.marks.count = markCount;
      const trackLen = Math.max(0.01, toolX - startX);
      u.trackStrip.visible = travelPhase > 0.01;
      u.trackStrip.scale.x = trackLen;
      u.trackStrip.position.set(startX + trackLen / 2, 0.002, 0);

      const flashExcess = sm.flashLevel === 'excessive';
      const flashShow = travelPhase > 0.02 && sm.flashLevel !== 'low';
      u.flashL.visible = u.flashR.visible = flashShow;
      if (flashShow) {
        const fh = flashExcess ? 0.095 : 0.028;
        const fw = flashExcess ? 0.15 : 0.06;
        u.flashL.scale.set(trackLen, fh / 0.05, fw / 0.09);
        u.flashR.scale.set(trackLen, fh / 0.05, fw / 0.09);
        u.flashL.position.set(startX + trackLen / 2, fh * 0.45, 0.43);
        u.flashR.position.set(startX + trackLen / 2, fh * 0.45, -0.43);
      }

      const heatInt = p > 0.04 && p < 0.98 ? heatMul * clamp(0.45 + ((sm.peakTempPctTm || 72) - 45) / 55, 0.3, 1.0) : 0;
      u.heatRing.position.set(toolX, 0.014, 0);
      u.heatRingMat.opacity = heatInt * 0.85;
      u.shoulderMat.emissiveIntensity = heatInt * 1.4;
      u.pinMat.emissiveIntensity = heatInt * 1.8;
    } else if (this.ssType === 'EXW') {
      const u = this.ssGroups.EXW.userData;
      this._deformEXWFlyer(cooled && p >= 1 ? 1 : p);
      this.torchX = lerp(-u.L / 2, u.L / 2, p);
      this.reachX = p > 0.45 ? WELD_X1 + 0.02 : WELD_X0 - 0.05;
    } else if (this.ssType === 'FRW') {
      const u = this.ssGroups.FRW.userData;
      const heatPhase = clamp(p / 0.62, 0, 1);
      const upsetPhase = clamp((p - 0.62) / 0.22, 0, 1);
      const coolPhase = clamp((p - 0.84) / 0.16, 0, 1);
      const maxShorten = clamp((sm.upsetMm || 2.5) * 0.08, 0.06, 0.55);
      const slideX = p <= 0 ? 0.08 : lerp(0.08, 0, clamp(p / 0.10, 0, 1)) - easeInOut(upsetPhase) * maxShorten;
      u.rightSlide.position.x = slideX;
      this.torchX = 0;
      this.reachX = p > 0.65 ? WELD_X1 + 0.02 : WELD_X0 - 0.05;

      const glow = cooled ? 0 : (p < 0.62 ? Math.pow(heatPhase, 1.3) : (1 - coolPhase * 0.92));
      u.hotRingMat.emissiveIntensity = glow * 2.8;
      u.hotRingMat.opacity = glow > 0.02 ? clamp(glow * 0.95, 0, 0.95) : 0;

      const flashScaleMax = clamp((sm.flashMm || 3.0) / 3.4, 0.25, 2.2);
      const fGrow = easeInOut(upsetPhase);
      u.flashCollar.visible = fGrow > 0.04;
      if (u.flashCollar.visible) {
        const radS = lerp(0.76, 0.88 + 0.24 * flashScaleMax, fGrow);
        const axS = lerp(0.35, 0.65 + 0.45 * flashScaleMax, fGrow);
        u.flashCollar.scale.set(axS, radS, radS);
        u.flashMat.emissiveIntensity = glow * 2.1;
      }
    } else if (this.ssType === 'DFW') {
      const u = this.ssGroups.DFW.userData;
      const clampPhase = clamp(p / 0.16, 0, 1);
      const heatPhase = clamp((p - 0.14) / 0.22, 0, 1);
      const diffPhase = clamp((p - 0.22) / 0.62, 0, 1);
      const coolPhase = clamp((p - 0.84) / 0.16, 0, 1);
      const excessDef = sm.hasExcessDeform ? 0.08 : 0.015;
      u.upperPress.position.y = lerp(u.bh + 0.22, u.bh - excessDef * diffPhase, easeInOut(clampPhase));
      u.topBlock.scale.set(1 + excessDef * 0.8 * diffPhase, 1 - excessDef * 0.9 * diffPhase, 1 + excessDef * 0.8 * diffPhase);
      u.topBlock.position.y = (u.bh * u.topBlock.scale.y) / 2;

      const tempFactor = clamp(((sm.tempPctTm || 65) - 30) / 55, 0.25, 1.15);
      const glow = cooled ? 0 : heatMul * heatPhase * (1 - coolPhase * 0.92) * tempFactor;
      u.botMat.emissiveIntensity = glow * 1.15;
      u.topMat.emissiveIntensity = glow * 1.35;
      u.coilMat.emissiveIntensity = glow * 2.6;

      // Zamanla silinen temas hattı (yetersiz difüzyonda kısmen kalır!)
      const minResidualSeam = sm.hasMicrovoids ? 0.55 : 0.0;
      u.seamMat.opacity = lerp(0.95, minResidualSeam, easeInOut(diffPhase));
      u.seamBand.visible = u.seamMat.opacity > 0.03;
      this.torchX = 0;
      this.reachX = p > 0.5 ? WELD_X1 + 0.02 : WELD_X0 - 0.05;
    }
  }

  _updateSolidStateWeld(dt) {
    const w = this.weld;
    w.t += dt;
    const p = clamp(w.t / w.duration, 0, 1);
    this.ssProgress = p;
    this.arcLight.intensity = 0; // Katı hal modunda ark ışığı KESİNLİKLE kapalı!

    // Aktif dönme hareketleri
    if (this.ssType === 'FSW') {
      const rpm = this.ev?.solidStateMetrics?.rpm || 950;
      this.ssGroups.FSW.userData.spindle.rotation.y += dt * (8 + rpm * 0.014);
    } else if (this.ssType === 'FRW' && p < 0.64) {
      const brake = p > 0.56 ? clamp(1 - (p - 0.56) / 0.08, 0, 1) : 1;
      this.ssGroups.FRW.userData.leftRotor.rotation.x += dt * 19 * brake;
    }

    this._applySolidStateProgress(p, false);
    this._syncTorchVisibility();

    let label = 'Katı hal birleştirme ilerliyor…';
    if (this.ssType === 'FSW') {
      label = p < 0.14
        ? 'FSW 1/3 — Dönen pim & omuz plakaya dalıyor (sürtünme ön ısıtması)'
        : p < 0.96
        ? `FSW 2/3 — Plastikleşmiş karıştırma (T < T_erg, ark/sıvı havuz yok • %${Math.round(p * 100)})`
        : 'FSW 3/3 — Takım geri çekiliyor';
    } else if (this.ssType === 'EXW') {
      label = p < 0.08
        ? 'EXW 1/3 — Patlayıcı toz ateşleniyor (kontrollü detonasyon)'
        : p < 0.94
        ? `EXW 2/3 — Açılı çarpışma & oksit/hava jet süpürmesi (%${Math.round(p * 100)})`
        : 'EXW 3/3 — Dalgalı katı hal ara yüzeyi tamamlandı';
    } else if (this.ssType === 'FRW') {
      label = p < 0.62
        ? `FRW 1/3 — Eksenel dönme & temas yüzeyi sürtünme ısınması (%${Math.round((p / 0.62) * 100)})`
        : p < 0.84
        ? 'FRW 2/3 — Frenleme & eksenel yığma basıncı (simetrik çapak oluşumu)'
        : 'FRW 3/3 — Baskı altında katı hal soğuma';
    } else if (this.ssType === 'DFW') {
      label = p < 0.18
        ? 'DFW 1/3 — Vakum odası & eksenel baskı uygulanıyor'
        : p < 0.84
        ? `DFW 2/3 — Vakumda homojen ısınma & atomik yayınma (temas hattı siliniyor • %${Math.round(p * 100)})`
        : 'DFW 3/3 — Kontrollü vakum fırını soğuması';
    }

    try {
      if (w.onProgress) w.onProgress(p, label);
    } catch (e) { /* yoksay */ }
    if (p >= 1) this._finishWeld(false);
  }

  _updateSolidStateIdle(dt) {
    // Beklemede FSW takımı çok yavaş rölantide dönerek görsel canlılık versin (kesit kapalıyken)
    if (this.ssType === 'FSW' && !this.hasWeld && !this.sectionOn) {
      this.ssGroups.FSW.userData.spindle.rotation.y += dt * 2.2;
    }
  }

  // -------------------------------------------------------------------------
  // Katı Hal 3B Kesit End-Cap'leri (FSW / EXW / FRW / DFW)
  // -------------------------------------------------------------------------
  _buildSolidStateSectionCaps() {
    this._sectionCapBuildCount++;
    const grp = this.ssSectionCaps;
    while (grp.children.length) {
      disposeTree(grp.children.pop());
    }
    const ev = this.ev;
    if (!ev || !this.isSolidState) return;
    const sm = ev.solidStateMetrics || {};
    const look = MATERIAL_LOOK[ev.params.material] || MATERIAL_LOOK.LOW_CARBON_STEEL;
    const leftLook = look.left || look;
    const rightLook = look.right || look;
    const own = (o) => { o.userData.ownMat = true; return o; };
    this._ssDefectAnchors = {};

    const makeCap = (pts, mat, offset, axis = this.sectionAxis, order = 5) => {
      if (!pts || pts.length < 3) return null;
      const shape = new THREE.Shape(
        axis === 'x'
          ? pts.map(([z, y]) => new THREE.Vector2(-z, y))
          : pts.map(([x, y]) => new THREE.Vector2(x, y))
      );
      const geo = new THREE.ShapeGeometry(shape, 18);
      if (axis === 'x') geo.rotateY(Math.PI / 2);
      const m = own(new THREE.Mesh(geo, mat));
      if (axis === 'x') m.position.x = CUT_X + offset;
      else m.position.z = offset;
      m.renderOrder = order;
      return m;
    };

    const metalCapMat = (lk, tint = 0xcbd5e1, mix = 0.16) =>
      new THREE.MeshStandardMaterial({
        color: mixHex(lk.color, tint, mix),
        metalness: Math.min(0.84, lk.metalness * 0.9),
        roughness: Math.max(0.28, lk.roughness * 0.72),
        side: THREE.DoubleSide
      });

    // --- 1) FSW KESİTİ (X = 0, Kadeh/Soğan Halkası NZ/SZ -> TMAZ -> HAZ) ---
    if (this.ssType === 'FSW') {
      const T = this.ssGroups.FSW.userData.T;
      const W = PLATE_W;
      // Alt destek altlığı (anvil) kesit kapağı
      grp.add(makeCap([[-W - 0.1, TABLE_Y], [W + 0.1, TABLE_Y], [W + 0.1, -T], [-W - 0.1, -T]], new THREE.MeshStandardMaterial({
        color: 0x2d3540, metalness: 0.80, roughness: 0.52, side: THREE.DoubleSide
      }), 0.0005, 'x', 3));
      // Sol & Sağ Ana Metal kapakları
      grp.add(makeCap([[0.002, -T], [W, -T], [W, 0], [0.002, 0]], metalCapMat(leftLook), 0.001, 'x', 4));
      grp.add(makeCap([[-W, -T], [-0.002, -T], [-0.002, 0], [-W, 0]], metalCapMat(rightLook), 0.001, 'x', 4));

      // Kadeh (basin) profilleri: HAZ -> TMAZ -> NZ/SZ
      const kScale = clamp(0.11, 0.08, 0.14);
      const nzBot = clamp((sm.nzHalfMm || 2.5) * 0.085, 0.16, 0.34);
      const nzTop = clamp(nzBot * 1.95, 0.36, 0.56);
      const tmazW = clamp((sm.tmazWidthMm || 1.5) * kScale, 0.12, 0.32);
      const hazW = clamp((sm.hazBandMm || 2.0) * kScale, 0.16, 0.68);
      const pinD = sm.hasKissingBond ? T * 0.80 : T * 0.97;

      const basinPoly = (topR, botR, depth) => {
        const right = [];
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const y = -t * depth;
          // Kadeh eğrisi: üst omuzdan pim tabanına daralır
          const r = botR + (topR - botR) * Math.pow(1 - t, 1.55);
          right.push([r, y]);
        }
        const left = right.slice().reverse().map(([z, y]) => [-z, y]);
        return [...right, ...left];
      };

      const hazPoly = basinPoly(nzTop + tmazW + hazW, nzBot + tmazW + hazW * 0.85, T);
      const tmazPoly = basinPoly(nzTop + tmazW, nzBot + tmazW * 0.85, Math.min(T, pinD + 0.04));
      const nzPoly = basinPoly(nzTop, nzBot, pinD);

      const hazHex = parseHex(this.hints?.hazTintHex, 0x38bdf8);
      grp.add(makeCap(hazPoly, new THREE.MeshStandardMaterial({
        color: mixHex(leftLook.color, hazHex, 0.48), emissive: hazHex, emissiveIntensity: 0.22,
        metalness: 0.45, roughness: 0.42, side: THREE.DoubleSide
      }), 0.004, 'x', 5));
      grp.add(makeCap(tmazPoly, new THREE.MeshStandardMaterial({
        color: mixHex(leftLook.color, 0xa855f7, 0.52), emissive: 0x9333ea, emissiveIntensity: 0.24,
        metalness: 0.52, roughness: 0.38, side: THREE.DoubleSide
      }), 0.006, 'x', 6));
      grp.add(makeCap(nzPoly, new THREE.MeshStandardMaterial({
        color: mixHex(leftLook.color, 0xfbbf24, 0.44), emissive: 0xd97706, emissiveIntensity: 0.20,
        metalness: 0.68, roughness: 0.28, side: THREE.DoubleSide
      }), 0.008, 'x', 7));

      // Aşırı yüzey çapağı (flash) kulakçıkları
      if (sm.flashLevel === 'excessive') {
        for (const s of [-1, 1]) {
          const flPts = [
            [s * (nzTop - 0.04), 0], [s * (nzTop + 0.16), 0],
            [s * (nzTop + 0.22), 0.12], [s * (nzTop + 0.04), 0.14]
          ];
          grp.add(makeCap(flPts, metalCapMat(leftLook, 0xfb923c, 0.3), 0.009, 'x', 7));
        }
        this._ssDefectAnchors.excessive_flash = [-(nzTop + 0.12), 0.08];
      }

      // Tünel (kurt deliği) boşluğu (ilerleyen tarafta koyu oyuk + parlak halka)
      if (sm.hasTunnel) {
        const tz = -nzBot * 0.55;
        const ty = -pinD * 0.72;
        const tr = 0.068;
        const cav = own(new THREE.Mesh(
          new THREE.CircleGeometry(tr, 20),
          new THREE.MeshBasicMaterial({ color: 0x05080f, side: THREE.DoubleSide, toneMapped: false })
        ));
        cav.rotation.y = Math.PI / 2;
        cav.position.set(CUT_X + 0.012, ty, tz);
        cav.renderOrder = 8;
        const rim = own(new THREE.Mesh(
          new THREE.TorusGeometry(tr, 0.009, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, toneMapped: false })
        ));
        rim.rotation.y = Math.PI / 2;
        rim.position.set(CUT_X + 0.013, ty, tz);
        rim.renderOrder = 9;
        grp.add(cav, rim);
        this._ssDefectAnchors.tunnel_void = [tz, ty];
      }

      // Kök birleşmeme (kissing bond) — kökten yukarı ince koyu çizgi
      if (sm.hasKissingBond) {
        const kbPts = [
          new THREE.Vector3(CUT_X + 0.013, -T, 0),
          new THREE.Vector3(CUT_X + 0.013, -pinD * 0.92, 0.015),
          new THREE.Vector3(CUT_X + 0.013, -pinD * 0.82, -0.01)
        ];
        const curve = new THREE.CatmullRomCurve3(kbPts);
        const kb = own(new THREE.Mesh(
          new THREE.TubeGeometry(curve, 12, 0.011, 8, false),
          new THREE.MeshBasicMaterial({ color: 0xf87171, toneMapped: false })
        ));
        kb.renderOrder = 9;
        grp.add(kb);
        this._ssDefectAnchors.kissing_bond = [0, -(T + pinD) * 0.48];
      }

      this._ssGeoCache = { T, nzTop, nzBot, tmazW, hazW, pinD };
    }

    // --- 2) EXW KESİTİ (Z = 0 Boyuna Kesit, Sinüzoidal Dalgalı Ara Yüzey + IMC Cepleri) ---
    else if (this.ssType === 'EXW') {
      const u = this.ssGroups.EXW.userData;
      const L2 = u.L / 2;
      const tB = u.tBase;
      const tF = u.tFly;
      const st = sm.interfaceState || 'wavy';
      const amp = st === 'flat' ? 0.006 : st === 'imc' ? 0.095 : 0.068;
      const waves = st === 'flat' ? 6 : 12;
      const N = 160;
      const wavePts = [];
      for (let i = 0; i <= N; i++) {
        const x = lerp(-L2, L2, i / N);
        const phase = ((x + L2) / u.L) * waves * Math.PI * 2;
        // Hafif asimetrik patlamalı dalga formu (sin + 0.25*sin(2x))
        const y = amp * (Math.sin(phase) + 0.22 * Math.sin(phase * 2));
        wavePts.push([x, y]);
      }

      // Alt levha (Çelik) kesiti: [-L2, -tB] -> [L2, -tB] -> wavePts (ters)
      const basePoly = [[-L2, -tB], [L2, -tB], ...wavePts.slice().reverse()];
      // Üst levha (Alüminyum) kesiti: wavePts -> [L2, tF] -> [-L2, tF]
      const flyPoly = [...wavePts, [L2, tF], [-L2, tF]];

      const botHex = leftLook.color;
      const topHex = look.right ? rightLook.color : mixHex(leftLook.color, 0xe2e8f0, 0.42);
      // Alt destek bloğu kesit kapağı
      grp.add(makeCap([[-L2 - 0.2, TABLE_Y], [L2 + 0.2, TABLE_Y], [L2 + 0.2, -tB], [-L2 - 0.2, -tB]], new THREE.MeshStandardMaterial({
        color: 0x2b323d, metalness: 0.80, roughness: 0.52, side: THREE.DoubleSide
      }), 0.002, 'z', 3));
      grp.add(makeCap(basePoly, metalCapMat({ ...leftLook, color: botHex }, 0x94a3b8, 0.12), 0.004, 'z', 4));
      grp.add(makeCap(flyPoly, metalCapMat({ ...rightLook, color: topHex }, 0xf8fafc, 0.24), 0.004, 'z', 4));

      // Dar şok deformasyon bandı (dalga hattı boyunca ince cyan parlama)
      const bandTop = wavePts.map(([x, y]) => [x, y + (st === 'flat' ? 0.015 : 0.032)]);
      const bandBot = wavePts.slice().reverse().map(([x, y]) => [x, y - (st === 'flat' ? 0.015 : 0.032)]);
      grp.add(makeCap([...bandTop, ...bandBot], new THREE.MeshBasicMaterial({
        color: st === 'imc' ? 0xef4444 : st === 'flat' ? 0xf59e0b : 0x22d3ee,
        transparent: true, opacity: 0.34, side: THREE.DoubleSide
      }), 0.007, 'z', 5));

      // Düz/zayıf bağda koyu ayrılma boşlukları
      if (st === 'flat') {
        for (let k = -3; k <= 3; k++) {
          const gx = k * 1.05;
          const gap = own(new THREE.Mesh(
            new THREE.PlaneGeometry(0.46, 0.024),
            new THREE.MeshBasicMaterial({ color: 0x05080d, side: THREE.DoubleSide, toneMapped: false })
          ));
          gap.position.set(gx, 0, 0.011);
          gap.renderOrder = 7;
          grp.add(gap);
        }
        this._ssDefectAnchors.exw_weak_bond = [0.6, 0];
      }

      // Aşırı enerjide kırmızı/koyu yerel IMC ergime cepleri (dalga girdaplarında)
      if (st === 'imc') {
        for (let k = 0; k < waves; k++) {
          const cx = lerp(-L2 + 0.32, L2 - 0.32, k / Math.max(1, waves - 1));
          const cy = (k % 2 === 0 ? 1 : -1) * amp * 0.45;
          const pocket = own(new THREE.Mesh(
            new THREE.CircleGeometry(0.068, 16),
            new THREE.MeshBasicMaterial({ color: 0x991b1b, side: THREE.DoubleSide, toneMapped: false })
          ));
          pocket.scale.set(1.55, 0.72, 1);
          pocket.position.set(cx, cy, 0.011);
          pocket.renderOrder = 7;
          const rim = own(new THREE.Mesh(
            new THREE.TorusGeometry(0.068, 0.010, 6, 18),
            new THREE.MeshBasicMaterial({ color: 0xff4040, toneMapped: false })
          ));
          rim.scale.set(1.55, 0.72, 1);
          rim.position.set(cx, cy, 0.013);
          rim.renderOrder = 8;
          grp.add(pocket, rim);
          if (k === Math.floor(waves * 0.6)) this._ssDefectAnchors.exw_imc_pockets = [cx, cy];
        }
      }

      this._ssGeoCache = { L: u.L, tB, tF, amp, waves, st, wavePts };
    }

    // --- 3) FRW KESİTİ (Z = 0 Boyuna Eksenel Kesit + Çapak Kulakçıkları + Dar ITAB) ---
    else if (this.ssType === 'FRW') {
      const u = this.ssGroups.FRW.userData;
      const R = u.R;
      const yC = u.yC;
      const sL = u.shaftL;
      const flashH = clamp((sm.flashMm || 3.0) * 0.078, 0.08, 0.44);
      const flashW = clamp(0.16 + flashH * 0.65, 0.14, 0.42);
      const hazW = clamp((ev.hazWidthMm || 2.0) * 0.10, 0.12, 0.56);
      const tmazW = clamp(0.08 + hazW * 0.25, 0.08, 0.22);

      // Sol ve Sağ Mil boyuna kesit kapakları
      grp.add(makeCap([[-sL, yC - R], [0, yC - R], [0, yC + R], [-sL, yC + R]], metalCapMat(leftLook), 0.003, 'z', 4));
      grp.add(makeCap([[0, yC - R], [sL, yC - R], [sL, yC + R], [0, yC + R]], metalCapMat(rightLook), 0.003, 'z', 4));

      // Üst & Alt simetrik kıvrımlı çapak (flash) boyuna kesit kulakçıkları
      if (!sm.hasColdBond || flashH > 0.12) {
        const flMat = metalCapMat(leftLook, 0xfb923c, 0.24);
        for (const sy of [1, -1]) {
          const baseY = yC + sy * R;
          const lobe = [
            [-flashW * 1.05, baseY],
            [-flashW * 1.15, baseY + sy * flashH * 0.72],
            [-flashW * 0.48, baseY + sy * flashH],
            [0, baseY + sy * flashH * 0.55],
            [flashW * 0.48, baseY + sy * flashH],
            [flashW * 1.15, baseY + sy * flashH * 0.72],
            [flashW * 1.05, baseY]
          ];
          grp.add(makeCap(lobe, flMat, 0.004, 'z', 5));
        }
        if (sm.hasExcessFlash) {
          this._ssDefectAnchors.frw_excess_flash = [flashW * 0.5, yC + R + flashH * 0.75];
        }
      }

      // Dar kum saati biçimli ITAB (HAZ) ve merkez TMAZ bandı
      const hourglass = (halfMid, halfEdge) => {
        const right = [];
        for (let i = 0; i <= 20; i++) {
          const s = lerp(-1, 1, i / 20);
          const w = halfMid + (halfEdge - halfMid) * (s * s);
          right.push([w, yC + s * R]);
        }
        const left = right.slice().reverse().map(([x, y]) => [-x, y]);
        return [...right, ...left];
      };

      const hazHex = parseHex(this.hints?.hazTintHex, 0xfb923c);
      grp.add(makeCap(hourglass(tmazW + hazW * 0.75, tmazW + hazW * 1.15), new THREE.MeshStandardMaterial({
        color: mixHex(leftLook.color, hazHex, 0.52), emissive: hazHex, emissiveIntensity: 0.22,
        metalness: 0.45, roughness: 0.42, side: THREE.DoubleSide
      }), 0.006, 'z', 5));
      grp.add(makeCap(hourglass(tmazW * 0.8, tmazW * 1.2), new THREE.MeshStandardMaterial({
        color: mixHex(leftLook.color, 0xfbbf24, 0.45), emissive: 0xd97706, emissiveIntensity: 0.25,
        metalness: 0.62, roughness: 0.32, side: THREE.DoubleSide
      }), 0.008, 'z', 6));

      // Soğuk bağ / oksit kalıntısı hattı (X = 0 boyunca koyu/kırmızı kopuk çizgi)
      if (sm.hasColdBond) {
        const line = own(new THREE.Mesh(
          new THREE.PlaneGeometry(0.036, R * 1.88),
          new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, toneMapped: false })
        ));
        line.position.set(0, yC, 0.012);
        line.renderOrder = 8;
        const inner = own(new THREE.Mesh(
          new THREE.PlaneGeometry(0.016, R * 1.84),
          new THREE.MeshBasicMaterial({ color: 0x05080d, side: THREE.DoubleSide, toneMapped: false })
        ));
        inner.position.set(0, yC, 0.013);
        inner.renderOrder = 9;
        grp.add(line, inner);
        this._ssDefectAnchors.frw_cold_bond = [0, yC + R * 0.25];
      }

      this._ssGeoCache = { R, yC, sL, flashH, flashW, hazW, tmazW };
    }

    // --- 4) DFW KESİTİ (X = 0 Enine Kesit — Alt/Üst Blok + Atomik Yayınma / Mikro Boşluklar) ---
    else if (this.ssType === 'DFW') {
      const u = this.ssGroups.DFW.userData;
      const bd2 = u.bd / 2;
      const bh = u.bh;
      const bulge = sm.hasExcessDeform ? 0.14 : 0;

      const botHex = leftLook.color;
      const topHex = look.right ? rightLook.color : mixHex(leftLook.color, 0xd8dee9, 0.35);
      // Alt grafit tabla kesit kapağı
      const lowPlatenH = Math.max(0.18, (-bh - TABLE_Y) * 0.55);
      grp.add(makeCap([[-bd2 - 0.25, -bh - lowPlatenH], [bd2 + 0.25, -bh - lowPlatenH], [bd2 + 0.25, -bh], [-bd2 - 0.25, -bh]], new THREE.MeshStandardMaterial({
        color: 0x222830, metalness: 0.45, roughness: 0.72, side: THREE.DoubleSide
      }), 0.002, 'x', 3));
      grp.add(makeCap([[-bd2, -bh], [bd2, -bh], [bd2, 0], [-bd2, 0]], metalCapMat({ ...leftLook, color: botHex }, 0x94a3b8, 0.14), 0.004, 'x', 4));
      const topPoly = [
        [-bd2, 0], [bd2, 0],
        [bd2 + bulge, bh * 0.5], [bd2, bh],
        [-bd2, bh], [-bd2 - bulge, bh * 0.5]
      ];
      grp.add(makeCap(topPoly, metalCapMat({ ...rightLook, color: topHex }, 0xf8fafc, 0.16), 0.004, 'x', 4));

      // Atomik difüzyon geçiş bandı (Y = 0)
      const bandH = sm.hasGrainGrowth ? 0.11 : 0.042;
      const bandCol = sm.hasGrainGrowth ? 0xef4444 : 0xa855f7;
      grp.add(makeCap([[-bd2, -bandH], [bd2, -bandH], [bd2, bandH], [-bd2, bandH]], new THREE.MeshBasicMaterial({
        color: bandCol, transparent: true, opacity: sm.hasGrainGrowth ? 0.58 : 0.42, side: THREE.DoubleSide
      }), 0.008, 'x', 6));

      if (sm.hasGrainGrowth) {
        this._ssDefectAnchors.dfw_grain_growth = [-bd2 * 0.35, 0];
      }
      if (sm.hasExcessDeform) {
        this._ssDefectAnchors.dfw_excess_deform = [-(bd2 + bulge * 0.7), bh * 0.5];
      }

      // Yetersiz sıcaklık/sürede ara yüzey mikro boşlukları (microvoids)
      if (sm.hasMicrovoids) {
        const count = 9;
        for (let i = 0; i < count; i++) {
          const vz = lerp(-bd2 * 0.84, bd2 * 0.84, i / (count - 1));
          const pit = own(new THREE.Mesh(
            new THREE.CircleGeometry(0.044, 14),
            new THREE.MeshBasicMaterial({ color: 0x05080f, side: THREE.DoubleSide, toneMapped: false })
          ));
          pit.rotation.y = Math.PI / 2;
          pit.scale.set(1.75, 0.62, 1);
          pit.position.set(CUT_X + 0.011, 0, vz);
          pit.renderOrder = 8;
          const rim = own(new THREE.Mesh(
            new THREE.TorusGeometry(0.044, 0.007, 6, 16),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false })
          ));
          rim.rotation.y = Math.PI / 2;
          rim.scale.set(1.75, 0.62, 1);
          rim.position.set(CUT_X + 0.013, 0, vz);
          rim.renderOrder = 9;
          grp.add(pit, rim);
          if (i === 5) this._ssDefectAnchors.dfw_microvoids = [vz, 0];
        }
      }

      this._ssGeoCache = { bd2, bh, bandH };
    }
  }

  // -------------------------------------------------------------------------
  // Katı Hal Makro-Dağlama & CAD Etiket Katmanı
  // -------------------------------------------------------------------------
  _drawSolidStateSection() {
    const ev = this.ev;
    if (!ev || !this.isSolidState || !this.secCtx) return;
    this._sectionDrawCount++;
    const sm = ev.solidStateMetrics || {};
    const gc = this._ssGeoCache || {};
    const cv = this.secCanvas;
    const g = this.secCtx;
    const W = cv.width;
    const H = cv.height;
    const halfW = (this.secWidthUnits || 2 * PLATE_W) / 2;
    const axis = this.sectionAxis;
    const X = (coord) => (axis === 'x' ? ((halfW - coord) / (2 * halfW)) * W : ((coord + halfW) / (2 * halfW)) * W);
    const Y = (y) => ((this.secY1 - y) / (this.secY1 - this.secY0)) * H;
    const font = (px, w = 600) => `${w} ${px}px "Segoe UI", Inter, Roboto, sans-serif`;
    const clipText = (txt, maxLen) => (txt.length > maxLen ? `${txt.slice(0, maxLen - 1).trimEnd()}…` : txt);

    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round';
    g.lineCap = 'round';

    const drawLabel = (text, anchor, color, lx, ly, align) => {
      g.font = font(21, 700);
      const tw = g.measureText(text).width;
      const boxW = tw + 24;
      let bxL = align === 'left' ? lx : lx - boxW;
      bxL = clamp(bxL, 70, W - 70 - boxW);
      g.fillStyle = 'rgba(8,12,18,0.92)';
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(bxL, ly - 18, boxW, 34, 8);
      g.fill();
      g.stroke();
      g.fillStyle = color;
      g.textAlign = 'left';
      g.fillText(text, bxL + 12, ly + 7);
      if (anchor) {
        const ax = X(anchor[0]);
        const ay = Y(anchor[1]);
        const sx = align === 'left' ? bxL + boxW : bxL;
        g.beginPath();
        g.moveTo(sx, ly);
        g.lineTo(ax, ay);
        g.stroke();
        g.beginPath();
        g.arc(ax, ay, 5, 0, Math.PI * 2);
        g.fill();
      }
    };

    const titles = {
      FSW: 'FSW ENİNE KESİT — SÜRTÜNME KARIŞTIRMA (KATI HAL, T < T_erg)',
      EXW: 'EXW BOYUNA KESİT — PATLAMALI KAYNAK (PATLAMA YÖNÜ →)',
      FRW: 'FRW EKSENEL BOYUNA KESİT — DÖNER SÜRTÜNME & ÇAPAK (FLASH)',
      DFW: 'DFW ENİNE KESİT — VAKUM DİFÜZYON KAYNAĞI (ATOMİK YAYINMA)'
    };
    g.font = font(26, 800);
    g.textAlign = 'left';
    g.fillStyle = '#f8fafc';
    g.fillText(titles[this.ssType] || 'KATI HAL KESİTİ', 90, 38);
    g.font = font(19, 500);
    g.fillStyle = '#94a3b8';
    const subtitle =
      this.ssType === 'FSW'
        ? `${sm.rpm} RPM • ${sm.feedMmS} mm/s • %${sm.plungePct} Dalma • T_pik ≈ %${sm.peakTempPctTm} T_erg • TMAZ+HAZ ${ev.hazWidthMm} mm (Sıvı Havuz Yok)`
        : this.ssType === 'EXW'
        ? `Enerji %${sm.energyPct} • Stand-off ${sm.standOffMm} mm • ${sm.interfaceType} (Dalga Genliği ${sm.waveAmpMm} mm)`
        : this.ssType === 'FRW'
        ? `Sürtünme ${sm.frictionTimeS} sn • Yığma ${sm.upsetMPa} MPa • Çapak ${sm.flashMm} mm • Dar ITAB ${ev.hazWidthMm} mm`
        : `Vakum Fırını • %${sm.tempPctTm} T_erg (~${sm.tempC}°C) • ${sm.pressureMPa} MPa • ${sm.holdMin} dk • Bağ %${sm.bondPct}`;
    g.fillText(subtitle, 90, 68);

    // Yönteme özel CAD kontur & makro-dağlama çizgileri + bölge etiketleri
    const zoneLabels = [];
    if (this.ssType === 'FSW') {
      const { T = 0.48, nzTop = 0.4, nzBot = 0.22, tmazW = 0.16, hazW = 0.26, pinD = 0.46 } = gc;
      // Soğan halkası (onion rings) yayları NZ/SZ içinde
      g.save();
      g.strokeStyle = 'rgba(254, 243, 199, 0.55)';
      g.lineWidth = 2;
      for (let r = 1; r <= 4; r++) {
        const frac = r / 4.5;
        g.beginPath();
        g.ellipse(X(0), Y(-pinD * 0.46), Math.abs(X(nzBot * frac * 1.15) - X(0)), Math.abs(Y(0) - Y(-pinD * 0.40 * frac)), 0, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();

      zoneLabels.push(
        { t: 'NZ/SZ (Karışma Bölgesi — Soğan Halkası)', a: [0.04, -pinD * 0.45], c: '#fbbf24' },
        { t: 'TMAZ (Termomekanik Bölge)', a: [nzBot + tmazW * 0.55, -T * 0.52], c: '#c084fc' },
        { t: 'HAZ / ITAB (Overaging / Isıl Bölge)', a: [nzBot + tmazW + hazW * 0.55, -T * 0.52], c: '#22d3ee' },
        { t: 'ANA METAL (BM)', a: [PLATE_W * 0.76, -T * 0.52], c: '#cbd5e1' }
      );
    } else if (this.ssType === 'EXW') {
      const { tB = 0.42, tF = 0.28, wavePts = [], st = 'wavy' } = gc;
      // Dalgalı ara yüzey konturu (parlak vurgulu çizgi)
      if (wavePts.length > 2) {
        g.save();
        g.beginPath();
        wavePts.forEach(([wx, wy], idx) => (idx ? g.lineTo(X(wx), Y(wy)) : g.moveTo(X(wx), Y(wy))));
        g.strokeStyle = st === 'imc' ? '#f87171' : st === 'flat' ? '#fbbf24' : '#38bdf8';
        g.lineWidth = 3.2;
        g.stroke();
        g.restore();
      }
      zoneLabels.push(
        { t: `ÜST LEVHA (${ev.hardnessSummary?.rightLabel || 'Flyer'})`, a: [-2.1, tF * 0.55], c: '#e2e8f0' },
        {
          t: st === 'wavy' ? 'DALGALI ARA YÜZEY (Wavy Interface)' : st === 'imc' ? 'AŞIRI ENERJİ — IMC CEPLERİ' : 'DÜZ / ZAYIF ARA YÜZEY',
          a: [-0.8, 0],
          c: st === 'imc' ? '#f87171' : st === 'flat' ? '#fbbf24' : '#22d3ee'
        },
        { t: `ALT LEVHA (${ev.hardnessSummary?.leftLabel || 'Base'})`, a: [-2.1, -tB * 0.52], c: '#94a3b8' }
      );
    } else if (this.ssType === 'FRW') {
      const { R = 0.52, yC = 0.16, flashH = 0.22, hazW = 0.2, tmazW = 0.12 } = gc;
      // Eksen çizgisi (kesik-noktalı)
      g.save();
      g.setLineDash([16, 8, 4, 8]);
      g.strokeStyle = 'rgba(226, 232, 240, 0.45)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(X(-3.1), Y(yC));
      g.lineTo(X(3.1), Y(yC));
      g.stroke();
      g.restore();

      zoneLabels.push(
        { t: `SİMETRİK ÇAPAK (FLASH — ${sm.flashMm} mm)`, a: [-0.15, yC + R + flashH * 0.72], c: '#fb923c' },
        { t: `DAR ITAB (HAZ — ${ev.hazWidthMm} mm)`, a: [-(tmazW + hazW * 0.55), yC + R * 0.28], c: '#22d3ee' },
        { t: 'SÜRTÜNME BAĞLANTI HATTI (TMAZ)', a: [0, yC - R * 0.18], c: '#fbbf24' },
        { t: 'SOL / SAĞ SİLİNDİRİK MİL (BM)', a: [-2.1, yC - R * 0.35], c: '#cbd5e1' }
      );
    } else if (this.ssType === 'DFW') {
      const { bd2 = 1.3, bh = 0.56 } = gc;
      g.save();
      g.setLineDash([12, 8]);
      g.strokeStyle = sm.hasMicrovoids ? '#38bdf8' : sm.hasGrainGrowth ? '#ef4444' : '#c084fc';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(X(bd2), Y(0));
      g.lineTo(X(-bd2), Y(0));
      g.stroke();
      g.restore();

      zoneLabels.push(
        { t: `ÜST BLOK (${ev.hardnessSummary?.rightLabel || 'Blok B'})`, a: [bd2 * 0.55, bh * 0.5], c: '#fdba74' },
        { t: `ATOMİK DİFÜZYON HATTI (%${sm.bondPct} Bağ)`, a: [bd2 * 0.25, 0], c: '#c084fc' },
        { t: `ALT BLOK (${ev.hardnessSummary?.leftLabel || 'Blok A'})`, a: [bd2 * 0.55, -bh * 0.5], c: '#cbd5e1' }
      );
    }

    zoneLabels.forEach((z, i) => drawLabel(z.t, z.a, z.c, 90, 114 + i * 42, 'left'));

    // Hata etiketleri (sağ üst)
    const defects = ev.defects || [];
    if (!defects.length) {
      drawLabel('✓ Hatasız katı hal birleştirme (T < T_erg)', null, '#4ade80', W - 90, 114, 'right');
    } else {
      defects.slice(0, 5).forEach((d, i) => {
        const crit = d.severity === 'critical';
        const anchor = this._ssDefectAnchors?.[d.code] || null;
        drawLabel(
          clipText((crit ? '⚠ ' : '• ') + d.title, 58),
          anchor,
          DEFECT_COLORS[d.code] || '#fbbf24',
          W - 90,
          114 + i * 42,
          'right'
        );
      });
    }

    this.secTex.needsUpdate = true;
  }

  resize() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this._ro?.disconnect();
    this.controls.dispose();
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

// Kullanıcı isteğindeki adlandırma ile uyumluluk
export { WeldScene3D as WeldingScene3D };
export default WeldScene3D;
