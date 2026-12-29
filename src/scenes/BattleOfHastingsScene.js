import * as THREE from 'three';
import { assetLibrary, SKIN_TONES } from '../assets/AssetLibrary.js';
import {
  createPbrBattleTerrainMaterial,
  createRealisticInstancedWarriorGeometry,
  createInstancedCrowdMaterial,
} from '../engine/Shaders.js';
import { audioEngine } from '../engine/AudioEngine.js';

/**
 * BATTLE OF HASTINGS — 14 October 1066 (Senlac Hill, East Sussex)
 * Photorealistic PBR + HDRI IBL + 16,000 Realistic 1.78m Soldiers in 1 GPU Draw Call!
 * - 7,500 Anglo-Saxons (King Harold II — Shield Wall on Senlac ridge)
 * - 8,500 Normans (Duke William — Archers, Infantry & Heavy Cavalry on realistic Horses)
 */

const SAXON_COUNT = 7500;
const NORMAN_COUNT = 8500;
const TOTAL_SOLDIERS = SAXON_COUNT + NORMAN_COUNT; // 16,000 real historical scale
const CAVALRY_HORSES = 96;
const ARROW_COUNT = 360;

const BATTLE_PHASES = [
  {
    id: 0,
    clock: '09:00',
    short: 'I · 09:00',
    title: 'I. Залп лучников и первый штурм холма',
    description:
      'Утро 14 октября 1066 года. 7 500 англосаксов Гарольда II сомкнули плотную стену щитов на гребне холма Сенлак. Нормандские лучники Вильгельма открывают обстрел вверх по склону, за ними на штурм поднимаются пехота и всадники.',
    source: 'Вильгельм из Пуатье, «Деяния Вильгельма» (1071–1077): «Впереди шли лучники, за ними тяжеловооружённые пехотинцы, а позади — ряды всадников».',
    duration: 28,
    sun: 0xfff0d4,
    fog: 0x9aaab6,
    sunDir: [0.55, 0.45, -0.7],
    envIntensity: 1.0,
  },
  {
    id: 1,
    clock: '11:30',
    short: 'II · 11:30',
    title: 'II. Бегство бретонцев и контрудар Вильгельма',
    description:
      'Левый фланг норманнов (бретонцы) не выдерживает града топоров и копий и откатывается вниз. Часть англосаксонского фирда нарушает строй, бросаясь в погоню! Герцог Вильгельм сдвигает шлем, останавливает бегство и рубит преследователей конницей.',
    source: 'Гобелен из Байё (ок. 1070-х): «HIC EST WILLELM DUX» — герцог Вильгельм поднимает шлем перед войском, доказывая, что жив.',
    duration: 30,
    sun: 0xfff4de,
    fog: 0x9eb0bc,
    sunDir: [0.25, 0.72, -0.64],
    envIntensity: 1.15,
  },
  {
    id: 2,
    clock: '14:00',
    short: 'III · 14:00',
    title: 'III. Тактика ложных отступлений',
    description:
      'Увидев, как сработала контратака, Вильгельм применяет «ложные бегства»: нормандские отряды атакуют гребень и притворно отступают, выманивая англичан из стены щитов под фланговые удары тяжёлой кавалерии.',
    source: 'Вильгельм из Пуатье: «Дважды прибегли норманны к хитрости притворного бегства, увлекая врагов на равнину и окружая их».',
    duration: 32,
    sun: 0xffd59c,
    fog: 0xa69480,
    sunDir: [-0.35, 0.52, -0.78],
    envIntensity: 0.95,
  },
  {
    id: 3,
    clock: '16:30',
    short: 'IV · 16:30',
    title: 'IV. Навесной обстрел и падение знамени Гарольда',
    description:
      'Сгущаются октябрьские сумерки. Вильгельм приказывает лучникам стрелять навесом — стрелы падают на гребень почти вертикально. Король Гарольд II гибнет под знаменем Золотого Дракона Уэссекса; хускарлы бьются до конца.',
    source: 'Гобелен из Байё: «HIC HAROLD REX INTERFECTUS EST» — гибель короля Гарольда на вершине холма Сенлак.',
    duration: 45,
    sun: 0xff924c,
    fog: 0x735244,
    sunDir: [-0.72, 0.22, -0.65],
    envIntensity: 0.62,
  },
];

export function getSenlacHeight(x, z) {
  const ridge = 14.5 * Math.exp(-Math.pow((z + 42) / 56, 2));
  const eastWestUndulation = Math.sin(x * 0.016) * 1.8 + Math.cos(x * 0.037 + z * 0.015) * 0.9;
  const telham = 5.5 * Math.exp(-Math.pow((z - 155) / 65, 2));
  const micro = Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.32;
  return ridge + telham + eastWestUndulation * (0.45 + 0.55 * Math.exp(-Math.pow(z / 120, 2))) + micro;
}

export class BattleOfHastingsScene {
  constructor(renderer, { role = 'saxon' }) {
    this.renderer = renderer;
    this.role = role;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 1200);

    this.clockTime = 0;
    this.paused = false;
    this.phaseIndex = 0;
    this.phaseElapsed = 0;

    this.cameraMode = 'third';
    this.camYaw = role === 'saxon' ? 0 : Math.PI;
    this.camPitch = 0.24;
    this.camDistance = 5.8;

