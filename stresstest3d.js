/**
 * stresstest3d.js — FAZ 3: 3B Sahne Üstünde Dramatik Yıkım / Stres Testi & "Game Juice"
 *
 * Kaynatılmış (veya müfettiş/dedektif modunda incelenen) 3B parçayı doğrudan 3B sahne
 * üzerinde fiziksel yüke sokar:
 * - Alın/bindirme plakalarda endüstriyel 3B Hidrolik U-Bükme Koçu (ram) ve alt silindirik mesnetler
 * - Özel geometrilerde: TW rayda tren tekerleği aks darbe yükü, FRW/HPW milde eksenel eğme yükü,
 *   ESW/CW/EXW/DFW/USW düzeneklerinde arayüz ayırma/soyma yükü
 * - mechtest.js (computeMechanicalProperties) ile %100 uyumlu:
 *   • Sağlam kaynak: tam bükülme/yük taşıma → başarı fanfarı + "ISO 5173 / SAHA YÜK TESTİ GEÇTİ" rozeti
 *   • Kusurlu/gevrek kaynak: kritik yük açısında kısa hit-stop, keskin "ÇAAAT!" kırılma sesi,
 *     kamera sarsıntısı, kırık yüzeyinden parçacık sıçraması ve 3B parçanın tam kusur bölgesinden
 *     (FZ veya CGHAZ) gözle görülür şekilde çatlayıp ayrılması!
 * - Kapatıldığında veya sıfırlandığında sahne eksiksiz normal haline döner.
 */
import * as THREE from 'three';
import { computeMechanicalProperties } from './mechtest.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SHARD_N = 90;

/**
 * Verilen evaluateWeld() çıktısı için 3B Yük Testi sonucunu ve kırılma kinematiğini hesaplar.
 */
export function evaluateStressTest(ev) {
  if (!ev || !ev.params) return null;
  const mech = computeMechanicalProperties(ev);
  if (!mech) return null;

  const method = ev.params.method || 'SMAW';
  const defects = ev.defects || [];
  const hasCrit = defects.some((d) => d.severity === 'critical') || ev.status === 'fail';
  const lowToughnessSteel =
    ['LOW_CARBON_STEEL', 'HIGH_CE_STEEL', 'DISSIMILAR_CS_304'].includes(ev.params.material) &&
    (mech.charpy.haz < 21 || mech.charpy.fz < 19);

  const willFracture = Boolean(!mech.isDuctile || hasCrit || lowToughnessSteel);

  let fractureZone = mech.fractureZoneCode === 'HAZ' ? 'HAZ' : 'FZ';
  if (willFracture && mech.fractureZoneCode === 'BM') {
    // Düşük Charpy (örn. ESW/TW PWHT'siz kaba CGHAZ) durumunda kırılma CGHAZ'dan gerçekleşir
    fractureZone = lowToughnessSteel && mech.charpy.haz <= mech.charpy.fz ? 'HAZ' : 'FZ';
  }

  const hasWeakInterface = defects.some((d) =>
    ['burn_through', 'kissing_bond', 'lack_of_fusion', 'frw_cold_bond', 'exw_weak_bond'].includes(d.code)
  );
  const criticalProgress = willFracture
    ? (hasWeakInterface ? 0.40 : hasCrit ? 0.52 : 0.62)
    : 1.0;

  let rigMode = 'plate_ubend';
  if (method === 'TW') rigMode = 'rail_wheel';
  else if (method === 'FRW' || method === 'HPW') rigMode = 'shaft_bend';
  else if (method === 'ESW') rigMode = 'vertical_esw';
  else if (['EXW', 'DFW', 'CW', 'USW'].includes(method)) rigMode = 'block_shear';

  const maxForceKn = Math.round(clamp((mech.utsMPa * Math.max(2, Number(ev.params.thickness) || 6)) / 28, 35, 680));
  const peakBendDeg = rigMode === 'plate_ubend' ? (willFracture ? Math.round(criticalProgress * 68) : 76) : (willFracture ? Math.round(criticalProgress * 28) : 32);

  let title = 'ISO 5173 / SAHA YÜK TESTİ GEÇTİ';
  let detail = mech.explanation;
  if (willFracture) {
    title = fractureZone === 'HAZ'
      ? 'GEVREK KIRILMA — İRİ TANELİ ITAB (CGHAZ) KOPTU!'
      : 'GEVREK KIRILMA — KAYNAK DİKİŞİ / ARAYÜZ AYRILDI!';
    if (lowToughnessSteel && mech.isDuctile) {
      detail = `Düşük darbe tokluğu (ITAB Charpy: ${mech.charpy.haz} J < 27 J) nedeniyle kaba taneli yapı eğme/darbe yükü altında şekil değiştiremeden CGHAZ bölgesinden gevrek kırıldı!`;
    }
  }

  return {
    mech,
    method,
    rigMode,
    willFracture,
    fractureZone,
    criticalProgress,
    maxForceKn,
    peakBendDeg,
    title,
    detail
  };
}

