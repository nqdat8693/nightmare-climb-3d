// Nightmare Climb 3D — True 3D Three.js Tap-Only Catherine Mobile Game
import * as THREE from "three";
import { CHAPTERS, STAGES_3D, createStage3D } from "./levels3d.js";
import { sound } from "./audio.js";

const STORAGE_PRIZES = "nightmare_climb_3d_prizes_v1";

// Procedural crisp canvas textures for 3D cubes
function makeBlockTexture(type) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");

  const styles = {
    normal:   { bg: "#94a3b8", edge: "#475569", accent: "#cbd5e1" },
    heavy:    { bg: "#b45309", edge: "#78350f", accent: "#fbbf24" },
    cracked:  { bg: "#cbd5e1", edge: "#64748b", accent: "#1e293b" },
    ice:      { bg: "#38bdf8", edge: "#0284c7", accent: "#e0f2fe" },
    obsidian: { bg: "#3b0764", edge: "#1e1b4b", accent: "#a855f7" },
    spring:   { bg: "#16a34a", edge: "#14532d", accent: "#86efac" },
    trap:     { bg: "#dc2626", edge: "#7f1d1d", accent: "#fecaca" },
    bomb:     { bg: "#ea580c", edge: "#7c2d12", accent: "#fef08a" },
    goal:     { bg: "#eab308", edge: "#a16207", accent: "#fef9c3" }
  };
  const s = styles[type] || styles.normal;

  ctx.fillStyle = s.bg;
  ctx.fillRect(0, 0, 128, 128);

  // Beveled stone border
  ctx.strokeStyle = s.edge;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);

  ctx.strokeStyle = s.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 100, 100);

  // Type-specific carved motif
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (type === "normal") {
    ctx.strokeStyle = "rgba(15,23,42,0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 64); ctx.lineTo(114, 64);
    ctx.moveTo(64, 14); ctx.lineTo(64, 64);
    ctx.stroke();
  } else if (type === "heavy") {
    ctx.fillStyle = "#fde68a";
    [[26,26],[102,26],[26,102],[102,102]].forEach(([x,y]) => {
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.font = "900 36px sans-serif";
    ctx.fillText("2x", 64, 66);
  } else if (type === "cracked") {
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(24, 24); ctx.lineTo(62, 60); ctx.lineTo(44, 104);
    ctx.moveTo(62, 60); ctx.lineTo(104, 82);
    ctx.stroke();
  } else if (type === "ice") {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(26, 46); ctx.lineTo(54, 24);
    ctx.moveTo(42, 92); ctx.lineTo(98, 36);
    ctx.stroke();
  } else if (type === "obsidian") {
    ctx.fillStyle = "#c084fc";
    ctx.font = "900 44px sans-serif";
    ctx.fillText("🔒", 64, 68);
  } else if (type === "spring") {
    ctx.fillStyle = "#dcfce7";
    ctx.font = "900 48px sans-serif";
    ctx.fillText("▲", 64, 66);
  } else if (type === "trap") {
    ctx.fillStyle = "#fef2f2";
    ctx.font = "900 42px sans-serif";
    ctx.fillText("🗡️", 64, 68);
  } else if (type === "bomb") {
    ctx.fillStyle = "#fef08a";
    ctx.font = "900 44px sans-serif";
    ctx.fillText("💣", 64, 68);
  } else if (type === "goal") {
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 48px sans-serif";
    ctx.fillText("🔔", 64, 68);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class NightmareClimb3D {
  constructor() {
    this.container = document.getElementById("viewport-3d");
    this.ui = {
      stage: document.getElementById("hud-stage"),
      stageName: document.getElementById("hud-stage-name"),
      height: document.getElementById("hud-height"),
      moves: document.getElementById("hud-moves"),
      score: document.getElementById("hud-score"),
      collapseWrap: document.getElementById("collapse-wrap"),
      collapseFill: document.getElementById("collapse-fill"),
      collapseLabel: document.getElementById("collapse-label"),
      tipBar: document.getElementById("tip-bar"),
      floatingMsg: document.getElementById("floating-msg"),
      modalStages: document.getElementById("modal-stages"),
      chapterTabs: document.getElementById("chapter-tabs"),
      stageList: document.getElementById("stage-list"),
      modalResult: document.getElementById("modal-result"),
      resBadge: document.getElementById("res-badge"),
      resTitle: document.getElementById("res-title"),
      resPrize: document.getElementById("res-prize"),
      resDesc: document.getElementById("res-desc"),
      resScore: document.getElementById("res-score"),
      resSteps: document.getElementById("res-steps"),
      resStage: document.getElementById("res-stage"),
      btnNextStage: document.getElementById("btn-next-stage"),
      btnRetryStage: document.getElementById("btn-retry-stage"),
      btnStages: document.getElementById("btn-stages"),
      btnCloseStages: document.getElementById("btn-close-stages"),
      btnUndo: document.getElementById("btn-undo"),
      btnRestart: document.getElementById("btn-restart"),
      btnMute: document.getElementById("btn-mute"),
      btnRotLeft: document.getElementById("btn-rot-left"),
      btnRotRight: document.getElementById("btn-rot-right")
    };

    this.prizes = JSON.parse(localStorage.getItem(STORAGE_PRIZES) || "{}");
    this.materials = {};
    ["normal","heavy","cracked","ice","obsidian","spring","trap","bomb","goal"].forEach(t => {
      this.materials[t] = new THREE.MeshStandardMaterial({
        map: makeBlockTexture(t),
        roughness: t === "ice" ? 0.18 : t === "goal" ? 0.25 : 0.65,
        metalness: t === "goal" || t === "heavy" ? 0.35 : 0.08,
        transparent: t === "ice",
        opacity: t === "ice" ? 0.88 : 1
      });
    });
    this.dangerMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x881337,
      roughness: 0.5
    });

    this._initThree();
    this._bindEvents();

    this.state = {
      stageIdx: 0,
      def: STAGES_3D[0],
      cols: 5,
      height: 5,
      maxDepth: 4,
      grid: [],
      blocks: [],
      player: null,
      pathQueue: [],
      hopProgress: 1,
      hopFrom: null,
      hopTo: null,
      collapsedRows: 0,
      collapseTimer: 0,
      taps: 0,
      score: 0,
      undoStack: [],
      status: "playing",
      fallVel: 0,
      fallDirZ: 1,
      time: 0,
      camYaw: 0.36,
      targetCamYaw: 0.36,
      camTargetY: 1.5,
      msgTimer: 0
    };

    this.meshById = new Map();
    this.coinById = new Map();
    this.fxById = new Map(); // 3D animated attachments (spikes, spring coil, bomb core)
    this.weldLinks = [];     // 3D golden-cyan connector bars welding 2-cell & 3-cell beams!
    this.fxDebris = [];      // 3D animated debris shards & shockwaves
    this.goalDoor = null;    // 3D Gothic Cathedral Door at the summit!
    this.pointer = { down: false, startX: 0, startY: 0, x: 0, y: 0, dragged: false, downBlockId: null };

    this.loadStage(0);
    this._lastTs = performance.now();
    requestAnimationFrame(ts => this._loop(ts));
  }

  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x140621);
    this.scene.fog = new THREE.FogExp2(0x140621, 0.042);

    const w = this.container.clientWidth || 380;
    const h = this.container.clientHeight || 600;
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Dramatic gothic Catherine lighting
    const hemi = new THREE.HemisphereLight(0xfef08a, 0x3b0764, 0.9);
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
    dirLight.position.set(6, 12, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(dirLight);

    const rimLight = new THREE.PointLight(0xf43f5e, 1.4, 24);
    rimLight.position.set(-5, 2, 5);
    this.scene.add(rimLight);

    // Nightmare floating moon in background
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    moon.position.set(5.5, 9, -12);
    this.scene.add(moon);

    this.towerGroup = new THREE.Group();
    this.scene.add(this.towerGroup);

    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);

    this.pathGroup = new THREE.Group();
    this.scene.add(this.pathGroup);

    this.climberMesh = this._buildClimberMesh();
    this.scene.add(this.climberMesh);

    this.raycaster = new THREE.Raycaster();
    this.boxGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    this.shardGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
    this.spikeGeo = new THREE.ConeGeometry(0.11, 0.52, 8);
    this.spikeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.2 });
    this.springPadGeo = new THREE.BoxGeometry(0.76, 0.12, 0.76);
    this.springCoilGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.22, 12);
    this.springPadMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x15803d, roughness: 0.35 });
    this.springCoilMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, metalness: 0.65, roughness: 0.3 });
    this.bombCoreGeo = new THREE.SphereGeometry(0.24, 14, 14);
    this.bombCoreMat = new THREE.MeshStandardMaterial({ color: 0xff4500, emissive: 0x991b1b, roughness: 0.3 });
    this.weldGeo = new THREE.BoxGeometry(0.42, 0.24, 1.04);
    this.weldMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, metalness: 0.75, roughness: 0.22 });
    this.coinGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16);
    this.coinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, metalness: 0.7, roughness: 0.2 });
  }

  _buildClimberMesh() {
    const g = new THREE.Group();

    // Polka-red boxer shorts
    const shorts = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.22, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.6 })
    );
    shorts.position.y = 0.22;
    shorts.castShadow = true;
    g.add(shorts);

    // White shirt torso
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.34, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    torso.position.y = 0.48;
    torso.castShadow = true;
    g.add(torso);

    // White pillow under arm
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.34, 0.26),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.7 })
    );
    pillow.position.set(-0.26, 0.46, 0.05);
    pillow.rotation.z = 0.2;
    g.add(pillow);

    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.5 })
    );
    head.position.y = 0.82;
    head.castShadow = true;
    g.add(head);

    // Golden Ram Horns (Catherine iconic motif!)
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.4, roughness: 0.3 });
    const hornGeo = new THREE.TorusGeometry(0.11, 0.038, 10, 18, Math.PI * 1.45);
    const leftHorn = new THREE.Mesh(hornGeo, hornMat);
    leftHorn.position.set(-0.2, 0.88, 0);
    leftHorn.rotation.y = Math.PI / 2;
    g.add(leftHorn);

    const rightHorn = new THREE.Mesh(hornGeo, hornMat);
    rightHorn.position.set(0.2, 0.88, 0);
    rightHorn.rotation.y = -Math.PI / 2;
    g.add(rightHorn);

    return g;
  }

  _bindEvents() {
    window.addEventListener("resize", () => this._resize());

    const dom = this.renderer.domElement;
    dom.addEventListener("pointerdown", e => {
      sound.init();
      this.pointer.down = true;
      this.pointer.startX = e.clientX;
      this.pointer.startY = e.clientY;
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      this.pointer.dragged = false;
      this.pointer.downBlockId = this._raycastBlockId(e.clientX, e.clientY);
    });

    dom.addEventListener("pointermove", e => {
      if (!this.pointer.down) return;
      const dx = e.clientX - this.pointer.x;
      const totalDx = e.clientX - this.pointer.startX;
      if (this.pointer.downBlockId === null) {
        // Dragging on empty sky orbits the 3D camera freely FULL 360°!
        if (Math.abs(totalDx) > 8) {
          this.pointer.dragged = true;
          this.state.targetCamYaw -= dx * 0.0085;
          this.state.camYaw = this.state.targetCamYaw;
        }
      } else if (Math.abs(totalDx) >= 24) {
        this.pointer.dragged = true;
      }
      this.pointer.x = e.clientX;
    });

    dom.addEventListener("pointerup", e => {
      if (!this.pointer.down) return;
      this.pointer.down = false;
      if (this.state.status !== "playing") return;
      const totalDx = e.clientX - this.pointer.startX;
      if (this.pointer.downBlockId !== null && Math.abs(totalDx) >= 24) {
        // Swipe Left/Right directly on a 3D block -> slide horizontally relative to camera view!
        this._handleSlideSideways(this.pointer.downBlockId, totalDx > 0 ? 1 : -1);
      } else if (!this.pointer.dragged) {
        // Clean Tap -> pull outward along the tapped 3D face (works on all 4 sides of Rubik 360° towers!)
        this._handleTap3D(e.clientX, e.clientY);
      }
      this.pointer.downBlockId = null;
    });

    this.ui.btnRotLeft.addEventListener("click", () => {
      sound.init();
      this.state.targetCamYaw -= Math.PI / 2;
    });
    this.ui.btnRotRight.addEventListener("click", () => {
      sound.init();
      this.state.targetCamYaw += Math.PI / 2;
    });

    window.addEventListener("keydown", e => {
      if (e.code === "KeyZ") { sound.init(); this._undo(); }
      else if (e.code === "KeyR") { sound.init(); this.loadStage(this.state.stageIdx); }
    });

    this.ui.btnUndo.addEventListener("click", () => { sound.init(); this._undo(); });
    this.ui.btnRestart.addEventListener("click", () => { sound.init(); this.loadStage(this.state.stageIdx); });
    this.ui.btnMute.addEventListener("click", () => {
      sound.setMuted(!sound.muted);
      this.ui.btnMute.textContent = sound.muted ? "🔇" : "🔊";
    });
    this.ui.btnStages.addEventListener("click", () => this._openStagesModal());
    this.ui.btnCloseStages.addEventListener("click", () => this.ui.modalStages.classList.add("hidden"));
    this.ui.btnNextStage.addEventListener("click", () => {
      const next = this.state.stageIdx + 1 < STAGES_3D.length ? this.state.stageIdx + 1 : 0;
      this.loadStage(next);
    });
    this.ui.btnRetryStage.addEventListener("click", () => this.loadStage(this.state.stageIdx));
  }

  _resize() {
    const w = this.container.clientWidth || 380;
    const h = this.container.clientHeight || 600;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  loadStage(idx) {
    const inst = createStage3D(idx);
    const s = this.state;
    s.stageIdx = inst.index;
    s.def = inst.def;
    s.isRubik = !!inst.isRubik;
    s.cols = inst.cols;
    s.height = inst.height;
    s.maxDepth = inst.maxDepth;
    s.camYaw = 0.36;
    s.targetCamYaw = 0.36;
    s.grid = inst.grid;
    s.blocks = inst.blocks;
    s.player = inst.player;
    s.pathQueue = [];
    s.hopProgress = 1;
    s.hopFrom = null;
    s.hopTo = null;
    s.collapsedRows = 0;
    s.collapseTimer = 0;
    s.taps = 0;
    s.score = 0;
    s.undoStack = [];
    s.status = "playing";
    s.fallVel = 0;
    s.camTargetY = 1.6;

    this._clearDebris();
    this._rebuildMeshes();

    this.ui.stage.textContent = inst.def.code;
    this.ui.stageName.textContent = inst.def.name;
    this.ui.tipBar.textContent = inst.def.tip;
    this.ui.collapseWrap.style.opacity = "1";
    this.ui.modalStages.classList.add("hidden");
    this.ui.modalResult.classList.add("hidden");

    this._recomputeAutoPath();
    this._updateHud();
  }

  _buildGoalDoorMesh() {
    const g = new THREE.Group();

    const archMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.45, roughness: 0.35 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.5, metalness: 0.2 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 });

    // Stone & Gold Doorframe Pillars
    const pillarGeo = new THREE.BoxGeometry(0.16, 1.35, 0.24);
    const leftPillar = new THREE.Mesh(pillarGeo, stoneMat);
    leftPillar.position.set(-0.42, 0.68, 0);
    g.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, stoneMat);
    rightPillar.position.set(0.42, 0.68, 0);
    g.add(rightPillar);

    // Golden Arch Header
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 10, 20, Math.PI), archMat);
    arch.position.set(0, 1.32, 0);
    g.add(arch);

    // Glowing golden interior light (revealed when doors swing open!)
    const portalGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.34), glowMat);
    portalGlow.position.set(0, 0.68, -0.06);
    g.add(portalGlow);

    // Left hinged door leaf
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-0.34, 0.66, 0.06);
    const leafGeo = new THREE.BoxGeometry(0.34, 1.28, 0.07);
    const leftLeaf = new THREE.Mesh(leafGeo, doorMat);
    leftLeaf.position.set(0.17, 0, 0);
    leftPivot.add(leftLeaf);
    const knobGeo = new THREE.SphereGeometry(0.045, 10, 10);
    const leftKnob = new THREE.Mesh(knobGeo, archMat);
    leftKnob.position.set(0.28, 0, 0.05);
    leftPivot.add(leftKnob);
    g.add(leftPivot);

    // Right hinged door leaf
    const rightPivot = new THREE.Group();
    rightPivot.position.set(0.34, 0.66, 0.06);
    const rightLeaf = new THREE.Mesh(leafGeo, doorMat);
    rightLeaf.position.set(-0.17, 0, 0);
    rightPivot.add(rightLeaf);
    const rightKnob = new THREE.Mesh(knobGeo, archMat);
    rightKnob.position.set(-0.28, 0, 0.05);
    rightPivot.add(rightKnob);
    g.add(rightPivot);

    // Warm golden doorway point light
    const doorLight = new THREE.PointLight(0xfef08a, 1.8, 5);
    doorLight.position.set(0, 0.9, 0.45);
    g.add(doorLight);

    g.userData = { leftPivot, rightPivot, openAmount: 0, opening: false };
    return g;
  }

  _clearDebris() {
    while (this.fxGroup.children.length) {
      this.fxGroup.remove(this.fxGroup.children[0]);
    }
    this.fxDebris = [];
  }

  _spawnDebris3D(gx, gy, gz, colorHex, count = 10, spread = 3.2) {
    const origin = this._gridToWorld(gx, gy, gz);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.shardGeo, mat);
      m.position.set(
        origin.x + (Math.random() - 0.5) * 0.5,
        origin.y + (Math.random() - 0.5) * 0.5,
        origin.z + (Math.random() - 0.5) * 0.5
      );
      this.fxGroup.add(m);
      this.fxDebris.push({
        mesh: m,
        kind: "shard",
        vx: (Math.random() - 0.5) * spread,
        vy: 1.8 + Math.random() * 2.8,
        vz: (Math.random() - 0.5) * spread,
        rx: (Math.random() - 0.5) * 10,
        ry: (Math.random() - 0.5) * 10,
        life: 0.85,
        maxLife: 0.85
      });
    }
  }

  _spawnExplosionWave3D(gx, gy, gz) {
    const origin = this._gridToWorld(gx, gy, gz);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.75, wireframe: false });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), mat);
    sphere.position.copy(origin);
    this.fxGroup.add(sphere);
    this.fxDebris.push({
      mesh: sphere,
      kind: "wave",
      life: 0.45,
      maxLife: 0.45
    });
    this._spawnDebris3D(gx, gy, gz, 0xf97316, 14, 5.5);
  }

  _buildBlockFxMesh(type) {
    if (type === "trap") {
      // 4 gleaming 3D metallic spikes that shoot straight up out of the top face!
      const g = new THREE.Group();
      const offsets = [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]];
      for (const [ox, oz] of offsets) {
        const cone = new THREE.Mesh(this.spikeGeo, this.spikeMat);
        cone.position.set(ox, 0.24, oz);
        g.add(cone);
      }
      return g;
    }
    if (type === "spring") {
      // 3D coil + green top bounce plate that compresses & boings!
      const g = new THREE.Group();
      const coil = new THREE.Mesh(this.springCoilGeo, this.springCoilMat);
      coil.position.y = 0.5;
      const pad = new THREE.Mesh(this.springPadGeo, this.springPadMat);
      pad.position.y = 0.58;
      g.add(coil, pad);
      g.userData = { coil, pad };
      return g;
    }
    if (type === "bomb") {
      // 3D glowing fuse core that swells & pulses red-orange!
      const core = new THREE.Mesh(this.bombCoreGeo, this.bombCoreMat.clone());
      core.position.y = 0.54;
      return core;
    }
    return null;
  }

  _rebuildMeshes() {
    while (this.towerGroup.children.length) {
      this.towerGroup.remove(this.towerGroup.children[0]);
    }
    this.meshById.clear();
    this.coinById.clear();
    this.fxById.clear();
    this.weldLinks = [];
    this.goalDoor = null;

    for (const blk of this.state.blocks) {
      const mat = this.materials[blk.type] || this.materials.normal;
      const mesh = new THREE.Mesh(this.boxGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.blockId = blk.id;
      const pos = this._gridToWorld(blk.vx, blk.vy, blk.vz);
      mesh.position.copy(pos);
      this.towerGroup.add(mesh);
      this.meshById.set(blk.id, mesh);

      const fx = this._buildBlockFxMesh(blk.type);
      if (fx) {
        mesh.add(fx);
        this.fxById.set(blk.id, fx);
      }

      if (blk.type === "goal") {
        const door = this._buildGoalDoorMesh();
        door.position.set(pos.x, pos.y + 0.48, pos.z - 0.15);
        this.towerGroup.add(door);
        this.goalDoor = door;
      }

      if (blk.hasCoin) {
        const coin = new THREE.Mesh(this.coinGeo, this.coinMat);
        coin.rotation.x = Math.PI / 2;
        coin.position.set(pos.x, pos.y + 0.9, pos.z);
        this.towerGroup.add(coin);
        this.coinById.set(blk.id, coin);
      }
    }

    // Build visible 3D glowing connector bars welding every linked 2-cell / 3-cell beam!
    for (const blk of this.state.blocks) {
      if (!blk.groupId) continue;
      const right = this.state.blocks.find(
        o => o.groupId === blk.groupId && o.y === blk.y && o.z === blk.z && o.x === blk.x + 1
      );
      if (right) {
        const bar = new THREE.Mesh(this.weldGeo, this.weldMat);
        const p1 = this._gridToWorld(blk.vx, blk.vy, blk.vz);
        const p2 = this._gridToWorld(right.vx, right.vy, right.vz);
        bar.position.set((p1.x + p2.x) / 2, p1.y, p1.z);
        this.towerGroup.add(bar);
        this.weldLinks.push({ a: blk, b: right, mesh: bar });
      }
    }
  }

  _gridToWorld(gx, gy, gz) {
    const cx = (this.state.cols - 1) / 2;
    const cz = this.state.isRubik ? (this.state.maxDepth - 1) / 2 : 0.8;
    return new THREE.Vector3(gx - cx, gy, gz - cz);
  }

  _showMsg(text) {
    this.ui.floatingMsg.textContent = text;
    this.ui.floatingMsg.classList.remove("hidden");
    this.state.msgTimer = 1.6;
  }

  _saveUndo() {
    const s = this.state;
    s.undoStack.push({
      blocks: s.blocks.map(b => ({ ...b })),
      player: { ...s.player },
      taps: s.taps,
      score: s.score
    });
    if (s.undoStack.length > 35) s.undoStack.shift();
  }

  _undo() {
    const s = this.state;
    if (s.undoStack.length === 0) return;
    const snap = s.undoStack.pop();
    s.blocks = snap.blocks.map(b => ({ ...b, vx: b.x, vy: b.y, vz: b.z }));
    s.grid = Array.from({ length: s.height }, () =>
      Array.from({ length: s.cols }, () => Array(s.maxDepth).fill(null))
    );
    for (const b of s.blocks) {
      if (b.y >= s.collapsedRows && b.y < s.height) s.grid[b.y][b.x][b.z] = b;
    }
    s.player = { ...snap.player, vx: snap.player.x, vy: snap.player.y, vz: snap.player.z };
    s.taps = snap.taps;
    s.score = snap.score;
    s.pathQueue = [];
    s.hopProgress = 1;
    s.status = "playing";
    this.ui.modalResult.classList.add("hidden");
    this._rebuildMeshes();
    this._recomputeAutoPath();
    this._updateHud();
    sound.playUndo();
    this._showMsg("↩️ Đã hoàn tác 1 bước!");
  }

  _raycastHit(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects([...this.meshById.values()], false);
    return hits.length ? hits[0] : null;
  }

  _raycastBlockId(clientX, clientY) {
    const hit = this._raycastHit(clientX, clientY);
    return hit ? hit.object.userData.blockId : null;
  }

  _getGroupBlocks(blk) {
    if (!blk.groupId) return [blk];
    return this.state.blocks.filter(b => b.groupId === blk.groupId);
  }

  _canGroupShift(group, dx, dz) {
    const s = this.state;
    const idSet = new Set(group.map(b => b.id));
    for (const b of group) {
      const nx = b.x + dx;
      const nz = b.z + dz;
      if (nx < 0 || nx >= s.cols || nz < 0 || nz >= s.maxDepth) return false;
      const occ = s.grid[b.y][nx][nz];
      if (occ && !idSet.has(occ.id)) return false;
    }
    return true;
  }

  // Unified rigid-body mover for single cubes AND linked 2-cell / 3-cell beams (works in 360° on X or Z)!
  _moveBeam(blk, mode, dirX = 0, dirZ = 0) {
    const s = this.state;
    const p = s.player;
    const group = this._getGroupBlocks(blk);

    if (group.some(b => b.type === "obsidian" || b.type === "goal")) {
      sound.playBlocked();
      this._showMsg(blk.type === "goal" ? "🚪 Cánh cửa cố định!" : "🔒 Khối Hắc Diện cố định!");
      return;
    }
    if (group.some(b => b.x === p.x && b.y === p.y && b.z === p.z)) {
      sound.playBlocked();
      this._showMsg(group.length > 1 ? "🐑 Nhân vật đang đứng trên thanh này!" : "🐑 Nhân vật đang đứng trên khối này!");
      return;
    }
    if (s.taps >= s.def.maxMoves) {
      sound.playBlocked();
      this._showMsg("⚠️ Đã hết lượt đi!");
      return;
    }

    let dx = 0;
    let dz = 0;
    if (mode === "side") {
      if (!this._canGroupShift(group, dirX, dirZ)) {
        sound.playBlocked();
        this._showMsg("Bị chặn bên cạnh!");
        return;
      }
      dx = dirX;
      dz = dirZ;
    } else {
      // Pull outward along (dirX, dirZ) — defaults to (0, 1) on front-facing towers, or face normal on 360° Rubik towers!
      const px = dirX || 0;
      const pz = dirX ? 0 : (dirZ || 1);
      if (this._canGroupShift(group, px, pz)) {
        dx = px;
        dz = pz;
      } else if (this._canGroupShift(group, -px, -pz)) {
        dx = -px;
        dz = -pz;
      } else {
        sound.playBlocked();
        this._showMsg(group.length > 1 ? "Thanh này đang bị kẹt!" : "Khối này đang bị kẹt!");
        return;
      }
    }

    this._saveUndo();

    // If any block in the beam is Heavy and not yet loosened, takes 1 rattle move first
    const heavyBlock = group.find(b => b.type === "heavy" && b.heavyTaps < 1);
    if (heavyBlock) {
      for (const b of group) {
        if (b.type === "heavy") b.heavyTaps++;
        b.shake = 0.28;
      }
      s.taps++;
      sound.playHeavyTug();
      this._spawnDebris3D(blk.x, blk.y, blk.z, 0xfbbf24, 5, 2.2);
      this._showMsg("🪨 Thanh có Đá Nặng (1/2): chạm thêm 1 lần nữa!");
      this._updateHud();
      this._checkOutOfMoves();
      return;
    }
    for (const b of group) b.heavyTaps = 0;

    // Arm any Bomb block in the beam
    for (const b of group) {
      if (b.type === "bomb" && b.bombTimer <= 0) {
        b.bombTimer = 1.6;
        this._showMsg("💣 Bom kích hoạt (1.6s)!");
      }
    }

    // Ice slides 2 steps if the entire beam is Ice or single Ice block and 2nd step is open!
    let steps = 1;
    const isIcy = group.every(b => b.type === "ice");
    if (isIcy && (mode === "side" || dz === 1) && this._canGroupShift(group, dx * 2, dz * 2)) {
      steps = 2;
      sound.playIce();
      this._spawnDebris3D(blk.x + dx * 2, blk.y, blk.z + dz * 2, 0x7dd3fc, 6, 2.5);
    } else {
      sound.playPush();
    }

    const oldPositions = group.map(b => ({ b, x: b.x, y: b.y, z: b.z }));
    for (const b of group) s.grid[b.y][b.x][b.z] = null;
    for (const b of group) {
      b.x += dx * steps;
      b.z += dz * steps;
      s.grid[b.y][b.x][b.z] = b;
    }

    s.taps++;
    s.score += 20 * group.length;
    if (group.length > 1) {
      this._showMsg(`🔗 Trượt thanh liền khối ${group.length} ô!`);
    }

    // Knock-off check: if ANY segment of the beam swept into climber's body cell (p.x, p.y + 1, p.z)!
    for (const op of oldPositions) {
      const b = op.b;
      const minX = Math.min(op.x, b.x), maxX = Math.max(op.x, b.x);
      const minZ = Math.min(op.z, b.z), maxZ = Math.max(op.z, b.z);
      if (b.y === p.y + 1 && p.x >= minX && p.x <= maxX && p.z >= minZ && p.z <= maxZ) {
        s.fallVel = 1.5;
        s.fallDirZ = dz !== 0 ? dz : 1;
        s.pathQueue = [];
        this._renderPathMarkers([]);
        this._triggerDeath("Nhân vật bị thanh khối đẩy rơi xuống vực!");
        this._updateHud();
        return;
      }
    }

    this._applyEdgeGravity3D();
    this._recomputeAutoPath();
    this._updateHud();
    this._checkOutOfMoves();
  }

  // SWIPE LEFT/RIGHT DIRECTLY ON A 3D BLOCK -> SLIDE HORIZONTALLY RELATIVE TO CAMERA YAW!
  _handleSlideSideways(blockId, screenDir) {
    const blk = this.state.blocks.find(b => b.id === blockId);
    if (!blk) return;
    // Project camera's screen-right vector onto nearest grid axis (±X or ±Z)
    const rx = Math.cos(this.state.camYaw) * screenDir;
    const rz = -Math.sin(this.state.camYaw) * screenDir;
    if (Math.abs(rx) >= Math.abs(rz)) {
      this._moveBeam(blk, "side", rx >= 0 ? 1 : -1, 0);
    } else {
      this._moveBeam(blk, "side", 0, rz >= 0 ? 1 : -1);
    }
  }

  // TAP A 3D BLOCK TO PULL IT OUTWARD (SUPPORTS ALL 4 SIDES OF 360° RUBIK TOWERS!)
  _handleTap3D(clientX, clientY) {
    const hit = this._raycastHit(clientX, clientY);
    if (!hit) return;
    const blk = this.state.blocks.find(b => b.id === hit.object.userData.blockId);
    if (!blk) return;

    if (this.state.isRubik) {
      // Pull outward along the tapped horizontal face normal (or away from Rubik core center x=3, z=3)
      const n = hit.face ? hit.face.normal : null;
      let px = 0, pz = 0;
      if (n && (Math.abs(n.x) > 0.5 || Math.abs(n.z) > 0.5)) {
        px = Math.round(n.x);
        pz = Math.round(n.z);
      } else {
        const dx = blk.x - 3;
        const dz = blk.z - 3;
        if (Math.abs(dx) >= Math.abs(dz)) px = dx >= 0 ? 1 : -1;
        else pz = dz >= 0 ? 1 : -1;
      }
      this._moveBeam(blk, "pull", px, pz);
    } else {
      this._moveBeam(blk, "pull", 0, 1);
    }
  }

  _blockAt(x, y, z) {
    const s = this.state;
    if (x < 0 || x >= s.cols || y < s.collapsedRows || y >= s.height || z < 0 || z >= s.maxDepth) return null;
    return s.grid[y][x][z];
  }

  _isStandable(x, y, z) {
    const b = this._blockAt(x, y, z);
    if (!b) return false;
    // Empty air above (x, y + 1, z)
    return !this._blockAt(x, y + 1, z);
  }

  // Catherine's TRUE 3D Edge-Contact Rule (supports both single cubes & linked 2-3 cell beams!):
  _hasEdgeSupport3D(b, ignoreIds = null) {
    const { x, y, z } = b;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const manhattan = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
          if (manhattan === 0 || manhattan > 2) continue;
          const nb = this._blockAt(x + dx, y + dy, z + dz);
          if (nb && (!ignoreIds || !ignoreIds.has(nb.id))) return true;
        }
      }
    }
    return false;
  }

  _applyEdgeGravity3D() {
    const s = this.state;
    let moved = true;
    let guard = 0;
    while (moved && guard < 10) {
      moved = false;
      guard++;
      const processedGroups = new Set();
      for (const b of s.blocks) {
        if (b.y <= s.collapsedRows || b.type === "obsidian" || b.type === "goal") continue;
        if (b.groupId && processedGroups.has(b.groupId)) continue;
        const group = this._getGroupBlocks(b);
        if (b.groupId) processedGroups.add(b.groupId);
        const idSet = new Set(group.map(g => g.id));
        const supported = group.some(g => g.y <= s.collapsedRows || this._hasEdgeSupport3D(g, idSet));
        if (!supported) {
          for (const g of group) s.grid[g.y][g.x][g.z] = null;
          for (const g of group) {
            g.y--;
            if (g.y >= s.collapsedRows) s.grid[g.y][g.x][g.z] = g;
            if (s.status === "playing" && s.player && g.x === s.player.x && g.y === s.player.y + 1 && g.z === s.player.z) {
              s.fallVel = 0;
              s.fallDirZ = 1;
              s.pathQueue = [];
              this._renderPathMarkers([]);
              this._triggerDeath("Nhân vật bị khối đá rơi đè xuống vực!");
            }
          }
          moved = true;
        }
      }
    }

    // Never leave the climber floating in mid-air if their floor dropped or broke!
    const p = s.player;
    if (s.status === "playing" && p && s.hopProgress >= 1 && !this._blockAt(p.x, p.y, p.z)) {
      let landY = -1;
      for (let y = p.y - 1; y >= s.collapsedRows; y--) {
        if (this._blockAt(p.x, y, p.z)) {
          landY = y;
          break;
        }
      }
      if (landY >= 0) {
        p.y = landY;
        s.pathQueue = [];
      } else {
        s.fallVel = 0;
        s.fallDirZ = 1;
        s.pathQueue = [];
        this._renderPathMarkers([]);
        this._triggerDeath("Khối dưới chân nhân vật đã rơi mất!");
      }
    }
  }

  // AUTOMATIC 3D BFS PATHFINDING: Climber finds shortest path to Goal (if reachable) or HIGHEST reachable block!
  _recomputeAutoPath() {
    const s = this.state;
    const p = s.player;
    if (s.status !== "playing") return;

    const startKey = `${p.x},${p.y},${p.z}`;
    const queue = [{ x: p.x, y: p.y, z: p.z, dist: 0 }];
    const parent = new Map([[startKey, null]]);
    const nodes = new Map([[startKey, queue[0]]]);

    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];

    while (queue.length > 0) {
      const cur = queue.shift();
      const curBlk = this._blockAt(cur.x, cur.y, cur.z);
      if (!curBlk) continue;

      const tryNeighbor = (nx, ny, nz) => {
        if (!this._isStandable(nx, ny, nz)) return;
        const key = `${nx},${ny},${nz}`;
        if (parent.has(key)) return;
        parent.set(key, `${cur.x},${cur.y},${cur.z}`);
        const node = { x: nx, y: ny, z: nz, dist: cur.dist + 1 };
        nodes.set(key, node);
        queue.push(node);
      };

      // Standard orthogonal moves: same height (dy=0), climb up 1 (dy=+1 if headroom above cur is clear!), step down 1 (dy=-1)
      const hasHeadroom = !this._blockAt(cur.x, cur.y + 2, cur.z);
      for (const [dx, dz] of dirs) {
        const nx = cur.x + dx;
        const nz = cur.z + dz;
        tryNeighbor(nx, cur.y, nz);
        if (hasHeadroom) tryNeighbor(nx, cur.y + 1, nz);
        tryNeighbor(nx, cur.y - 1, nz);
      }

      // Spring block boost: only lands on a ledge +2 rows up that is NOT directly above it and within 1 column (|dx|+|dz| === 1)
      if (curBlk.type === "spring" && hasHeadroom && !this._blockAt(cur.x, cur.y + 3, cur.z)) {
        for (const [dx, dz] of dirs) {
          tryNeighbor(cur.x + dx, cur.y + 2, cur.z + dz);
        }
      }
    }

    // Pick best destination: Goal > Highest Y > Coin > Closest
    let bestKey = startKey;
    let bestScore = -1e9;

    for (const [key, node] of nodes.entries()) {
      if (key === startKey) continue;
      const b = this._blockAt(node.x, node.y, node.z);
      if (!b) continue;
      let sc = node.y * 1000 - node.dist * 2;
      if (b.type === "goal") sc += 100000;
      if (b.hasCoin) sc += 150;
      if (sc > bestScore) {
        bestScore = sc;
        bestKey = key;
      }
    }

    // Only walk if best destination is HIGHER than current y, OR is the Goal, OR has a coin on current/higher y
    const bestNode = nodes.get(bestKey);
    const bestBlk = bestNode ? this._blockAt(bestNode.x, bestNode.y, bestNode.z) : null;
    if (!bestNode || !bestBlk || (bestNode.y <= p.y && bestBlk.type !== "goal" && !bestBlk.hasCoin)) {
      s.pathQueue = [];
      this._renderPathMarkers([]);
      return;
    }

    // Reconstruct path
    const path = [];
    let k = bestKey;
    while (k && k !== startKey) {
      path.push(nodes.get(k));
      k = parent.get(k);
    }
    path.reverse();
    s.pathQueue = path;
    this._renderPathMarkers(path);
  }

  _renderPathMarkers(path) {
    while (this.pathGroup.children.length) {
      this.pathGroup.remove(this.pathGroup.children[0]);
    }
    const dotGeo = new THREE.SphereGeometry(0.11, 10, 10);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (const step of path) {
      const m = new THREE.Mesh(dotGeo, dotMat);
      const pos = this._gridToWorld(step.x, step.y, step.z);
      m.position.set(pos.x, pos.y + 0.56, pos.z);
      this.pathGroup.add(m);
    }
  }

  _removeBlock(blk) {
    const s = this.state;
    if (s.grid[blk.y]?.[blk.x]?.[blk.z] === blk) {
      s.grid[blk.y][blk.x][blk.z] = null;
    }
    s.blocks = s.blocks.filter(b => b.id !== blk.id);
    const mesh = this.meshById.get(blk.id);
    if (mesh) {
      this.towerGroup.remove(mesh);
      this.meshById.delete(blk.id);
    }
    const coin = this.coinById.get(blk.id);
    if (coin) {
      this.towerGroup.remove(coin);
      this.coinById.delete(blk.id);
    }
    // Remove any 3D weld connectors attached to this shattered/exploded block
    this.weldLinks = this.weldLinks.filter(w => {
      if (w.a.id === blk.id || w.b.id === blk.id) {
        this.towerGroup.remove(w.mesh);
        return false;
      }
      return true;
    });
  }

  _onStepArrive(prevBlk, newBlk) {
    const s = this.state;
    const p = s.player;

    // Cracked block breaks into tumbling 3D stone shards when climber hops OFF it!
    if (prevBlk && prevBlk.type === "cracked") {
      sound.playCrack();
      this._spawnDebris3D(prevBlk.x, prevBlk.y, prevBlk.z, 0x94a3b8, 10, 3.0);
      this._removeBlock(prevBlk);
      this._applyEdgeGravity3D();
    }

    if (!newBlk) return;

    // Collect Gold Coin
    if (newBlk.hasCoin) {
      newBlk.hasCoin = false;
      const coin = this.coinById.get(newBlk.id);
      if (coin) {
        this.towerGroup.remove(coin);
        this.coinById.delete(newBlk.id);
      }
      s.score += 500;
      sound.playCoin();
      this._spawnDebris3D(newBlk.x, newBlk.y + 0.6, newBlk.z, 0xfacc15, 8, 2.8);
      this._showMsg("💰 +500 ĐIỂM VÀNG!");
    }

    // Spring coil bounce animation!
    if (newBlk.type === "spring") {
      newBlk.springBounce = 1.0;
      sound.playSpring();
      this._showMsg("🚀 LÒ XO BẬT NHẢY!");
    }

    // Trap block arms with shaking spikes!
    if (newBlk.type === "trap" && !newBlk.trapArmed) {
      newBlk.trapArmed = true;
      newBlk.trapTimer = 1.25;
      this._showMsg("⚠️ BẪY GAI! Kéo bậc kế tiếp ngay!");
    }

    // Bomb block arms
    if (newBlk.type === "bomb" && newBlk.bombTimer <= 0) {
      newBlk.bombTimer = 1.6;
      this._showMsg("💣 BOM ĐANG ĐẾM NGƯỢC!");
    }

    // Reached Golden Door Goal!
    if (newBlk.type === "goal") {
      this._triggerWin();
      return;
    }

    s.score += 100;
    this._updateHud();
    this._checkOutOfMoves();
  }

  _checkOutOfMoves() {
    const s = this.state;
    if (s.status !== "playing") return;
    if (s.taps >= s.def.maxMoves && s.pathQueue.length === 0 && s.hopProgress >= 1) {
      this._triggerDeath(`Bạn đã dùng hết ${s.def.maxMoves} lượt đi trước khi tới Cánh Cửa!`);
    }
  }

  _triggerWin() {
    const s = this.state;
    s.status = "won";
    s.score += 1000;
    sound.playBell();
    if (this.goalDoor) {
      this.goalDoor.userData.opening = true;
    }

    const prize = s.taps <= s.def.goldMoves ? "GOLD" : s.taps <= s.def.goldMoves + 2 ? "SILVER" : "BRONZE";
    const rank = { GOLD: 3, SILVER: 2, BRONZE: 1 };
    if (!this.prizes[s.def.code] || rank[prize] > rank[this.prizes[s.def.code]]) {
      this.prizes[s.def.code] = prize;
      localStorage.setItem(STORAGE_PRIZES, JSON.stringify(this.prizes));
    }

    setTimeout(() => {
      this.ui.resBadge.textContent = `HOÀN THÀNH 3D STAGE ${s.def.code}`;
      this.ui.resTitle.textContent = s.stageIdx === STAGES_3D.length - 1 ? "👑 VƯỢT QUA CÁNH CỬA ÁC MỘNG!" : "🚪 CÁNH CỬA ĐÃ MỞ!";
      this.ui.resPrize.textContent = prize === "GOLD" ? "🏆 GOLD PRIZE" : prize === "SILVER" ? "🥈 SILVER PRIZE" : "🥉 BRONZE PRIZE";
      this.ui.resDesc.textContent = "Nhân vật đã mở cánh cửa đỉnh tháp an toàn!";
      this.ui.resScore.textContent = String(s.score);
      this.ui.resSteps.textContent = String(s.taps);
      this.ui.resStage.textContent = s.def.code;
      this.ui.btnNextStage.classList.remove("hidden");
      this.ui.btnNextStage.textContent = s.stageIdx + 1 < STAGES_3D.length ? "TẦNG TIẾP THEO ▶" : "CHƠI LẠI TỪ 1-1";
      this.ui.modalResult.classList.remove("hidden");
    }, 820);
  }

  _triggerDeath(reason) {
    const s = this.state;
    if (s.status !== "playing") return;
    s.status = "dead";
    sound.playDeath();

    setTimeout(() => {
      this.ui.resBadge.textContent = `STAGE ${s.def.code} — THẤT BẠI`;
      this.ui.resTitle.textContent = "💀 LOVE IS OVER";
      this.ui.resPrize.textContent = "↩️ Bấm Hoàn Tác hoặc Chơi Lại";
      this.ui.resDesc.textContent = reason;
      this.ui.resScore.textContent = String(s.score);
      this.ui.resSteps.textContent = String(s.taps);
      this.ui.resStage.textContent = s.def.code;
      this.ui.btnNextStage.classList.add("hidden");
      this.ui.modalResult.classList.remove("hidden");
    }, 320);
  }

  _openStagesModal(chapterId = null) {
    const activeChapter = chapterId || this.state.def.chapter || 1;

    // Render 5 chapter tabs (Lv 1-10, 11-20, 21-30, 31-40, 41-50)
    this.ui.chapterTabs.innerHTML = "";
    CHAPTERS.forEach(ch => {
      const tab = document.createElement("button");
      tab.className = "ch-tab" + (ch.id === activeChapter ? " active" : "");
      tab.textContent = `${ch.range[0] + 1}–${ch.range[1] + 1}`;
      tab.title = ch.name;
      tab.addEventListener("click", () => this._openStagesModal(ch.id));
      this.ui.chapterTabs.appendChild(tab);
    });

    const chObj = CHAPTERS.find(c => c.id === activeChapter) || CHAPTERS[0];
    const [startIdx, endIdx] = chObj.range;
    const list = this.ui.stageList;
    list.innerHTML = "";

    for (let i = startIdx; i <= endIdx; i++) {
      const st = STAGES_3D[i];
      if (!st) continue;
      const btn = document.createElement("button");
      btn.className = "stage-item" + (i === this.state.stageIdx ? " active" : "");
      const pr = this.prizes[st.code];
      const badge = pr === "GOLD" ? "🏆" : pr === "SILVER" ? "🥈" : pr === "BRONZE" ? "🥉" : "—";
      btn.innerHTML = `
        <div>
          <div class="si-title">Lv ${st.level} (${st.code}): ${st.name}</div>
          <div class="si-sub">${st.rows.length} tầng • Giới hạn ${st.maxMoves} lượt • Gold ≤ ${st.goldMoves}</div>
        </div>
        <div style="font-size:18px">${badge}</div>
      `;
      btn.addEventListener("click", () => this.loadStage(i));
      list.appendChild(btn);
    }
    this.ui.modalStages.classList.remove("hidden");
  }

  _updateHud() {
    const s = this.state;
    const movesLeft = Math.max(0, s.def.maxMoves - s.taps);
    this.ui.height.textContent = `${s.player ? s.player.y : 0} / ${s.height - 1}`;
    this.ui.moves.textContent = String(movesLeft);
    this.ui.score.textContent = String(s.score);

    const pct = Math.max(0, Math.min(100, (movesLeft / s.def.maxMoves) * 100));
    this.ui.collapseFill.style.width = `${pct}%`;
    this.ui.collapseFill.style.background = movesLeft <= 2
      ? "linear-gradient(90deg, #ef4444, #be123c)"
      : movesLeft <= 4
        ? "linear-gradient(90deg, #f59e0b, #ea580c)"
        : "linear-gradient(90deg, #38ef7d, #0ea5e9)";
    this.ui.collapseLabel.textContent = `🎯 CÒN ${movesLeft} / ${s.def.maxMoves} LƯỢT ĐI`;
  }

  _loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;
    this._update(dt);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(n => this._loop(n));
  }

  _update(dt) {
    const s = this.state;
    const p = s.player;
    s.time += dt;

    if (s.msgTimer > 0) {
      s.msgTimer -= dt;
      if (s.msgTimer <= 0) this.ui.floatingMsg.classList.add("hidden");
    }

    // Animate 3D blocks + special mechanic meshes (Spikes, Springs, Bombs!)
    for (const blk of s.blocks) {
      blk.vx += (blk.x - blk.vx) * Math.min(1, dt * 14);
      blk.vy += (blk.y - blk.vy) * Math.min(1, dt * 14);
      blk.vz += (blk.z - blk.vz) * Math.min(1, dt * 14);
      if (blk.shake > 0) blk.shake = Math.max(0, blk.shake - dt);
      if (blk.trapErupt > 0) blk.trapErupt = Math.max(0, blk.trapErupt - dt * 1.4);
      if (blk.springBounce > 0) blk.springBounce = Math.max(0, blk.springBounce - dt * 2.2);

      const mesh = this.meshById.get(blk.id);
      if (mesh) {
        const armedFlash = (blk.trapArmed && Math.floor(s.time * 14) % 2 === 0) ||
                           (blk.bombTimer > 0 && Math.floor(s.time * (18 - blk.bombTimer * 6)) % 2 === 0);
        mesh.material = armedFlash ? this.dangerMat : (this.materials[blk.type] || this.materials.normal);
        const jitter = (blk.shake > 0 || blk.trapArmed || blk.bombTimer > 0) ? Math.sin(s.time * 52 + blk.id) * 0.05 : 0;
        const pos = this._gridToWorld(blk.vx, blk.vy, blk.vz);
        mesh.position.set(pos.x + jitter, pos.y, pos.z);

        // Animate 3D mechanic attachments
        const fx = this.fxById.get(blk.id);
        if (fx) {
          if (blk.type === "trap") {
            // Spikes: idle peek -> shuddering armed -> SLAMMING UPWARD on erupt!
            const targetY = blk.trapErupt > 0
              ? 0.24 + Math.sin(Math.min(1, blk.trapErupt * 2.5) * Math.PI * 0.5) * 0.44
              : blk.trapArmed
                ? 0.34 + Math.sin(s.time * 40) * 0.05
                : 0.24;
            fx.position.y = targetY - 0.24;
          } else if (blk.type === "spring" && fx.userData) {
            const b = blk.springBounce;
            const osc = b > 0 ? Math.sin((1 - b) * Math.PI * 3.5) * b * 0.24 : 0;
            fx.userData.coil.scale.y = 1 + osc * 2.2;
            fx.userData.pad.position.y = 0.58 + osc;
          } else if (blk.type === "bomb") {
            const pulse = blk.bombTimer > 0
              ? 1 + Math.sin(s.time * (26 - blk.bombTimer * 10)) * 0.28 + (1.6 - blk.bombTimer) * 0.25
              : 1 + Math.sin(s.time * 3 + blk.id) * 0.06;
            fx.scale.setScalar(pulse);
          }
        }

        const coin = this.coinById.get(blk.id);
        if (coin) {
          coin.position.set(pos.x, pos.y + 0.92 + Math.sin(s.time * 4 + blk.id) * 0.08, pos.z);
          coin.rotation.z = s.time * 2.5;
        }
      }
    }

    // Keep 3D weld connector bars smoothly synced with their linked 2-cell / 3-cell beams!
    for (const w of this.weldLinks) {
      const p1 = this._gridToWorld(w.a.vx, w.a.vy, w.a.vz);
      const p2 = this._gridToWorld(w.b.vx, w.b.vy, w.b.vz);
      w.mesh.position.set((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, (p1.z + p2.z) / 2);
    }

    // Update 3D debris shards & explosion shockwaves
    for (let i = this.fxDebris.length - 1; i >= 0; i--) {
      const d = this.fxDebris[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.fxGroup.remove(d.mesh);
        this.fxDebris.splice(i, 1);
        continue;
      }
      if (d.kind === "shard") {
        d.vy -= 12 * dt;
        d.mesh.position.x += d.vx * dt;
        d.mesh.position.y += d.vy * dt;
        d.mesh.position.z += d.vz * dt;
        d.mesh.rotation.x += d.rx * dt;
        d.mesh.rotation.y += d.ry * dt;
        d.mesh.scale.setScalar(Math.max(0.05, d.life / d.maxLife));
      } else if (d.kind === "wave") {
        const prog = 1 - d.life / d.maxLife;
        d.mesh.scale.setScalar(1 + prog * 4.5);
        d.mesh.material.opacity = (1 - prog) * 0.72;
      }
    }

    // Automatic Climber Step-by-Step Parabolic Hopping!
    if (s.status === "playing" && p) {
      if (s.hopProgress < 1 && s.hopFrom && s.hopTo) {
        s.hopProgress = Math.min(1, s.hopProgress + dt * 4.4);
        const t = s.hopProgress;
        p.vx = s.hopFrom.x + (s.hopTo.x - s.hopFrom.x) * t;
        p.vz = s.hopFrom.z + (s.hopTo.z - s.hopFrom.z) * t;
        const baseY = s.hopFrom.y + (s.hopTo.y - s.hopFrom.y) * t;
        p.vy = baseY + Math.sin(t * Math.PI) * 0.48;

        if (s.hopProgress >= 1) {
          const prevBlk = this._blockAt(s.hopFrom.x, s.hopFrom.y, s.hopFrom.z);
          p.x = s.hopTo.x;
          p.y = s.hopTo.y;
          p.z = s.hopTo.z;
          p.vx = p.x; p.vy = p.y; p.vz = p.z;
          const newBlk = this._blockAt(p.x, p.y, p.z);
          this._onStepArrive(prevBlk, newBlk);
        }
      } else if (s.pathQueue.length > 0) {
        const next = s.pathQueue.shift();
        if (this._isStandable(next.x, next.y, next.z)) {
          s.hopFrom = { x: p.x, y: p.y, z: p.z };
          s.hopTo = { x: next.x, y: next.y, z: next.z };
          s.hopProgress = 0;
          p.facingAngle = Math.atan2(next.x - p.x, next.z - p.z);
          sound.playStep(next.y + 1);
          this._renderPathMarkers(s.pathQueue);
        } else {
          this._recomputeAutoPath();
        }
      }

      // Active traps (with erupting 3D spikes!) & bombs (with 3D shockwave + debris!)
      for (const blk of [...s.blocks]) {
        if (blk.trapArmed) {
          blk.trapTimer -= dt;
          if (blk.trapTimer <= 0) {
            blk.trapArmed = false;
            blk.trapErupt = 1.0; // Triggers 3D spike slam-up animation!
            sound.playCrack();
            if (p.x === blk.x && p.y === blk.y && p.z === blk.z) {
              s.fallVel = 2.2;
              s.fallDirZ = 1;
              this._triggerDeath("4 mũi gai 3D bật lên đâm trúng nhân vật!");
              return;
            }
          }
        }
        if (blk.bombTimer > 0) {
          blk.bombTimer -= dt;
          if (blk.bombTimer <= 0) {
            sound.playBomb();
            const bx = blk.x, by = blk.y, bz = blk.z;
            this._spawnExplosionWave3D(bx, by, bz);
            for (const other of [...s.blocks]) {
              const d = Math.abs(other.x - bx) + Math.abs(other.y - by) + Math.abs(other.z - bz);
              if (d <= 1 && other.type !== "obsidian" && other.type !== "goal") {
                this._spawnDebris3D(other.x, other.y, other.z, 0x94a3b8, 6, 3.5);
                this._removeBlock(other);
              }
            }
            if (Math.abs(p.x - bx) + Math.abs(p.y - by) + Math.abs(p.z - bz) <= 1) {
              s.fallVel = 3.0;
              s.fallDirZ = 1;
              this._triggerDeath("Khối bom phát nổ ngay dưới chân!");
              return;
            }
            this._applyEdgeGravity3D();
            this._recomputeAutoPath();
          }
        }
      }

      // Guaranteed Out-of-Moves check: once moves reach 0 and climber finishes hopping without winning -> Lose!
      if (s.taps >= s.def.maxMoves && s.pathQueue.length === 0 && s.hopProgress >= 1) {
        this._checkOutOfMoves();
      }
    }

    // Animate 3D Goal Door swinging open on Victory!
    if (this.goalDoor && this.goalDoor.userData.opening) {
      const ud = this.goalDoor.userData;
      ud.openAmount = Math.min(1, ud.openAmount + dt * 2.2);
      const angle = ud.openAmount * 1.35;
      ud.leftPivot.rotation.y = -angle;
      ud.rightPivot.rotation.y = angle;
    }

    // Position 3D climber mesh with idle breathing + squash-and-stretch hop + knock-off tumble + follow camera
    if (p) {
      if (s.status === "dead") {
        // Dramatic knock-off tumble down into the abyss!
        s.fallVel -= 14 * dt;
        p.vy += s.fallVel * dt;
        p.vz += s.fallDirZ * 2.8 * dt;
        const cPos = this._gridToWorld(p.vx, p.vy, p.vz);
        this.climberMesh.position.set(cPos.x, cPos.y + 0.48, cPos.z);
        this.climberMesh.rotation.x += dt * 7;
        this.climberMesh.rotation.z += dt * 5;
      } else {
        this.climberMesh.rotation.x = 0;
        this.climberMesh.rotation.z = 0;
        const cPos = this._gridToWorld(p.vx, p.vy, p.vz);
        const hopping = s.hopProgress < 1;
        const idleBob = hopping ? 0 : Math.sin(s.time * 4.5) * 0.035;
        const victoryHop = s.status === "won" ? Math.abs(Math.sin(s.time * 8)) * 0.22 : 0;

        this.climberMesh.position.set(cPos.x, cPos.y + 0.48 + idleBob + victoryHop, cPos.z);
        this.climberMesh.rotation.y = p.facingAngle;

        // Subtle squash & stretch during hop arc
        if (hopping) {
          const stretch = 1 + Math.sin(s.hopProgress * Math.PI) * 0.16;
          const squash = 1 / Math.sqrt(stretch);
          this.climberMesh.scale.set(squash, stretch, squash);
        } else {
          this.climberMesh.scale.set(1, 1 + Math.sin(s.time * 4.5) * 0.03, 1);
        }
      }

      // Smooth 360° camera orbit around the center of the tower!
      s.camYaw += (s.targetCamYaw - s.camYaw) * Math.min(1, dt * 10);
      s.camTargetY += (Math.max(1.5, (s.status === "dead" ? p.y : p.vy) + 1.2) - s.camTargetY) * Math.min(1, dt * 4);
      const dist = s.isRubik ? 10.6 : (9.8 + Math.max(0, s.cols - 5) * 1.4);
      this.camera.position.set(
        Math.sin(s.camYaw) * dist,
        s.camTargetY + 3.4 + Math.max(0, s.cols - 5) * 0.3,
        Math.cos(s.camYaw) * dist
      );
      this.camera.lookAt(0, s.camTargetY, 0);
    }
  }
}

new NightmareClimb3D();