    this.keys = new Set();
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };

    this.playerPos = new THREE.Vector3(0, 0, role === 'saxon' ? -21 : 24);
    this.playerRotY = role === 'saxon' ? 0 : Math.PI;
    this.playerHp = 100;
    this.playerStamina = 100;
    this.playerKills = 0;
    this.attackCooldown = 0;
    this.isBlocking = false;
    this.playerChar = null;

    this.humanActors = [];
    this.horseMixers = [];
    this.commanders = {};

    // Flat typed arrays for 16,000 soldiers
    this.posX = new Float32Array(TOTAL_SOLDIERS);
    this.posZ = new Float32Array(TOTAL_SOLDIERS);
    this.homeX = new Float32Array(TOTAL_SOLDIERS);
    this.homeZ = new Float32Array(TOTAL_SOLDIERS);
    this.rotY = new Float32Array(TOTAL_SOLDIERS);
    this.faction = new Uint8Array(TOTAL_SOLDIERS);
    this.division = new Uint8Array(TOTAL_SOLDIERS);
    this.state = new Uint8Array(TOTAL_SOLDIERS);
    this.phaseSeed = new Float32Array(TOTAL_SOLDIERS);
    this.speedMod = new Float32Array(TOTAL_SOLDIERS);

    this.saxonAlive = SAXON_COUNT;
    this.normanAlive = NORMAN_COUNT;

    this.cavX = new Float32Array(CAVALRY_HORSES);
    this.cavZ = new Float32Array(CAVALRY_HORSES);
    this.cavHomeX = new Float32Array(CAVALRY_HORSES);
    this.cavHomeZ = new Float32Array(CAVALRY_HORSES);
    this.cavRotY = new Float32Array(CAVALRY_HORSES);

    this.arrowData = [];
    this.sparks = [];
    this._dummy = new THREE.Object3D();
    this._frameCounter = 0;
    this._boundListeners = [];
  }

  static getRequiredAssets() {
    return {
      models: [
        'soldierRigged', 'knightSculpted', 'knightAnim', 'soldierAnim',
        'horse', 'kiteShield', 'axe2', 'treeReal', 'fern',
        'boulder', 'rock', 'firePit', 'bench', 'crate2', 'barrels', 'table', 'lantern',
      ],
      textures: [
        { key: 'grass', rx: 1, ry: 1 },
        { key: 'mud', rx: 1, ry: 1 },
        { key: 'wood', rx: 2, ry: 2 },
        { key: 'linen', rx: 2, ry: 2 },
      ],
      hdri: 'hastings',
    };
  }

  async init() {
    assetLibrary.resetUsageStats();
    await this.setupLightsAndHDRI();
    await this.buildTerrain();
    await this.buildEnvironmentProps();
    this.buildInstancedSoldiers();
    this.buildInstancedCavalry();
    this.buildArrowVolleyMesh();
    this.buildSlashSparks();
    this.spawnPlayerCharacter();
    this.spawnCommandersAndFrontline();
    this.setupEventHUD();
    this.bindInputs();
    this.setPhase(0, false);
  }

  async setupLightsAndHDRI() {
    this.scene.fog = new THREE.FogExp2(0x9aaab6, 0.0021);
    await assetLibrary.applyHDRI(this.renderer, this.scene, 'hastings', {
      setBackground: true,
      backgroundBlurriness: 0.03,
      envIntensity: 1.0,
    });

    this.hemiLight = new THREE.HemisphereLight(0xd4e2f0, 0x453e2f, 0.55);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff0d4, 2.1);
    this.sunLight.position.set(80, 95, -90);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 220;
    const d = 52;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  async buildTerrain() {
    const size = 620;
    const segs = 136;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getSenlacHeight(x, z));
    }
    geo.computeVertexNormals();

    const grassMaps = await assetLibrary.loadPbrTextureSet('grass', 1, 1);
    const mudMaps = await assetLibrary.loadPbrTextureSet('mud', 1, 1);
    this.terrainMat = createPbrBattleTerrainMaterial(grassMaps, mudMaps);
    const terrain = new THREE.Mesh(geo, this.terrainMat);
    terrain.receiveShadow = true;
    this.scene.add(terrain);
  }

  async buildEnvironmentProps() {
    const woodMat = await assetLibrary.createPbrMaterial('wood', { repeatX: 2, repeatY: 2, color: 0x7c6550, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f4324, roughness: 0.92, metalness: 0.0 });
    const linenNorm = await assetLibrary.createPbrMaterial('linen', { repeatX: 3, repeatY: 3, color: 0x35537a, roughness: 0.92 });
    const linenGold = await assetLibrary.createPbrMaterial('linen', { repeatX: 2, repeatY: 2, color: 0xc28a2c, roughness: 0.88 });
    const linenCrimson = await assetLibrary.createPbrMaterial('linen', { repeatX: 2, repeatY: 2, color: 0x8f2822, roughness: 0.88 });

    // 1. Real Downloaded 3D Woodland (`tree_real.glb` instanced — ZERO primitive blobs!)
    const treeSrc = assetLibrary.extractFirstMesh('treeReal');
    const dummy = new THREE.Object3D();
    if (treeSrc) {
      const treeCount = 220;
      const treeIM = new THREE.InstancedMesh(treeSrc.geometry, treeSrc.material, treeCount);
      assetLibrary.trackUse('treeReal', treeCount);
      for (let i = 0; i < treeCount; i++) {
        let x, z;
        if (i < 155) {
          x = (Math.random() - 0.5) * 480;
          z = -95 - Math.random() * 140;
        } else {
          const side = Math.random() < 0.5 ? -1 : 1;
          x = side * (195 + Math.random() * 85);
          z = -110 + Math.random() * 270;
        }
        const y = getSenlacHeight(x, z);
        const s = 2.6 + Math.random() * 1.9;
        dummy.position.set(x, y + 3.2, z);
        dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
        dummy.scale.set(s, s * (0.9 + Math.random() * 0.3), s);
        dummy.updateMatrix();
        treeIM.setMatrixAt(i, dummy.matrix);
      }
      treeIM.instanceMatrix.needsUpdate = true;
      this.scene.add(treeIM);
    }

    // 2. Poly Haven Photogrammetry Boulders & Rocks scattered naturally on hill slopes (Instanced!)
    const rockSrc = assetLibrary.extractFirstMesh('rock');
    if (rockSrc) {
      const rCount = 18;
      const rockIM = new THREE.InstancedMesh(rockSrc.geometry, rockSrc.material, rCount);
      assetLibrary.trackUse('rock', rCount);
      for (let i = 0; i < rCount; i++) {
        const x = (Math.random() - 0.5) * 340;
        const z = -75 + Math.random() * 200;
        const inLane = Math.abs(x) < 150 && z > -50 && z < 75;
        const s = inLane ? 2.5 + Math.random() * 2.2 : 5.5 + Math.random() * 6.0;
        dummy.position.set(x, getSenlacHeight(x, z) - 0.15, z);
        dummy.rotation.set(Math.random() * 0.4, Math.random() * Math.PI * 2, Math.random() * 0.4);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        rockIM.setMatrixAt(i, dummy.matrix);
      }
      rockIM.instanceMatrix.needsUpdate = true;
      this.scene.add(rockIM);
    }

    // 3. Realistic Medieval War Pavilions in Duke William's Southern Camp (PBR woven linen!)
    const pavilionSpots = [[-64, 136], [-32, 144], [0, 148], [34, 144], [66, 138]];
    for (const [px, pz] of pavilionSpots) {
      const pav = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 3.2, 10), linenNorm);
      base.position.y = 1.6;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.2, 10), linenNorm);
      roof.position.y = 4.8;
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), woodMat);
      finial.position.y = 6.9;
      pav.add(base, roof, finial);
      pav.position.set(px, getSenlacHeight(px, pz), pz);
      this.scene.add(pav);
    }

    // 4. Poly Haven Photorealistic Medieval Camp Props (Fire Pit, Bench, Oak Barrels, Crates, Table, Lanterns, Ferns!)
    const campProps = [
      { key: 'barrels', x: -12, z: -56, height: 1.1 },
      { key: 'crate2', x: -9.5, z: -55, height: 0.72 },
      { key: 'firePit', x: -6, z: -58, height: 0.48 },
      { key: 'bench', x: -3.5, z: -58, height: 0.95 },
      { key: 'table', x: 8, z: -57, height: 0.95 },
      { key: 'lantern', x: 8, z: -57, yOff: 0.95, height: 0.48 },
      { key: 'barrels', x: 14, z: 132, height: 1.1 },
      { key: 'crate2', x: -14, z: 134, height: 0.78 },
      { key: 'firePit', x: 0, z: 136, height: 0.55 },
      { key: 'fern', x: -14, z: -26, height: 0.65 },
      { key: 'fern', x: 15, z: -24, height: 0.72 },
    ];
    for (const cp of campProps) {
      const obj = assetLibrary.spawnProp(cp.key, { height: cp.height, castShadow: false });
      obj.position.set(cp.x, getSenlacHeight(cp.x, cp.z) + (cp.yOff || 0), cp.z);
      this.scene.add(obj);
    }

    // 5. Realistic War Banners (Dragon of Wessex on Senlac Crest & Papal Banner of Normandy!)
    const makeBanner = (x, z, mat, height = 6.2) => {
      const g = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, height, 8), woodMat);
      pole.position.y = height * 0.5;
      const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6), woodMat);
      cross.rotation.z = Math.PI * 0.5;
      cross.position.y = height - 0.55;
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.3), mat);
      cloth.material.side = THREE.DoubleSide;
      cloth.position.set(0, height - 1.75, 0.04);
      g.add(pole, cross, cloth);
      g.position.set(x, getSenlacHeight(x, z), z);
      this.scene.add(g);
    };

    makeBanner(0, -39, linenGold, 6.8); // Harold's Golden Dragon of Wessex
    makeBanner(-3.4, -40, linenCrimson, 5.8); // Fighting Man Standard
    makeBanner(-82, -37, linenCrimson, 5.2);
    makeBanner(82, -37, linenCrimson, 5.2);
    makeBanner(0, 56, linenNorm, 6.8); // Duke William's Papal Banner
    makeBanner(-96, 52, linenNorm, 5.2);
    makeBanner(96, 52, linenNorm, 5.2);
  }

  buildInstancedSoldiers() {
    const geo = createRealisticInstancedWarriorGeometry();
    this.crowdMat = createInstancedCrowdMaterial();

    const tunicColors = new Float32Array(TOTAL_SOLDIERS * 3);
    const skinColors = new Float32Array(TOTAL_SOLDIERS * 3);
    const shieldColors = new Float32Array(TOTAL_SOLDIERS * 3);
    const animParams = new Float32Array(TOTAL_SOLDIERS * 4);

    // Rich, historically authentic natural wool/dyed medieval palettes (zero neon/toy brightness)
    const saxonTunics = [0x7d291f, 0x6b3a1e, 0x5c4727, 0x3e4d28, 0x7c4f24, 0x632420];
    const saxonShields = [0xa87628, 0x8f2c22, 0x995e22, 0x6e241d, 0x4f5c2d];
    const normanTunics = [0x21416e, 0x2c4e7a, 0x3e4754, 0x522c44, 0x245254, 0x3a3c5c];
    const normanShields = [0x2c5c99, 0x9e8f6d, 0x7c2a2c, 0x366673, 0x593d78];

    const col = new THREE.Color();

    // 7,500 Anglo-Saxons in dense Shield Wall on Senlac ridge
    const saxonCols = 340;
    for (let i = 0; i < SAXON_COUNT; i++) {
      const rank = Math.floor(i / saxonCols);
      const colIdx = i % saxonCols;
      let x = (colIdx - saxonCols * 0.5) * 1.04 + (Math.random() - 0.5) * 0.45;
      let z = -29 - rank * 1.18 + Math.sin(x * 0.015) * 4.0 + (Math.random() - 0.5) * 0.45;
      // Keep clean clearance right at player spawn (0, -21) so no spear clips camera
      if (Math.hypot(x, z + 21) < 4.5) z -= 5.0;

      this.posX[i] = x;
      this.posZ[i] = z;
      this.homeX[i] = x;
      this.homeZ[i] = z;
      this.rotY[i] = (Math.random() - 0.5) * 0.25;
      this.faction[i] = 0;
      this.division[i] = x < -60 ? 0 : x > 60 ? 2 : 1;
      this.state[i] = 0;
      this.phaseSeed[i] = Math.random() * 6.283;
      this.speedMod[i] = 0.85 + Math.random() * 0.35;

      col.setHex(saxonTunics[i % saxonTunics.length]).offsetHSL((Math.random() - 0.5) * 0.03, 0, (Math.random() - 0.5) * 0.06);
      tunicColors[i * 3] = col.r; tunicColors[i * 3 + 1] = col.g; tunicColors[i * 3 + 2] = col.b;

      col.setHex(SKIN_TONES[i % 4]);
      skinColors[i * 3] = col.r; skinColors[i * 3 + 1] = col.g; skinColors[i * 3 + 2] = col.b;

      col.setHex(saxonShields[i % saxonShields.length]);
      shieldColors[i * 3] = col.r; shieldColors[i * 3 + 1] = col.g; shieldColors[i * 3 + 2] = col.b;

      animParams[i * 4] = this.phaseSeed[i];
      animParams[i * 4 + 1] = 0;
      animParams[i * 4 + 2] = this.speedMod[i];
      animParams[i * 4 + 3] = 0.94 + Math.random() * 0.12;
    }

    // 8,500 Normans in 3 historic divisions (Bretons left, Normans center, Franco-Flemish right)
    for (let j = 0; j < NORMAN_COUNT; j++) {
      const i = SAXON_COUNT + j;
      const div = j < 2500 ? 0 : j < 6000 ? 1 : 2;
      const localIdx = div === 0 ? j : div === 1 ? j - 2500 : j - 6000;
      const divWidth = div === 1 ? 130 : 95;
      const divCenterX = div === 0 ? -115 : div === 1 ? 0 : 115;
      const rank = Math.floor(localIdx / divWidth);
      const colIdx = localIdx % divWidth;

      const x = divCenterX + (colIdx - divWidth * 0.5) * 1.08 + (Math.random() - 0.5) * 0.5;
      const z = 42 + rank * 1.38 + (Math.random() - 0.5) * 0.5;

      this.posX[i] = x;
      this.posZ[i] = z;
      this.homeX[i] = x;
      this.homeZ[i] = z;
      this.rotY[i] = Math.PI + (Math.random() - 0.5) * 0.25;
      this.faction[i] = 1;
      this.division[i] = div;
      this.state[i] = 1;
      this.phaseSeed[i] = Math.random() * 6.283;
      this.speedMod[i] = 0.85 + Math.random() * 0.35;

      col.setHex(normanTunics[(j + div) % normanTunics.length]).offsetHSL((Math.random() - 0.5) * 0.03, 0, (Math.random() - 0.5) * 0.06);
      tunicColors[i * 3] = col.r; tunicColors[i * 3 + 1] = col.g; tunicColors[i * 3 + 2] = col.b;

      col.setHex(SKIN_TONES[(j + 1) % SKIN_TONES.length]);
      skinColors[i * 3] = col.r; skinColors[i * 3 + 1] = col.g; skinColors[i * 3 + 2] = col.b;

      col.setHex(normanShields[(j + div * 2) % normanShields.length]);
      shieldColors[i * 3] = col.r; shieldColors[i * 3 + 1] = col.g; shieldColors[i * 3 + 2] = col.b;

      animParams[i * 4] = this.phaseSeed[i];
      animParams[i * 4 + 1] = 1;
      animParams[i * 4 + 2] = this.speedMod[i];
      animParams[i * 4 + 3] = 0.94 + Math.random() * 0.12;
    }

    geo.setAttribute('aTunicColor', new THREE.InstancedBufferAttribute(tunicColors, 3));
    geo.setAttribute('aSkinColor', new THREE.InstancedBufferAttribute(skinColors, 3));
    geo.setAttribute('aShieldColor', new THREE.InstancedBufferAttribute(shieldColors, 3));
    this.animAttr = new THREE.InstancedBufferAttribute(animParams, 4);
    this.animAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aAnimParams', this.animAttr);

    this.crowdMesh = new THREE.InstancedMesh(geo, this.crowdMat, TOTAL_SOLDIERS);
    this.crowdMesh.frustumCulled = false;
    this.crowdMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.crowdMesh);

    this.syncCrowdMatrices(0, TOTAL_SOLDIERS);
  }

  /**
   * Realistic Anatomical Norman Cavalry Warhorses (`Horse.glb` instanced in 1 draw call!)
   * Strips morphAttributes so WebGLRenderer's InstancedMesh path never hits morphTargetInfluences.
   */
  buildInstancedCavalry() {
    const horseSrc = assetLibrary.extractFirstMesh('horse');
    if (!horseSrc) return;
    horseSrc.geometry.morphAttributes = {};
    horseSrc.geometry.computeVertexNormals();
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.58, metalness: 0.04 });

    this.cavalryMesh = new THREE.InstancedMesh(horseSrc.geometry, coatMat, CAVALRY_HORSES);
    this.cavalryMesh.frustumCulled = false;
    assetLibrary.trackUse('horse', CAVALRY_HORSES);

    for (let i = 0; i < CAVALRY_HORSES; i++) {
      const wing = i < 32 ? -105 : i < 64 ? 0 : 105;
      const x = wing + ((i % 16) - 8) * 3.8 + (Math.random() - 0.5) * 1.4;
      const z = 76 + Math.floor((i % 32) / 16) * 7.5 + (Math.random() - 0.5) * 2.5;
      this.cavX[i] = x;
      this.cavZ[i] = z;
      this.cavHomeX[i] = x;
      this.cavHomeZ[i] = z;
      this.cavRotY[i] = Math.PI;
    }
    this.scene.add(this.cavalryMesh);
  }

  buildArrowVolleyMesh() {
    const geo = new THREE.CylinderGeometry(0.025, 0.025, 1.35, 4);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xdccbb0 });
    this.arrowMesh = new THREE.InstancedMesh(geo, mat, ARROW_COUNT);
    this.arrowMesh.frustumCulled = false;
    this.scene.add(this.arrowMesh);

    for (let i = 0; i < ARROW_COUNT; i++) {
      this.arrowData.push(this.createArrowFlight(Math.random()));
    }
  }

  createArrowFlight(initialT = 0) {
    const startX = (Math.random() - 0.5) * 240;
    const startZ = 34 + Math.random() * 42;
    const endX = startX + (Math.random() - 0.5) * 28;
    const endZ = -46 + Math.random() * 24;
    const duration = 1.65 + Math.random() * 0.9;
    return {
      startX,
      startZ,
      startY: getSenlacHeight(startX, startZ) + 1.65,
      endX,
      endZ,
      endY: getSenlacHeight(endX, endZ) + 0.55,
      t: initialT,
      duration,
      arcHeight: 18 + Math.random() * 14,
    };
  }

  buildSlashSparks() {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffd778 });
    this.sparkMesh = new THREE.InstancedMesh(geo, mat, 36);
    this.sparkMesh.frustumCulled = false;
    for (let i = 0; i < 36; i++) {
      this.sparks.push({ pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0 });
    }
    this.scene.add(this.sparkMesh);
  }

  spawnSparkBurst(origin) {
    let spawned = 0;
    for (const s of this.sparks) {
      if (s.life <= 0) {
        s.pos.copy(origin);
        s.vel.set((Math.random() - 0.5) * 8, 2.2 + Math.random() * 4.5, (Math.random() - 0.5) * 8);
        s.life = 0.35 + Math.random() * 0.22;
        if (++spawned >= 10) break;
      }
    }
  }

  spawnPlayerCharacter() {
    if (this.playerChar) this.scene.remove(this.playerChar.root);

    const isSaxon = this.role === 'saxon';
    // Real Rigged Photorealistic Human (`Soldier.glb` — 11.4k tris) + Real Poly Haven PBR Kite Shield & Battle Axe!
    this.playerChar = assetLibrary.spawnRiggedHuman({
      height: 1.84,
      tintColor: isSaxon ? 0xa33224 : 0x265496,
      tintStrength: 0.42,
      attachShield: true,
      attachAxe: true,
      shieldTint: isSaxon ? 0xb87e24 : 0x2c60a8,
    });

    this.playerPos.set(0, getSenlacHeight(0, isSaxon ? -21 : 24), isSaxon ? -21 : 24);
    this.playerRotY = isSaxon ? 0 : Math.PI;
    this.camYaw = this.playerRotY;
    this.playerChar.root.position.copy(this.playerPos);
    this.playerChar.root.rotation.y = this.playerRotY;
    this.scene.add(this.playerChar.root);
    this.updateCamera(true);
  }

  spawnCommandersAndFrontline() {
    // King Harold II — Real Rigged Human (`Soldier.glb`) with crimson-gold warlord tint & Poly Haven Kite Shield + Axe!
    const harold = assetLibrary.spawnRiggedHuman({
      height: 1.94,
      tintColor: 0xb82e24,
      tintStrength: 0.45,
      attachShield: true,
      attachAxe: true,
      shieldTint: 0xd99b26,
    });
    harold.root.position.set(0, getSenlacHeight(0, -37), -37);
    this.scene.add(harold.root);
    this.humanActors.push({ ...harold, faction: 0, hp: 999, isCommander: true });

    // Duke William — Real Rigged Human mounted on Animated Galloping Horse.glb!
    const williamGroup = new THREE.Group();
    const warhorse = assetLibrary.spawnRealisticHorse({ heightMeters: 2.05, coatColor: 0x42291a });
    warhorse.play(0.85);
    const william = assetLibrary.spawnRiggedHuman({
      height: 1.88,
      tintColor: 0x265496,
      tintStrength: 0.45,
      attachShield: true,
      shieldTint: 0x2a62ad,
    });
    william.root.position.set(0, 1.02, 0.05);
    williamGroup.add(warhorse.root, william.root);
    williamGroup.position.set(0, getSenlacHeight(0, 50), 50);
    williamGroup.rotation.y = Math.PI;
    this.scene.add(williamGroup);
    this.commanders.william = { group: williamGroup, horse: warhorse, rider: william };
    if (warhorse.mixer) this.horseMixers.push(warhorse.mixer);
    this.humanActors.push({ ...william, isCommander: true });

    // 8 Real Downloaded Rigged Frontline Warriors (`Soldier.glb` + Poly Haven PBR Kite Shield & Axe!)
    for (let i = 0; i < 8; i++) {
      const isSaxon = i < 4;
      const x = ((i % 4) - 1.5) * 4.6 + (Math.random() - 0.5) * 1.0;
      const z = isSaxon ? -17 - Math.random() * 2.2 : -12 + Math.random() * 3.0;
      const actor = assetLibrary.spawnRiggedHuman({
        height: 1.78 + (i % 3) * 0.04,
        tintColor: isSaxon ? 0x9c3224 : 0x255396,
        tintStrength: 0.45,
        attachShield: true,
        attachAxe: isSaxon || i % 2 === 0,
        shieldTint: isSaxon ? 0xc28527 : 0x2f68b5,
      });
      actor.play('walk');
      actor.root.position.set(x, getSenlacHeight(x, z), z);
      actor.root.rotation.y = isSaxon ? 0 : Math.PI;
      this.scene.add(actor.root);
      this.humanActors.push({
        ...actor,
        faction: isSaxon ? 0 : 1,
        hp: 40,
        alive: true,
        swingOffset: Math.random() * 6.28,
      });
    }
  }

  setupEventHUD() {
    document.getElementById('hud-scene-date').textContent = '14 ОКТЯБРЯ 1066 · ХОЛМ СЕНЛАК';
    document.getElementById('hud-scene-title').textContent = 'Битва при Гастингсе';

    document.getElementById('hud-center-slot').innerHTML = `
      <div class="battle-balance-bar">
        <div class="army-counts">
          <span class="army-side saxon">🛡 Англосаксы: <strong id="hud-saxon-count">7 500</strong></span>
          <span class="battle-clock" id="hud-battle-clock">09:00</span>
          <span class="army-side norman">⚔ Норманны: <strong id="hud-norman-count">8 500</strong></span>
        </div>
        <div class="balance-track">
          <div class="balance-saxon" id="hud-balance-saxon" style="width: 46.8%"></div>
        </div>
      </div>
    `;

    document.getElementById('hud-event-overlays').innerHTML = `
      <div class="chronicle-panel">
        <div class="phase-pills" id="battle-phase-pills">
          ${BATTLE_PHASES.map(
            (p, i) => `<button class="phase-pill ${i === 0 ? 'active' : ''}" data-phase="${i}">${p.short}</button>`
          ).join('')}
        </div>
        <div class="chronicle-heading">
          <span id="phase-title">${BATTLE_PHASES[0].title}</span>
          <button id="btn-battle-pause" class="side-btn" style="flex:0 0 auto;padding:3px 8px;">⏸ Пауза</button>
        </div>
        <div class="chronicle-text" id="phase-desc">${BATTLE_PHASES[0].description}</div>
        <div class="chronicle-source" id="phase-source">${BATTLE_PHASES[0].source}</div>
      </div>

      <div class="combat-status-panel">
        <div class="minimap-card">
          <div class="minimap-title">ТАКТИЧЕСКАЯ КАРТА · 16 000 ВОИНОВ</div>
          <canvas id="battle-minimap" width="190" height="132"></canvas>
        </div>
        <div class="player-vitals">
          <div class="vitals-row">
            <span>❤ Здоровье</span>
            <strong id="hud-kills">⚔ Побеждено: 0</strong>
          </div>
          <div class="hp-track"><div class="hp-fill" id="hud-hp-fill" style="width:100%"></div></div>
          <div class="stamina-track"><div class="stamina-fill" id="hud-stam-fill" style="width:100%"></div></div>
          <div class="side-switcher">
            <button class="side-btn ${this.role === 'saxon' ? 'active' : ''}" data-switch-role="saxon">🛡 За Гарольда</button>
            <button class="side-btn ${this.role === 'norman' ? 'active' : ''}" data-switch-role="norman">⚔ За Вильгельма</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('controls-hint').innerHTML =
      `<kbd>WASD</kbd> Бег · <kbd>Shift</kbd> Рывок · <kbd>Мышь</kbd> Обзор · <kbd>ЛКМ / Space</kbd> Удар · <kbd>ПКМ / E</kbd> Блок щитом · <kbd>V</kbd> Камера · <kbd>1–4</kbd> Фазы`;

    document.querySelectorAll('#battle-phase-pills .phase-pill').forEach((btn) => {
      btn.addEventListener('click', () => this.setPhase(Number(btn.dataset.phase), true));
    });

    const pauseBtn = document.getElementById('btn-battle-pause');
    pauseBtn.addEventListener('click', () => {
      this.paused = !this.paused;
      pauseBtn.textContent = this.paused ? '▶ Продолжить' : '⏸ Пауза';
    });

    document.querySelectorAll('[data-switch-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.role = btn.dataset.switchRole;
        document.querySelectorAll('[data-switch-role]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.playerHp = 100;
        this.spawnPlayerCharacter();
      });
    });

    this.minimapCanvas = document.getElementById('battle-minimap');
    this.minimapCtx = this.minimapCanvas.getContext('2d');
  }

  setPhase(idx, playSound = true) {
    this.phaseIndex = Math.max(0, Math.min(BATTLE_PHASES.length - 1, idx));
    this.phaseElapsed = 0;
    const p = BATTLE_PHASES[this.phaseIndex];

    document.querySelectorAll('#battle-phase-pills .phase-pill').forEach((btn, i) => {
      btn.classList.toggle('active', i === this.phaseIndex);
    });
    const set = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
    set('hud-battle-clock', p.clock);
    set('phase-title', p.title);
    set('phase-desc', p.description);
    set('phase-source', p.source);

    const sDir = new THREE.Vector3(...p.sunDir).normalize();
    this.sunLight.color.setHex(p.sun);
    this.sunLight.position.copy(sDir).multiplyScalar(130);
    this.scene.fog.color.setHex(p.fog);
    this.scene.environmentIntensity = p.envIntensity;

    this.terrainMat.uniforms.uSunDir.value.copy(sDir);
    this.terrainMat.uniforms.uSunColor.value.setHex(p.sun);
    this.terrainMat.uniforms.uFogColor.value.setHex(p.fog);
    this.crowdMat.uniforms.uSunDir.value.copy(sDir);
    this.crowdMat.uniforms.uSunColor.value.setHex(p.sun);
    this.crowdMat.uniforms.uFogColor.value.setHex(p.fog);

    const saxonDead = [0.02, 0.14, 0.34, 0.56][this.phaseIndex];
    const normanDead = [0.03, 0.16, 0.25, 0.32][this.phaseIndex];
    this.applyPhaseCasualtyBaseline(saxonDead, normanDead);

    if (playSound) audioEngine.playWarHorn();
  }

  applyPhaseCasualtyBaseline(saxonDeadPct, normanDeadPct) {
    let sAlive = 0;
    let nAlive = 0;
    const anim = this.animAttr.array;

    for (let i = 0; i < TOTAL_SOLDIERS; i++) {
      const hash = ((i * 2654435761) >>> 0) / 4294967296;
      const isSaxon = i < SAXON_COUNT;
      const dead = hash < (isSaxon ? saxonDeadPct : normanDeadPct);
      if (dead) {
        this.state[i] = 3;
        anim[i * 4 + 1] = 3;
      } else {
        this.state[i] = isSaxon ? 0 : 1;
        anim[i * 4 + 1] = this.state[i];
        if (isSaxon) sAlive++;
        else nAlive++;
      }
    }
    this.saxonAlive = sAlive;
    this.normanAlive = nAlive;
    this.animAttr.needsUpdate = true;
    this.updateArmyHUD();
  }

  updateArmyHUD() {
    const sc = document.getElementById('hud-saxon-count');
    const nc = document.getElementById('hud-norman-count');
    const bar = document.getElementById('hud-balance-saxon');
    if (sc) sc.textContent = this.saxonAlive.toLocaleString('ru-RU');
    if (nc) nc.textContent = this.normanAlive.toLocaleString('ru-RU');
    if (bar) {
      const pct = (this.saxonAlive / Math.max(1, this.saxonAlive + this.normanAlive)) * 100;
      bar.style.width = `${pct.toFixed(1)}%`;
    }
  }

  cycleCameraMode() {
    const order = ['third', 'first', 'free'];
    const labels = { third: '🎥 3-е лицо', first: '👁 1-е лицо', free: '🦅 Обзор' };
    this.cameraMode = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    if (this.playerChar) this.playerChar.root.visible = this.cameraMode !== 'first';
    if (this.cameraMode === 'free') {
      this.camera.position.set(this.playerPos.x + 12, this.playerPos.y + 38, this.playerPos.z + 58);
      this.camPitch = 0.45;
    }
    return labels[this.cameraMode];
  }

  bindInputs() {
    const dom = this.renderer.domElement;
    const on = (target, ev, fn, opts) => {
      target.addEventListener(ev, fn, opts);
      this._boundListeners.push({ target, ev, fn, opts });
    };

    on(window, 'keydown', (e) => {
      this.keys.add(e.code);
      if (e.code === 'Space') { e.preventDefault(); this.performPlayerAttack(); }
      else if (e.code === 'KeyE') this.isBlocking = true;
      else if (e.code === 'Digit1') this.setPhase(0);
      else if (e.code === 'Digit2') this.setPhase(1);
      else if (e.code === 'Digit3') this.setPhase(2);
      else if (e.code === 'Digit4') this.setPhase(3);
      else if (e.code === 'KeyP') {
        this.paused = !this.paused;
        const btn = document.getElementById('btn-battle-pause');
        if (btn) btn.textContent = this.paused ? '▶ Продолжить' : '⏸ Пауза';
      }
    });

    on(window, 'keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyE') this.isBlocking = false;
    });

    on(dom, 'mousedown', (e) => {
      if (e.button === 0) {
        this.isDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this.performPlayerAttack();
      } else if (e.button === 2) {
        this.isBlocking = true;
      }
    });
    on(window, 'mouseup', (e) => {
      if (e.button === 0) this.isDragging = false;
      if (e.button === 2) this.isBlocking = false;
    });
    on(dom, 'contextmenu', (e) => e.preventDefault());

    on(window, 'mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      this.camYaw -= dx * 0.0042;
      this.camPitch = Math.max(-0.25, Math.min(1.2, this.camPitch + dy * 0.0036));
    });

    on(dom, 'wheel', (e) => {
      this.camDistance = Math.max(3.2, Math.min(22, this.camDistance + e.deltaY * 0.01));
    }, { passive: true });
  }

  performPlayerAttack() {
    if (this.attackCooldown > 0 || this.playerStamina < 14 || this.cameraMode === 'free') return;
    this.attackCooldown = 0.46;
    this.playerStamina = Math.max(0, this.playerStamina - 16);
    this.playerChar?.play('attack-melee-right');

    const forward = new THREE.Vector3(Math.sin(this.playerRotY), 0, Math.cos(this.playerRotY));
    const enemyFaction = this.role === 'saxon' ? 1 : 0;
    let hits = 0;

    for (const actor of this.humanActors) {
      if (actor.isCommander || !actor.alive || actor.faction !== enemyFaction) continue;
      const dx = actor.root.position.x - this.playerPos.x;
      const dz = actor.root.position.z - this.playerPos.z;
      if (dx * dx + dz * dz < 16) {
        actor.hp -= 45;
        if (actor.hp <= 0) {
          actor.alive = false;
          actor.play('die');
          hits++;
        }
        this.spawnSparkBurst(actor.root.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
      }
    }

    const anim = this.animAttr.array;
    const startIdx = enemyFaction === 0 ? 0 : SAXON_COUNT;
    const endIdx = enemyFaction === 0 ? SAXON_COUNT : TOTAL_SOLDIERS;
    for (let i = startIdx; i < endIdx; i++) {
      if (this.state[i] === 3) continue;
      const dx = this.posX[i] - this.playerPos.x;
      const dz = this.posZ[i] - this.playerPos.z;
      if (dx * dx + dz * dz < 14) {
        const dot = dx * forward.x + dz * forward.z;
        if (dot > -0.5) {
          this.state[i] = 3;
          anim[i * 4 + 1] = 3;
          if (enemyFaction === 0) this.saxonAlive = Math.max(0, this.saxonAlive - 1);
          else this.normanAlive = Math.max(0, this.normanAlive - 1);
          hits++;
          if (hits >= 3) break;
        }
      }
    }

    if (hits > 0) {
      this.playerKills += hits;
      this.animAttr.needsUpdate = true;
      this.updateArmyHUD();
      const kEl = document.getElementById('hud-kills');
      if (kEl) kEl.textContent = `⚔ Побеждено: ${this.playerKills}`;
      this.spawnSparkBurst(this.playerPos.clone().addScaledVector(forward, 1.5).add(new THREE.Vector3(0, 1.3, 0)));
      audioEngine.playSwordSwing(true);
    } else {
      audioEngine.playSwordSwing(false);
    }
  }

  update(dt) {
    const safeDt = Math.min(dt, 0.05);
    this.clockTime += safeDt;
    this.crowdMat.uniforms.uTime.value = this.clockTime;

    if (!this.paused) {
      this.phaseElapsed += safeDt;
      if (this.phaseElapsed > BATTLE_PHASES[this.phaseIndex].duration && this.phaseIndex < BATTLE_PHASES.length - 1) {
        this.setPhase(this.phaseIndex + 1, true);
      }
      this.updateCrowdSimulation(safeDt);
      this.updateCavalry(safeDt);
      this.updateArrows(safeDt);
      this.updateCommandersAndFrontline(safeDt);
    }

    this.updatePlayer(safeDt);
    this.updateSparks(safeDt);
    this.updateCamera();

    this.sunLight.target.position.copy(this.playerPos);
    const sDir = this.terrainMat.uniforms.uSunDir.value;
    this.sunLight.position.copy(this.playerPos).addScaledVector(sDir, 100);

    if (++this._frameCounter % 4 === 0) this.renderMinimap();
    this.renderer.render(this.scene, this.camera);
  }

  updateCrowdSimulation(dt) {
    const phase = this.phaseIndex;
    const batchSize = 4000;
    const start = (this._frameCounter % 4) * batchSize;
    const end = Math.min(TOTAL_SOLDIERS, start + batchSize);
    const stepDt = dt * 4;
    const anim = this.animAttr.array;

    for (let i = start; i < end; i++) {
      if (this.state[i] === 3) continue;
      const isSaxon = i < SAXON_COUNT;
      const div = this.division[i];
      let targetZ = this.homeZ[i];
      let targetX = this.homeX[i];

      if (isSaxon) {
        if (phase === 1 && div === 0 && i % 3 !== 0) targetZ = this.homeZ[i] + 34;
        else if (phase === 2) {
          if (div !== 1 && i % 4 === 0) targetZ = this.homeZ[i] + 18;
          else targetX = this.homeX[i] * 0.85;
        } else if (phase === 3) {
          targetX = this.homeX[i] * 0.56;
          targetZ = -39 + (this.homeZ[i] + 39) * 0.65;
        }
      } else {
        if (phase === 0) targetZ = this.homeZ[i] - 58;
        else if (phase === 1) targetZ = div === 0 ? this.homeZ[i] + 18 : this.homeZ[i] - 64;
        else if (phase === 2) {
          const wave = Math.sin(this.clockTime * 0.35 + div * 1.4);
          targetZ = this.homeZ[i] - 62 + (wave > 0.2 ? 22 : -4);
        } else {
          targetX = this.homeX[i] * 0.65;
          targetZ = this.homeZ[i] - 78;
        }
      }

      const dx = targetX - this.posX[i];
      const dz = targetZ - this.posZ[i];
      const dist = Math.hypot(dx, dz);

      if (dist > 1.4) {
        const spd = (3.4 + this.speedMod[i] * 2.2) * stepDt;
        const move = Math.min(dist, spd);
        this.posX[i] += (dx / dist) * move;
        this.posZ[i] += (dz / dist) * move;
        this.rotY[i] = Math.atan2(dx, dz);
        this.state[i] = 1;
      } else {
        const inClash = this.posZ[i] > -38 && this.posZ[i] < 4;
        this.state[i] = inClash ? 2 : 0;
        this.rotY[i] = isSaxon ? 0 : Math.PI;
        if (inClash && Math.random() < 0.00055 * (phase + 1)) {
          this.state[i] = 3;
          if (isSaxon) this.saxonAlive = Math.max(120, this.saxonAlive - 1);
          else this.normanAlive = Math.max(200, this.normanAlive - 1);
        }
      }

      anim[i * 4 + 1] = this.state[i];
    }

    this.animAttr.needsUpdate = true;
    this.syncCrowdMatrices(start, end);
    if (this._frameCounter % 16 === 0) this.updateArmyHUD();
  }

  syncCrowdMatrices(start, end) {
    const dummy = this._dummy;
    const anim = this.animAttr.array;
    for (let i = start; i < end; i++) {
      const x = this.posX[i];
      const z = this.posZ[i];
      const s = anim[i * 4 + 3];
      dummy.position.set(x, getSenlacHeight(x, z), z);
      dummy.rotation.set(0, this.rotY[i], 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      this.crowdMesh.setMatrixAt(i, dummy.matrix);
    }
    this.crowdMesh.instanceMatrix.needsUpdate = true;
  }

  updateCavalry(dt) {
    if (!this.cavalryMesh) return;
    const dummy = this._dummy;
    const phase = this.phaseIndex;
    const horseScale = 1.92 / 182.3;
    for (let i = 0; i < CAVALRY_HORSES; i++) {
      const cycle = Math.sin(this.clockTime * 0.42 + i * 0.13);
      let targetZ;
      if (phase === 0) targetZ = this.cavHomeZ[i] - 32;
      else if (phase === 1) targetZ = i < 32 ? -6 : this.cavHomeZ[i] - 48;
      else if (phase === 2) targetZ = -10 + cycle * 28;
      else targetZ = -26 + (i % 6) * 3;

      const dz = targetZ - this.cavZ[i];
      const move = Math.sign(dz) * Math.min(Math.abs(dz), 11.5 * dt);
      this.cavZ[i] += move;
      this.cavRotY[i] = move <= 0 ? Math.PI : 0;

      const x = this.cavX[i];
      const z = this.cavZ[i];
      const y = getSenlacHeight(x, z) + Math.abs(Math.sin(this.clockTime * 8.5 + i)) * 0.16;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, this.cavRotY[i], 0);
      dummy.scale.setScalar(horseScale);
      dummy.updateMatrix();
      this.cavalryMesh.setMatrixAt(i, dummy.matrix);
    }
    this.cavalryMesh.instanceMatrix.needsUpdate = true;
  }

  updateArrows(dt) {
    const dummy = this._dummy;
    const highAngleBoost = this.phaseIndex === 3 ? 1.85 : 1.0;
    for (let i = 0; i < ARROW_COUNT; i++) {
      const a = this.arrowData[i];
      a.t += dt / a.duration;
      if (a.t >= 1) { this.arrowData[i] = this.createArrowFlight(0); continue; }
      const t = a.t;
      const x = THREE.MathUtils.lerp(a.startX, a.endX, t);
      const z = THREE.MathUtils.lerp(a.startZ, a.endZ, t);
      const y = THREE.MathUtils.lerp(a.startY, a.endY, t) + 4 * a.arcHeight * highAngleBoost * t * (1 - t);
      const nt = Math.min(1, t + 0.02);
      const nx = THREE.MathUtils.lerp(a.startX, a.endX, nt);
      const nz = THREE.MathUtils.lerp(a.startZ, a.endZ, nt);
      const ny = THREE.MathUtils.lerp(a.startY, a.endY, nt) + 4 * a.arcHeight * highAngleBoost * nt * (1 - nt);

      dummy.position.set(x, y, z);
      dummy.lookAt(nx, ny, nz);
      dummy.scale.setScalar(1.1);
      dummy.updateMatrix();
      this.arrowMesh.setMatrixAt(i, dummy.matrix);
    }
    this.arrowMesh.instanceMatrix.needsUpdate = true;
  }

  updateCommandersAndFrontline(dt) {
    for (const m of this.horseMixers) m.update(dt);

    if (this.commanders.william) {
      const w = this.commanders.william.group;
      const targetX = this.phaseIndex === 1 ? -68 + Math.sin(this.clockTime * 0.5) * 24 : Math.sin(this.clockTime * 0.25) * 28;
      const targetZ = this.phaseIndex === 3 ? -12 : this.phaseIndex === 1 ? 26 : 36;
      const dx = targetX - w.position.x;
      const dz = targetZ - w.position.z;
      w.position.x += dx * dt * 0.55;
      w.position.z += dz * dt * 0.55;
      w.position.y = getSenlacHeight(w.position.x, w.position.z);
      if (Math.hypot(dx, dz) > 0.2) w.rotation.y = Math.atan2(dx, dz);
    }

    for (const actor of this.humanActors) {
      actor.update?.(dt);
      if (!actor.isCommander && actor.alive) {
        const targetZ = actor.faction === 0 ? -17 + Math.sin(this.clockTime + actor.swingOffset) * 1.8 : -13 + Math.cos(this.clockTime + actor.swingOffset) * 1.8;
        actor.root.position.z = THREE.MathUtils.lerp(actor.root.position.z, targetZ, dt * 0.8);
        actor.root.position.y = getSenlacHeight(actor.root.position.x, actor.root.position.z);
      }
    }
  }

  updatePlayer(dt) {
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    this.playerStamina = Math.min(100, this.playerStamina + (this.isBlocking ? 6 : 22) * dt);

    const stamEl = document.getElementById('hud-stam-fill');
    if (stamEl) stamEl.style.width = `${this.playerStamina.toFixed(0)}%`;
    const hpEl = document.getElementById('hud-hp-fill');
    if (hpEl) hpEl.style.width = `${this.playerHp.toFixed(0)}%`;

    if (this.cameraMode === 'free') {
      const flySpeed = (this.keys.has('ShiftLeft') ? 65 : 28) * dt;
      const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
      if (this.keys.has('KeyW')) this.camera.position.addScaledVector(forward, flySpeed);
      if (this.keys.has('KeyS')) this.camera.position.addScaledVector(forward, -flySpeed);
      if (this.keys.has('KeyD')) this.camera.position.addScaledVector(right, flySpeed);
      if (this.keys.has('KeyA')) this.camera.position.addScaledVector(right, -flySpeed);
      if (this.keys.has('KeyQ')) this.camera.position.y -= flySpeed * 0.65;
      if (this.keys.has('KeyE')) this.camera.position.y += flySpeed * 0.65;
      const minY = getSenlacHeight(this.camera.position.x, this.camera.position.z) + 2.5;
      this.camera.position.y = Math.max(minY, Math.min(180, this.camera.position.y));
      return;
    }

    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('KeyW')) moveZ += 1;
    if (this.keys.has('KeyS')) moveZ -= 1;
    if (this.keys.has('KeyA')) moveX += 1;
    if (this.keys.has('KeyD')) moveX -= 1;

    const moving = moveX !== 0 || moveZ !== 0;
    const sprinting = moving && this.keys.has('ShiftLeft') && this.playerStamina > 5 && !this.isBlocking;
    const speed = this.isBlocking ? 3.8 : sprinting ? 10.5 : 6.2;

    if (moving) {
      if (sprinting) this.playerStamina = Math.max(0, this.playerStamina - 14 * dt);
      const worldAngle = this.camYaw + Math.atan2(moveX, moveZ);
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x + Math.sin(worldAngle) * speed * dt, -210, 210);
      this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z + Math.cos(worldAngle) * speed * dt, -100, 145);

      let diff = worldAngle - this.playerRotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerRotY += diff * Math.min(1, dt * 11);
    }

    this.playerPos.y = getSenlacHeight(this.playerPos.x, this.playerPos.z);

    if (this.playerChar) {
      this.playerChar.root.position.copy(this.playerPos);
      this.playerChar.root.rotation.y = this.playerRotY;
      if (this.isBlocking) this.playerChar.play('holding-left');
      else if (sprinting) this.playerChar.play('sprint');
      else if (moving) this.playerChar.play('walk');
      else this.playerChar.play('idle');
      this.playerChar.update(dt);
    }
  }

  updateSparks(dt) {
    const dummy = this._dummy;
    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      if (s.life > 0) {
        s.life -= dt;
        s.vel.y -= 15 * dt;
        s.pos.addScaledVector(s.vel, dt);
        dummy.position.copy(s.pos);
        dummy.scale.setScalar(Math.max(0.01, s.life * 2.0));
      } else {
        dummy.position.set(0, -100, 0);
        dummy.scale.setScalar(0.001);
      }
      dummy.updateMatrix();
      this.sparkMesh.setMatrixAt(i, dummy.matrix);
    }
    this.sparkMesh.instanceMatrix.needsUpdate = true;
  }

  updateCamera(snap = false) {
    if (this.cameraMode === 'free') {
      const lookDir = new THREE.Vector3(
        -Math.sin(this.camYaw) * Math.cos(this.camPitch),
        -Math.sin(this.camPitch),
        -Math.cos(this.camYaw) * Math.cos(this.camPitch)
      );
      this.camera.lookAt(this.camera.position.clone().add(lookDir));
      return;
    }
    if (this.cameraMode === 'first') {
      const eye = this.playerPos.clone().add(new THREE.Vector3(0, 1.66, 0));
      this.camera.position.copy(eye);
      this.camera.lookAt(
        eye.clone().add(
          new THREE.Vector3(
            Math.sin(this.camYaw) * Math.cos(this.camPitch),
            -Math.sin(this.camPitch),
            Math.cos(this.camYaw) * Math.cos(this.camPitch)
          )
        )
      );
      return;
    }

    const target = this.playerPos.clone().add(new THREE.Vector3(0, 1.55, 0));
    const offset = new THREE.Vector3(
      -Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDistance,
      Math.sin(this.camPitch) * this.camDistance + 1.05,
      -Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDistance
    );
    const desired = target.clone().add(offset);
    desired.y = Math.max(desired.y, getSenlacHeight(desired.x, desired.z) + 0.9);
    if (snap) this.camera.position.copy(desired);
    else this.camera.position.lerp(desired, 0.22);
    this.camera.position.y = Math.max(this.camera.position.y, getSenlacHeight(this.camera.position.x, this.camera.position.z) + 0.9);
    this.camera.lookAt(target);
  }

  renderMinimap() {
    if (!this.minimapCtx) return;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    ctx.fillStyle = '#0d141b';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.31);
    ctx.lineTo(w, h * 0.31);
    ctx.stroke();

    // Prime stride 19 avoids column-width aliasing -> solid realistic army bands!
    for (let i = 0; i < TOTAL_SOLDIERS; i += 19) {
      if (this.state[i] === 3) continue;
      const mx = ((this.posX[i] + 220) / 440) * w;
      const my = ((this.posZ[i] + 105) / 250) * h;
      ctx.fillStyle = i < SAXON_COUNT ? '#fb923c' : '#60a5fa';
      ctx.fillRect(mx, my, 2, 2);
    }

    const px = ((this.playerPos.x + 220) / 440) * w;
    const py = ((this.playerPos.z + 105) / 250) * h;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  getPerfSummary() {
    return `${(this.saxonAlive + this.normanAlive).toLocaleString('ru-RU')} / 16 000`;
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    for (const { target, ev, fn, opts } of this._boundListeners) target.removeEventListener(ev, fn, opts);
    this._boundListeners = [];
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
}