export class StressTest3DController {
  constructor({ viewportEl, scene, audio, onStateChange }) {
    this.viewportEl = viewportEl;
    this.scene = scene;
    this.audio = audio;
    this.onStateChange = onStateChange;

    this.active = false; // rig sahnede aktif mi (animasyon sürüyor veya sonuç gösteriliyor)
    this.running = false; // yükleme animasyonu devam ediyor mu
    this.fractured = false;
    this.completed = false;
    this.lastPlan = null;

    this._snapshot = null;
    this._removeHook = null;
    this._anim = null;

    this._build3dRig();
    this._buildHud();
  }

  _build3dRig() {
    if (!this.scene?.scene) return;
    const root = new THREE.Group();
    root.name = 'StressTest3DRig';
    root.visible = false;

    const steelDark = new THREE.MeshStandardMaterial({ color: 0x1e2530, metalness: 0.85, roughness: 0.42 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, metalness: 0.96, roughness: 0.16 });
    const hazardMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, metalness: 0.35, roughness: 0.42, emissive: 0xd97706, emissiveIntensity: 0.18
    });
    const rollerMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.88, roughness: 0.32 });

    // 1) Üst Hidrolik Koç Grubu (Piston + Sarı Travers + U-Bükme Mandreli + Tren Tekerleği eki)
    const ramGrp = new THREE.Group();
    const cylBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.35, 28), steelDark);
    cylBarrel.position.y = 2.05;
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.25, 24), chromeMat);
    pistonRod.position.y = 1.05;
    const crosshead = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.32, 1.15), hazardMat);
    crosshead.position.y = 0.48;

    // Plaka U-Bükme Mandrel Ucu (X boyunca uzanan silindirik baskı burnu)
    const plateMandrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 6.6, 28), chromeMat);
    plateMandrel.rotation.z = Math.PI / 2;
    plateMandrel.position.y = 0.24;

    // TW Demiryolu Tren Tekerleği & Aks Koçu (yalnızca TW modunda görünür)
    const wheelSub = new THREE.Group();
    const wheelTread = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.34, 36), chromeMat);
    wheelTread.rotation.x = Math.PI / 2;
    const wheelFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 36), steelDark);
    wheelFlange.rotation.x = Math.PI / 2;
    wheelFlange.position.z = -0.18;
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.85, 20), hazardMat);
    wheelHub.rotation.x = Math.PI / 2;
    wheelSub.position.y = 0.68;
    wheelSub.add(wheelTread, wheelFlange, wheelHub);
    wheelSub.visible = false;

    ramGrp.add(cylBarrel, pistonRod, crosshead, plateMandrel, wheelSub);
    root.add(ramGrp);

    // 2) Alt Silindirik Destek Mesnetleri (Rollers)
    const rollersGrp = new THREE.Group();
    const rollerL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 6.8, 24), rollerMat);
    rollerL.rotation.z = Math.PI / 2;
    rollerL.position.set(0, -0.66, 1.55);
    const rollerR = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 6.8, 24), rollerMat);
    rollerR.rotation.z = Math.PI / 2;
    rollerR.position.set(0, -0.66, -1.55);
    rollersGrp.add(rollerL, rollerR);
    root.add(rollersGrp);

    // 3) Gevrek Kırılma Klivaj Yüzeyi & Kırık Hattı Flaşı
    const crackGrp = new THREE.Group();
    crackGrp.visible = false;
    const cleavageMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1, metalness: 0.55, roughness: 0.82, emissive: 0xff3b00, emissiveIntensity: 0
    });
    const crackFaceA = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 0.06), cleavageMat);
    const crackFaceB = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 0.06), cleavageMat);
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xff5522, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const crackFlash = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.72, 0.24), flashMat);
    crackGrp.add(crackFaceA, crackFaceB, crackFlash);
    root.add(crackGrp);

    // 4) Kırılma Anı Sıçrayan Metal Parçacıkları (Shards)
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, metalness: 0.9, roughness: 0.28, emissive: 0xff8822, emissiveIntensity: 1.4
    });
    const shardsMesh = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.055, 0), shardMat, SHARD_N);
    shardsMesh.frustumCulled = false;
    shardsMesh.visible = false;
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < SHARD_N; i++) shardsMesh.setMatrixAt(i, zero);
    shardsMesh.instanceMatrix.needsUpdate = true;
    root.add(shardsMesh);

    this.scene.scene.add(root);
    this.rigRoot = root;
    this.ramGrp = ramGrp;
    this.plateMandrel = plateMandrel;
    this.wheelSub = wheelSub;
    this.rollersGrp = rollersGrp;
    this.rollerL = rollerL;
    this.rollerR = rollerR;
    this.crackGrp = crackGrp;
    this.crackFaceA = crackFaceA;
    this.crackFaceB = crackFaceB;
    this.cleavageMat = cleavageMat;
    this.crackFlash = crackFlash;
    this.flashMat = flashMat;
    this.shardsMesh = shardsMesh;
    this._shards = {
      pos: new Float32Array(SHARD_N * 3),
      vel: new Float32Array(SHARD_N * 3),
      rot: new Float32Array(SHARD_N * 3),
      life: new Float32Array(SHARD_N),
      dummy: new THREE.Object3D()
    };
  }

  _buildHud() {
    if (!this.viewportEl) return;
    const hud = document.createElement('div');
    hud.id = 'stress-test-hud';
    hud.className = 'stress-test-hud hidden';
    hud.innerHTML = `
      <div class="sth-live-bar">
        <span id="sth-phase-tag" class="sth-phase-tag">💥 3B HİDROLİK YÜK TESTİ</span>
        <span id="sth-telemetry" class="sth-telemetry">Yük: 0 kN • Açı: 0°</span>
        <button id="btn-sth-reset" type="button" class="sth-reset-btn" title="Testi kapat ve sahneyi normale döndür">↺ Normale Döndür</button>
      </div>
      <div id="sth-verdict-card" class="sth-verdict-card hidden"></div>
    `;
    this.viewportEl.appendChild(hud);
    this.hudEl = hud;
    this.phaseTagEl = hud.querySelector('#sth-phase-tag');
    this.telemetryEl = hud.querySelector('#sth-telemetry');
    this.verdictCardEl = hud.querySelector('#sth-verdict-card');
    this.btnReset = hud.querySelector('#btn-sth-reset');
    this.btnReset?.addEventListener('click', () => this.reset());
  }

  _captureObjectTransform(obj, list) {
    if (!obj) return;
    list.push({
      obj,
      pos: obj.position.clone(),
      rot: obj.rotation.clone(),
      scl: obj.scale.clone(),
      vis: obj.visible
    });
  }

  _captureSnapshot() {
    const s = this.scene;
    if (!s) return null;
    const items = [];
    if (s.plateGroup) {
      this._captureObjectTransform(s.plateGroup, items);
      s.plateGroup.children.forEach((ch) => this._captureObjectTransform(ch, items));
    }
    this._captureObjectTransform(s.weldBody, items);
    this._captureObjectTransform(s.bead, items);
    this._captureObjectTransform(s.slagGroup, items);
    this._captureObjectTransform(s.heatPlane, items);
    this._captureObjectTransform(s._manualOverlayGrp, items);
    if (s.supports) s.supports.forEach((b) => this._captureObjectTransform(b, items));
    if (s.torch?.group) this._captureObjectTransform(s.torch.group, items);

    if (s.ssGroups) {
      Object.values(s.ssGroups).forEach((grp) => {
        this._captureObjectTransform(grp, items);
        const u = grp.userData || {};
        for (const key of [
          'plateL', 'plateR', 'trackStrip', 'marks', 'tool',
          'basePlate', 'flyPlate',
          'leftRotor', 'rightSlide', 'flashCollar', 'hotRing',
          'botBlock', 'topBlock', 'upperPress', 'seamBand',
          'leftAssembly', 'rightAssembly', 'coldFlash',
          'leftAss', 'rightAss', 'upsetCollar', 'coilGrp',
          'railL', 'railR', 'castCollar', 'twSlagCap', 'moldFront', 'moldBack', 'crucible',
          'botStrip', 'topStrip', 'hornAssembly', 'knurlImprint',
          'weldColumn', 'slagPool', 'carriageGrp'
        ]) {
          if (u[key] && u[key].isObject3D) {
            this._captureObjectTransform(u[key], items);
          }
        }
      });
    }

    return {
      wasSectionOn: s.isSectionMode(),
      items
    };
  }

  /**
   * 3B Yük Testini başlatır ve tamamlandığında sonuç nesnesiyle çözümlenen Promise döner.
   */
  runTest(ev) {
    if (!this.scene || !ev) return Promise.resolve(null);
    if (this.active) this.reset();

    const plan = evaluateStressTest(ev);
    if (!plan) return Promise.resolve(null);
    this.lastPlan = plan;

    this._snapshot = this._captureSnapshot();
    if (this.scene.isSectionMode()) {
      this.scene.setSectionMode(false);
    }

    // Torç ve engelleyici aparatları yük testi sırasında kenara gizle
    if (!this.scene.isSolidState && this.scene.torch?.group) {
      this.scene.torch.group.visible = false;
    }
    if (this.scene.isSolidState) {
      const u = this.scene.ssGroups?.[plan.method]?.userData || {};
      if (u.tool) u.tool.visible = false;
      if (u.crucible) u.crucible.visible = false;
      if (u.moldFront) u.moldFront.visible = false;
      if (u.moldBack) u.moldBack.visible = false;
      if (u.coilGrp) u.coilGrp.visible = false;
      if (u.hornAssembly) u.hornAssembly.visible = false;
      if (u.carriageGrp) u.carriageGrp.visible = false;
      if (u.upperPress) u.upperPress.visible = false;
    }
    if (!this.scene.isSolidState && this.scene.supports) {
      this.scene.supports.forEach((b) => { b.visible = false; });
    }

    this._configureRigForMode(plan);
    this.scene.setCameraPreset('overview');

    this.active = true;
    this.running = true;
    this.fractured = false;
    this.completed = false;
    this.rigRoot.visible = true;
    this.crackGrp.visible = false;
    this.shardsMesh.visible = false;
    this.verdictCardEl?.classList.add('hidden');
    this.hudEl?.classList.remove('hidden');
    if (this.phaseTagEl) {
      this.phaseTagEl.textContent = plan.rigMode === 'rail_wheel'
        ? '🚆 RAY AKS DARBE YÜK TESTİ SÜRÜYOR…'
        : plan.rigMode === 'shaft_bend'
        ? '⚙ EKSENEL MİL EĞME TESTİ SÜRÜYOR…'
        : '💥 3B HİDROLİK U-BÜKME TESTİ SÜRÜYOR…';
    }

    this.audio?.startHydraulicLoad?.();
    this.onStateChange?.({ active: true, running: true });

    return new Promise((resolve) => {
      this._anim = {
        plan,
        u: 0,
        hitStop: 0,
        snapped: false,
        snapOpen: 0,
        postTimer: 0,
        resolve
      };
      this._removeHook = this.scene.addFrameHook((dt) => this._step(dt));
    });
  }

  _configureRigForMode(plan) {
    const T = this.scene.plateT || 0.42;
    this.ramGrp.rotation.set(0, 0, 0);
    this.ramGrp.position.set(0, 1.35, 0);
    this.plateMandrel.visible = plan.rigMode !== 'rail_wheel';
    this.wheelSub.visible = plan.rigMode === 'rail_wheel';

    if (plan.rigMode === 'plate_ubend') {
      this.plateMandrel.rotation.set(0, 0, Math.PI / 2);
      this.plateMandrel.scale.set(1, 1, 1);
      this.rollersGrp.visible = true;
      this.rollerL.rotation.set(0, 0, Math.PI / 2);
      this.rollerR.rotation.set(0, 0, Math.PI / 2);
      this.rollerL.position.set(0, -T - 0.22, 1.55);
      this.rollerR.position.set(0, -T - 0.22, -1.55);
    } else if (plan.rigMode === 'shaft_bend') {
      this.plateMandrel.rotation.set(Math.PI / 2, 0, 0);
      this.plateMandrel.scale.set(0.85, 0.36, 0.85);
      this.rollersGrp.visible = true;
      this.rollerL.rotation.set(Math.PI / 2, 0, 0);
      this.rollerR.rotation.set(Math.PI / 2, 0, 0);
      this.rollerL.scale.set(1, 0.42, 1);
      this.rollerR.scale.set(1, 0.42, 1);
      this.rollerL.position.set(-1.95, -0.52, 0);
      this.rollerR.position.set(1.95, -0.52, 0);
    } else if (plan.rigMode === 'rail_wheel') {
      this.rollersGrp.visible = false;
    } else {
      this.plateMandrel.rotation.set(Math.PI / 2, 0, 0);
      this.plateMandrel.scale.set(0.85, 0.45, 0.85);
      this.rollersGrp.visible = false;
    }
  }

  _step(dt) {
    const a = this._anim;
    if (!this.active || !a) return;
    const { plan } = a;

    // Kırılma tam gerçekleşmeden önceki kısa "Hit-Stop" (gerilim donması)
    if (a.hitStop > 0) {
      a.hitStop -= dt;
      this.flashMat.opacity = 0.85;
      if (a.hitStop <= 0 && !a.snapped) {
        this._triggerFractureSnap(plan);
        a.snapped = true;
      }
      return;
    }

    if (!a.snapped && a.u < 1.0) {
      const speed = 0.52; // ~1.9 sn tam yükleme
      a.u = Math.min(1.0, a.u + dt * speed);
      this.audio?.updateHydraulicLoad?.(a.u);

      if (plan.willFracture && a.u >= plan.criticalProgress) {
        a.u = plan.criticalProgress;
        a.hitStop = 0.12; // 120 ms dramatik hit-stop!
        this.crackGrp.visible = true;
        this.flashMat.opacity = 0.92;
        this._applyDeformation(plan, a.u, 0);
        return;
      }

      this._applyDeformation(plan, a.u, 0);
      this._updateLiveTelemetry(plan, a.u, false);

      if (!plan.willFracture && a.u >= 1.0) {
        this._finishPass(plan);
      }
    } else if (a.snapped) {
      a.snapOpen = Math.min(1.0, a.snapOpen + dt * 4.2);
      a.postTimer += dt;
      this.flashMat.opacity = Math.max(0, this.flashMat.opacity - dt * 2.8);
      this.cleavageMat.emissiveIntensity = Math.max(0, 1.8 - a.postTimer * 2.2);
      this._applyDeformation(plan, a.u, easeInOut(a.snapOpen));
      this._updateShards(dt);

      if (!this.completed && a.snapOpen >= 0.98) {
        this._finishFracture(plan);
      }
    }
  }

  _triggerFractureSnap(plan) {
    this.fractured = true;
    this.audio?.playBrittleFracture?.();
    this.scene?.triggerShake?.(1.15, 0.44);
    this.cleavageMat.emissiveIntensity = 1.8;
    this._spawnShards(plan);
  }

  _spawnShards(plan) {
    const sh = this._shards;
    this.shardsMesh.visible = true;
    const zOrigin = plan.fractureZone === 'HAZ' ? 0.24 : 0;
    for (let i = 0; i < SHARD_N; i++) {
      const k = i * 3;
      const alongX = plan.rigMode === 'plate_ubend' ? (Math.random() - 0.5) * 6.5 : (Math.random() - 0.5) * 0.6;
      const alongZ = plan.rigMode === 'plate_ubend' ? zOrigin + (Math.random() - 0.5) * 0.25 : (Math.random() - 0.5) * 1.4;
      sh.pos[k] = alongX;
      sh.pos[k + 1] = -0.15 + Math.random() * 0.35;
      sh.pos[k + 2] = alongZ;

      sh.vel[k] = (Math.random() - 0.5) * 3.6;
      sh.vel[k + 1] = 1.4 + Math.random() * 3.4;
      sh.vel[k + 2] = (Math.random() - 0.5) * 4.2;
      sh.rot[k] = Math.random() * 6;
      sh.rot[k + 1] = Math.random() * 6;
      sh.rot[k + 2] = Math.random() * 6;
      sh.life[i] = 0.65 + Math.random() * 0.75;
    }
  }

  _updateShards(dt) {
    if (!this.shardsMesh.visible) return;
    const sh = this._shards;
    const d = sh.dummy;
    let alive = false;
    for (let i = 0; i < SHARD_N; i++) {
      if (sh.life[i] <= 0) {
        d.scale.set(0, 0, 0);
        d.updateMatrix();
        this.shardsMesh.setMatrixAt(i, d.matrix);
        continue;
      }
      alive = true;
      sh.life[i] -= dt;
      const k = i * 3;
      sh.vel[k + 1] -= 9.2 * dt;
      sh.pos[k] += sh.vel[k] * dt;
      sh.pos[k + 1] += sh.vel[k + 1] * dt;
      sh.pos[k + 2] += sh.vel[k + 2] * dt;
      if (sh.pos[k + 1] < -1.38) {
        sh.pos[k + 1] = -1.38;
        sh.vel[k + 1] *= -0.32;
      }
      const sc = clamp(sh.life[i] * 1.1, 0, 1);
      d.position.set(sh.pos[k], sh.pos[k + 1], sh.pos[k + 2]);
      d.rotation.set(sh.rot[k] + sh.life[i] * 8, sh.rot[k + 1] + sh.life[i] * 6, sh.rot[k + 2]);
      d.scale.setScalar(sc);
      d.updateMatrix();
      this.shardsMesh.setMatrixAt(i, d.matrix);
    }
    this.shardsMesh.instanceMatrix.needsUpdate = true;
    if (!alive) this.shardsMesh.visible = false;
  }

  _applyDeformation(plan, u, openFrac) {
    const s = this.scene;
    if (!s) return;
    const eLoad = easeInOut(u);

    // 1) ALIN / BİNDİRME PLAKALAR & FSW: 3 Nokta Hidrolik U-Bükme
    if (plan.rigMode === 'plate_ubend') {
      const bendDown = eLoad * 0.56;
      const theta = eLoad * 0.58; // kanat başına ~33° -> toplam ~66-76° U-bükme!
      this.ramGrp.position.set(0, lerp(1.15, -bendDown + 0.02, clamp(u * 1.25, 0, 1)), 0);

      const isFsw = s.isSolidState && plan.method === 'FSW';
      const hazSplit = plan.fractureZone === 'HAZ';
      const sepZ = openFrac * 0.42;
      const dropY = openFrac * 0.24;
      const dropTilt = openFrac * 0.22;

      if (isFsw) {
        const fu = s.ssGroups.FSW?.userData;
        if (fu) {
          const T = fu.T || 0.48;
          const halfW = 1.2;
          // Sol (+Z) ve Sağ (-Z) plakalar
          fu.plateL.rotation.x = -(theta + dropTilt);
          fu.plateR.rotation.x = theta + dropTilt;
          fu.plateL.position.set(0, -T / 2 - bendDown + Math.sin(theta) * halfW - dropY, halfW * Math.cos(theta) + sepZ);
          fu.plateR.position.set(0, -T / 2 - bendDown + Math.sin(theta) * halfW - dropY, -(halfW * Math.cos(theta) + sepZ));
          if (fu.trackStrip) fu.trackStrip.position.y = 0.002 - bendDown - dropY;
          if (fu.marks) fu.marks.position.y = -bendDown - dropY;
        }
      } else if (s.plateGroup) {
        for (const wing of s.plateGroup.children) {
          const side = wing.userData?.distSide || (wing.position.z >= 0 ? 1 : -1) || 1;
          if (side >= 0) {
            // Sol kanat (+Z): HAZ kırılmasında veya FZ kırılmasında +Z yönüne ayrılır
            wing.rotation.x = -(theta + dropTilt);
            wing.position.set(0, -bendDown - dropY, sepZ);
          } else {
            // Sağ kanat (-Z)
            wing.rotation.x = theta + dropTilt;
            wing.position.set(0, -bendDown - dropY, -sepZ);
          }
        }
        // Dikiş gövdesi: FZ kırılmasında ortada yarılır; HAZ kırılmasında sağ plakaya yapışık kalır!
        const seamZ = hazSplit ? -sepZ : 0;
        const seamRotX = hazSplit ? (theta + dropTilt) : 0;
        const seamY = -bendDown - (hazSplit ? dropY : dropY * 1.3);
        if (s.weldBody) {
          s.weldBody.position.set(0, seamY, seamZ);
          s.weldBody.rotation.x = seamRotX;
        }
        if (s.bead) {
          s.bead.position.set(0, seamY, seamZ);
          s.bead.rotation.x = seamRotX;
          if (!hazSplit && openFrac > 0.05) s.bead.scale.z = 1 + openFrac * 0.35;
        }
        if (s.slagGroup) {
          s.slagGroup.position.set(0, seamY, seamZ);
          s.slagGroup.rotation.x = seamRotX;
        }
        if (s.heatPlane) s.heatPlane.visible = false;
      }

      if (this.crackGrp.visible) {
        const cz = hazSplit ? (s.fz?.cw2 || 0.22) : 0;
        this.crackGrp.rotation.set(0, 0, 0);
        this.crackGrp.position.set(0, -bendDown - 0.14 - dropY * 0.6, 0);
        this.crackFaceA.position.set(0, 0, cz + sepZ * 0.85 + 0.03);
        this.crackFaceB.position.set(0, 0, cz - sepZ * 0.85 - 0.03);
        this.crackFlash.position.set(0, 0.06, cz);
      }
      return;
    }

    // 2) TW RAY: Tren Tekerleği Aks Darbe Yükü
    if (plan.rigMode === 'rail_wheel') {
      const tu = s.ssGroups.TW?.userData;
      const pressY = eLoad * 0.18;
      this.ramGrp.position.set(0, lerp(1.35, 0.36 - pressY, clamp(u * 1.2, 0, 1)), 0);
      if (tu) {
        const sepX = openFrac * 0.44;
        const tilt = eLoad * 0.09 + openFrac * 0.22;
        tu.railL.rotation.z = tilt;
        tu.railR.rotation.z = -tilt;
        tu.railL.position.set(-sepX, -pressY - openFrac * 0.18, 0);
        tu.railR.position.set(sepX, -pressY - openFrac * 0.18, 0);
        if (tu.castCollar) {
          tu.castCollar.position.set(plan.fractureZone === 'HAZ' ? sepX : 0, tu.yBase + 0.47 - pressY - openFrac * 0.2, 0);
        }
        if (tu.twSlagCap) tu.twSlagCap.visible = false;
      }
      if (this.crackGrp.visible) {
        this.crackGrp.rotation.set(0, Math.PI / 2, 0);
        this.crackGrp.scale.set(0.14, 1.8, 1);
        this.crackGrp.position.set(0, -0.05, 0);
      }
      return;
    }

    // 3) FRW & HPW SİLİNDİRİK MİL: Eksenel Eğme Yükü
    if (plan.rigMode === 'shaft_bend') {
      const su = s.ssGroups[plan.method]?.userData;
      const pressY = eLoad * 0.34;
      this.ramGrp.position.set(0, lerp(1.35, 0.42 - pressY, clamp(u * 1.2, 0, 1)), 0);
      if (su) {
        const leftGrp = su.leftRotor || su.leftAss;
        const rightGrp = su.rightSlide || su.rightAss;
        const collar = su.flashCollar || su.upsetCollar;
        const yC = su.yC ?? 0.15;
        const tilt = eLoad * 0.18 + openFrac * 0.28;
        const sepX = openFrac * 0.46;
        if (leftGrp) {
          leftGrp.rotation.z = tilt;
          leftGrp.position.set(-sepX, yC - pressY - openFrac * 0.20, 0);
        }
        if (rightGrp) {
          rightGrp.rotation.z = -tilt;
          rightGrp.position.set(sepX, yC - pressY - openFrac * 0.20, 0);
        }
        if (collar) {
          collar.position.set(0, yC - pressY - openFrac * 0.26, 0);
          if (openFrac > 0.05) collar.rotation.z = tilt * 0.6;
        }
      }
      if (this.crackGrp.visible) {
        this.crackGrp.rotation.set(0, Math.PI / 2, 0);
        this.crackGrp.scale.set(0.15, 1.6, 1);
        this.crackGrp.position.set(0, 0.0, 0);
      }
      return;
    }

    // 4) ESW DİKEY KALIN LEVHA
    if (plan.rigMode === 'vertical_esw') {
      const eu = s.ssGroups.ESW?.userData;
      const pressY = eLoad * 0.24;
      this.ramGrp.position.set(0, lerp(2.55, 1.65 - pressY, clamp(u * 1.2, 0, 1)), 0);
      if (eu) {
        const sepX = openFrac * 0.45;
        const tilt = eLoad * 0.06 + openFrac * 0.20;
        const baseX = eu.gapHalf + eu.plateW / 2;
        eu.plateL.rotation.z = tilt;
        eu.plateR.rotation.z = -tilt;
        eu.plateL.position.x = -baseX - sepX;
        eu.plateR.position.x = baseX + sepX;
        if (eu.weldColumn && plan.fractureZone === 'HAZ') {
          eu.weldColumn.position.x = sepX * 0.85;
          eu.weldColumn.rotation.z = -tilt;
        }
      }
      return;
    }

    // 5) CW / EXW / DFW / USW BLOK & ARAYÜZ TESTİ
    const bu = s.ssGroups[plan.method]?.userData;
    const pressY = eLoad * 0.26;
    this.ramGrp.position.set(0, lerp(1.35, 0.35 - pressY, clamp(u * 1.2, 0, 1)), 0);
    if (bu) {
      const sep = openFrac * 0.42;
      const tilt = eLoad * 0.12 + openFrac * 0.24;
      if (plan.method === 'CW') {
        bu.leftAssembly.rotation.z = tilt;
        bu.rightAssembly.rotation.z = -tilt;
        bu.leftAssembly.position.set(-sep, -pressY, 0);
        bu.rightAssembly.position.set(sep, -pressY, 0);
        if (bu.coldFlash) bu.coldFlash.position.y = -pressY - openFrac * 0.2;
      } else if (plan.method === 'EXW') {
        bu.flyPlate.position.y = openFrac * 0.48;
        bu.flyPlate.rotation.z = openFrac * 0.16;
        bu.basePlate.position.y = -bu.tBase / 2 - pressY * 0.5;
      } else if (plan.method === 'DFW') {
        bu.topBlock.position.y = bu.bh / 2 + openFrac * 0.46;
        bu.topBlock.rotation.z = openFrac * 0.18;
        bu.botBlock.position.y = -bu.bh / 2 - openFrac * 0.12;
      } else if (plan.method === 'USW') {
        bu.topStrip.position.y = -0.075 + openFrac * 0.42;
        bu.topStrip.rotation.z = openFrac * 0.22;
      }
    }
  }

  _updateLiveTelemetry(plan, u, done) {
    if (!this.telemetryEl) return;
    const force = Math.round(plan.maxForceKn * Math.sin((u * Math.PI) / 2));
    const deg = Math.round((u / Math.max(0.1, plan.criticalProgress)) * plan.peakBendDeg);
    this.telemetryEl.textContent = `Yük: ${force} kN • Açı: ${deg}°${done ? ' (TAMAMLANDI)' : ''}`;
  }

  _finishPass(plan) {
    this.running = false;
    this.completed = true;
    this.audio?.playSuccessFanfare?.();
    this._updateLiveTelemetry(plan, 1.0, true);
    if (this.phaseTagEl) {
      this.phaseTagEl.textContent = '🛡️ YÜK TESTİ BAŞARIYLA TAMAMLANDI';
    }
    this._renderVerdict(plan, true);
    const res = { passed: true, fractured: false, plan };
    this._anim?.resolve?.(res);
    this.onStateChange?.({ active: true, running: false, passed: true, fractured: false });
  }

  _finishFracture(plan) {
    this.running = false;
    this.completed = true;
    if (this.phaseTagEl) {
      this.phaseTagEl.textContent = '💥 NUMUNE KIRILDI — YÜK TESTİ BAŞARISIZ';
    }
    this._renderVerdict(plan, false);
    const res = { passed: false, fractured: true, fractureZone: plan.fractureZone, plan };
    this._anim?.resolve?.(res);
    this.onStateChange?.({ active: true, running: false, passed: false, fractured: true });
  }

  _renderVerdict(plan, passed) {
    if (!this.verdictCardEl) return;
    const m = plan.mech;
    this.verdictCardEl.className = `sth-verdict-card ${passed ? 'ok' : 'fail'}`;
    this.verdictCardEl.innerHTML = `
      <div class="sth-v-head">
        <span class="sth-v-badge ${passed ? 'ok' : 'fail'}">${passed ? '✓ GEÇTİ' : '✕ KIRILDI'}</span>
        <strong>${esc(plan.title)}</strong>
      </div>
      <div class="sth-v-metrics">
        <span>R_m: <strong>${m.utsMPa} MPa</strong></span>
        <span>Bükme: <strong>${plan.peakBendDeg}°</strong></span>
        <span>Charpy (FZ/ITAB): <strong>${m.charpy.fz} / ${m.charpy.haz} J</strong></span>
        <span>Bölge: <strong>${esc(passed ? 'Çatlaksız Bükülme' : (plan.fractureZone === 'HAZ' ? 'İri Taneli ITAB (CGHAZ)' : 'Kaynak Dikişi / Arayüz (FZ)'))}</strong></span>
      </div>
      <p class="sth-v-desc">${esc(plan.detail)}</p>
    `;
    this.verdictCardEl.classList.remove('hidden');
  }

  /**
   * 3B Yük Testini kapatır ve sahnedeki tüm 3B parça konum/açı/görünürlüklerini
   * kayıpsız olarak orijinal haline geri yükler.
   */
  reset() {
    if (this._removeHook) {
      this._removeHook();
      this._removeHook = null;
    }
    this.audio?.stopHydraulicLoad?.();

    if (this._anim && !this.completed) {
      this._anim.resolve?.({ cancelled: true });
    }
    this._anim = null;

    if (this.rigRoot) {
      this.rigRoot.visible = false;
      this.crackGrp.scale.set(1, 1, 1);
    }
    if (this.crackGrp) this.crackGrp.visible = false;
    if (this.shardsMesh) this.shardsMesh.visible = false;
    this.hudEl?.classList.add('hidden');
    this.verdictCardEl?.classList.add('hidden');

    if (this._snapshot) {
      for (const item of this._snapshot.items) {
        if (!item.obj) continue;
        item.obj.position.copy(item.pos);
        item.obj.rotation.copy(item.rot);
        item.obj.scale.copy(item.scl);
        item.obj.visible = item.vis;
      }
      if (this.scene) {
        this.scene._distApplied = NaN;
        if (this._snapshot.wasSectionOn) {
          this.scene.setSectionMode(true);
        } else {
          this.scene._syncModeVisibility?.();
        }
      }
      this._snapshot = null;
    }

    const wasActive = this.active;
    this.active = false;
    this.running = false;
    this.fractured = false;
    this.completed = false;
    if (wasActive) {
      this.onStateChange?.({ active: false, running: false });
    }
  }

  toggle(ev) {
    if (this.active) {
      this.reset();
      return Promise.resolve({ reset: true });
    }
    return this.runTest(ev);
  }
}

export default StressTest3DController;
