import * as THREE from 'three';
import { assetLibrary } from '../assets/AssetLibrary.js';
import { audioEngine } from '../engine/AudioEngine.js';

/**
 * CONSTRUCTION OF THE LEANING TOWER OF PISA (1173–1372)
 * Piazza dei Miracoli, Pisa, Italy.
 * Photorealistic PBR + Tuscan Sunlit HDRI IBL + Carrara Marble PBR + Poly Haven Props +
 * Realistic 1.78m Anatomical Masons/Architect + Michelle.glb Citizens + Realistic Horse.glb!
 */

const CONSTRUCTION_STAGES = [
  {
    id: 0,
    year: '1173',
    tiersBuilt: 0,
    heightMeters: 4.5,
    tiltDeg: 0.0,
    title: '9 августа 1173 — Закладка фундамента (Бонанно Пизано)',
    description:
      'Каменщики роют неглубокий 3-метровый кольцевой котлован на Пьяцца-дей-Мираколи и выкладывают цоколь из белого каррарского и сан-джулианского мрамора на мягком аллювиальном грунте.',
    source: 'Хроника Пизы: «В лето 1173, в пятый день до августовских ид, заложено основание колокольни собора Святой Марии».',
    workersActive: true,
    curvedUpper: false,
  },
  {
    id: 1,
    year: '1175',
    tiersBuilt: 2,
    heightMeters: 16.5,
    tiltDeg: 0.35,
    title: '1175 — Первый пояс и подъём мраморных колонн',
    description:
      'Вокруг цилиндрического ствола вырастают многоярусные деревянные леса и ступальный кран. Повозки подвозят резные колонны и блоки из каменоломен Монте-Пизано. Вы можете пройти пешком прямо по пандусу лесов!',
    source: 'Архив Opera della Primaziale Pisana: контракты на доставку мраморных колонн для галерей.',
    workersActive: true,
    curvedUpper: false,
  },
  {
    id: 2,
    year: '1178',
    tiersBuilt: 3,
    heightMeters: 23.0,
    tiltDeg: 1.65,
    title: '1178 — Драма 3-го яруса: башня начинает крениться!',
    description:
      'На 3-м ярусе отвес мастера фиксирует тревожный крен на юго-восток (1.65°): мягкая южная глина проседает под весом камня. Войны Пизы останавливают стройку на 94 года — и эта пауза спасает башню от падения!',
    source: 'Комиссия М. Ямиолковского (1990): столетняя пауза дала мягкому грунту уплотниться под весом 3 ярусов.',
    workersActive: false,
    curvedUpper: false,
  },
  {
    id: 3,
    year: '1272',
    tiersBuilt: 6,
    heightMeters: 43.0,
    tiltDeg: 3.15,
    title: '1272–1278 — Компенсационный изгиб (Джованни ди Симоне)',
    description:
      'Джованни ди Симоне возобновляет стройку и делает колонны южной стороны чуть выше северной, создавая знаменитый лёгкий «банановый изгиб», но дополнительная масса усиливает наклон до 3.15°.',
    source: 'Джорджо Вазари и лазерное сканирование: ось верхних ярусов 4–7 намеренно отклонена к северу.',
    workersActive: true,
    curvedUpper: true,
  },
  {
    id: 4,
    year: '1372',
    tiersBuilt: 8,
    heightMeters: 56.0,
    tiltDeg: 3.97,
    title: '1372 — Завершение звонницы и 7 колоколов (Томмазо Пизано)',
    description:
      'Спустя почти 200 лет Томмазо ди Андреа Пизано завершает 8-й ярус — открытую звонницу с 7 бронзовыми колоколами, настроенными на 7 нот гаммы.',
    source: 'Итоговые параметры: 55.86 м по низкой стороне, 56.67 м по высокой, 294 ступени.',
    workersActive: false,
    curvedUpper: true,
  },
];

const HOTSPOTS = [
  {
    id: 'foundation',
    title: '1. Фундамент (3 м) и глина',
    pos: new THREE.Vector3(10.5, 0.2, 10.5),
    lookAt: new THREE.Vector3(0, 1.4, 0),
    info: 'Фундамент уходит всего на 3 м при диаметре 15.5 м. Включите «🪨 Разрез грунта», чтобы увидеть слой мягкой морской глины с южной стороны!',
  },
  {
    id: 'crane',
    title: '2. Средневековый кран-колесо',
    pos: new THREE.Vector3(-15.0, 0.2, 12.0),
    lookAt: new THREE.Vector3(-10.5, 10.0, 5.0),
    info: 'Мраморные блоки массой до 1.5 тонн поднимали деревянными ступальными кранами: двое рабочих шагали внутри колеса, вращая ворот.',
  },
  {
    id: 'scaffold',
    title: '3. Прогулка по лесам (вверх)',
    pos: new THREE.Vector3(10.5, 7.6, -2.5),
    lookAt: new THREE.Vector3(0, 9.0, 0),
    info: 'Вы на деревянных лесах прямо напротив романской мраморной колоннады. Продолжайте идти по спиральному пандусу!',
  },
  {
    id: 'plumb',
    title: '4. Отвес крена (1178 г.)',
    pos: new THREE.Vector3(4.5, 0.2, 16.5),
    lookAt: new THREE.Vector3(1.5, 12.0, 6.0),
    info: 'Отвес, спущенный с верхнего яруса, наглядно фиксирует смещение оси башни на юго-восток при переключении этапов 1173–1372 гг.',
  },
  {
    id: 'yard',
    title: '5. Мастерская каменотёсов',
    pos: new THREE.Vector3(-21, 0.2, 22),
    lookAt: new THREE.Vector3(-16, 1.5, 17),
    info: 'Реалистичные PBR-пропсы Poly Haven (бочки, ящики, стол архитектора, ведро, фонарь), анатомические рабочие и упряжные лошади переиспользуются из общей базы проекта.',
  },
  {
    id: 'duomo',
    title: '6. Собор Дуомо и Баптистерий',
    pos: new THREE.Vector3(-26, 0.2, -16),
    lookAt: new THREE.Vector3(-48, 12, -14),
    info: 'Колокольня возводилась как часть единого беломраморного ансамбля Площади Чудес рядом с Пизанским собором (1063 г.) и Баптистерием (1152 г.).',
  },
];

export class TowerOfPisaScene {
  constructor(renderer) {
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.2, 900);

    this.stageIndex = 1;
    this.currentTiltRad = THREE.MathUtils.degToRad(CONSTRUCTION_STAGES[1].tiltDeg);
    this.targetTiltRad = this.currentTiltRad;
    this.xraySubsoil = false;
    this.clockTime = 0;

    this.cameraMode = 'third';
    this.playerPos = new THREE.Vector3(18, 0, 26);
    this.playerRotY = Math.atan2(-18, -26);
    this.camYaw = this.playerRotY;
    this.camPitch = 0.05;
    this.camDistance = 7.4;
    this.playerChar = null;

    this.keys = new Set();
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };

    this.workers = [];
    this.horses = [];
    this.bells = [];
    this.cranePivot = null;
    this.craneWheel = null;
    this.craneLoad = null;
    this.plumbLine = null;
    this.plumbBob = null;
    this.subsoilGroup = null;
    this.scaffoldGroup = null;
    this.towerTiltPivot = null;
    this.towerTiers = [];
    this.stoneTapTimer = 0;
    this._boundListeners = [];
  }

  static getRequiredAssets() {
    return {
      models: [
        'soldierRigged', 'soldierAnim', 'knightAnim', 'horse',
        'castleDoor', 'gothicStatue', 'fort', 'treeReal', 'fern',
        'boulder', 'rock', 'firePit', 'bench', 'crate2', 'barrels', 'bucket2', 'table', 'lantern',
      ],
      textures: [
        { key: 'grass', rx: 28, ry: 28 },
        { key: 'cobble', rx: 14, ry: 14 },
        { key: 'marble', rx: 4, ry: 2 },
        { key: 'wood', rx: 2, ry: 2 },
        { key: 'linen', rx: 2, ry: 2 },
      ],
      hdri: 'pisa',
    };
  }

  async init() {
    assetLibrary.resetUsageStats();
    await this.setupLightsAndHDRI();
    await this.buildPiazzaGround();
    this.buildSubsoilCutaway();
    await this.buildLeaningTower();
    await this.buildScaffoldingAndCrane();
    await this.buildDuomoAndBaptistery();
    await this.buildConstructionYardProps();
    this.spawnWorkersAndCitizens();
    this.spawnPlayerExplorer();
    this.setupHUD();
    this.bindInputs();
    this.setStage(1);
  }

  async setupLightsAndHDRI() {
    this.scene.fog = new THREE.FogExp2(0xd5e2ec, 0.0022);
    await assetLibrary.applyHDRI(this.renderer, this.scene, 'pisa', {
      setBackground: true,
      backgroundBlurriness: 0.02,
      envIntensity: 1.05,
    });

    const hemi = new THREE.HemisphereLight(0xe4f1ff, 0x6b6047, 0.55);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff4da, 2.3);
    this.sunLight.position.set(55, 82, 42);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 210;
    const d = 58;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
  }

  async buildPiazzaGround() {
    // Real Poly Haven 1K PBR Grass Lawn of Piazza dei Miracoli
    const lawnMat = await assetLibrary.createPbrMaterial('grass', { repeatX: 34, repeatY: 34, color: 0xb5c99a, roughness: 0.94 });
    const lawn = new THREE.Mesh(new THREE.CircleGeometry(240, 48), lawnMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.receiveShadow = true;
    this.scene.add(lawn);

    // Real Poly Haven 1K PBR Cobblestone Plaza around the Tower
    const cobbleMat = await assetLibrary.createPbrMaterial('cobble', { repeatX: 14, repeatY: 14, color: 0xe6decb, roughness: 0.88 });
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(27, 48), cobbleMat);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.03;
    plaza.receiveShadow = true;
    this.scene.add(plaza);

    const path = new THREE.Mesh(new THREE.PlaneGeometry(58, 9), cobbleMat);
    path.rotation.x = -Math.PI / 2;
    path.position.set(-28, 0.04, -5);
    path.receiveShadow = true;
    this.scene.add(path);

    const mudMat = await assetLibrary.createPbrMaterial('mud', { repeatX: 8, repeatY: 8, color: 0xbca98e, roughness: 0.95 });
    const trenchRim = new THREE.Mesh(new THREE.RingGeometry(8.1, 10.6, 36), mudMat);
    trenchRim.rotation.x = -Math.PI / 2;
    trenchRim.position.y = 0.06;
    trenchRim.receiveShadow = true;
    this.scene.add(trenchRim);
  }

  buildSubsoilCutaway() {
    this.subsoilGroup = new THREE.Group();
    this.subsoilGroup.visible = false;

    const northFirm = new THREE.Mesh(
      new THREE.BoxGeometry(26, 6.5, 13),
      new THREE.MeshStandardMaterial({ color: 0xb6996a, roughness: 0.9, transparent: true, opacity: 0.86 })
    );
    northFirm.position.set(0, -3.5, -6.5);
    this.subsoilGroup.add(northFirm);

    const southClay = new THREE.Mesh(
      new THREE.BoxGeometry(26, 6.5, 13),
      new THREE.MeshStandardMaterial({ color: 0x3b6778, roughness: 0.72, transparent: true, opacity: 0.88 })
    );
    southClay.position.set(0, -3.5, 6.5);
    this.subsoilGroup.add(southClay);

    const foundationRing = new THREE.Mesh(
      new THREE.CylinderGeometry(8.2, 8.6, 3.0, 28),
      new THREE.MeshStandardMaterial({ color: 0xd9d2c3, roughness: 0.84 })
    );
    foundationRing.position.y = -1.45;
    this.subsoilGroup.add(foundationRing);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(9.6, 0.16, 8, 36, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.25;
    this.subsoilGroup.add(glowRing);

    this.scene.add(this.subsoilGroup);
  }

  async buildLeaningTower() {
    this.towerTiltPivot = new THREE.Group();
    this.scene.add(this.towerTiltPivot);

    // Real Poly Haven 1K PBR Carrara Marble (albedo + normal + roughness!)
    const marbleLight = await assetLibrary.createPbrMaterial('marble', { repeatX: 4, repeatY: 2, color: 0xf4efe4, roughness: 0.45, metalness: 0.04, normalScale: 0.8 });
    const marbleCream = await assetLibrary.createPbrMaterial('marble', { repeatX: 5, repeatY: 2, color: 0xe3d8c4, roughness: 0.56, metalness: 0.04, normalScale: 0.9 });
    const marbleDark = await assetLibrary.createPbrMaterial('cobble', { repeatX: 6, repeatY: 2, color: 0xc9bfb0, roughness: 0.74 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x7a5c32, metalness: 0.85, roughness: 0.3 });

    const baseDrum = new THREE.Mesh(new THREE.CylinderGeometry(8.05, 8.35, 1.5, 32), marbleDark);
    baseDrum.position.y = 0.75;
    baseDrum.castShadow = true;
    baseDrum.receiveShadow = true;
    this.towerTiltPivot.add(baseDrum);

    const tierRadius = 7.45;
    const tierHeights = [7.6, 5.7, 5.7, 5.7, 5.7, 5.7, 5.7, 7.2];
    let currentY = 1.5;

    for (let t = 0; t < 8; t++) {
      const tierGroup = new THREE.Group();
      tierGroup.position.y = currentY;
      const h = tierHeights[t];
      const isGround = t === 0;
      const isBelfry = t === 7;
      const r = isBelfry ? 5.65 : tierRadius;

      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(r - (isGround ? 0.25 : 1.05), r - (isGround ? 0.15 : 1.05), h, 28),
        isGround ? marbleLight : marbleCream
      );
      core.position.y = h * 0.5;
      core.castShadow = true;
      core.receiveShadow = true;
      tierGroup.add(core);

      const bandTop = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.16, r + 0.1, 0.58, 32), marbleLight);
      bandTop.position.y = h - 0.29;
      bandTop.castShadow = true;
      tierGroup.add(bandTop);

      const bandMid = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.08, r + 0.08, 0.24, 32), marbleDark);
      bandMid.position.y = 0.12;
      tierGroup.add(bandMid);

      const colCount = isGround ? 15 : isBelfry ? 12 : 30;
      const colGeo = new THREE.CylinderGeometry(isBelfry ? 0.24 : 0.16, isBelfry ? 0.27 : 0.18, h - 1.15, 10);
      const capGeo = new THREE.BoxGeometry(0.46, 0.34, 0.46);
      const colMesh = new THREE.InstancedMesh(colGeo, marbleLight, colCount);
      const capMesh = new THREE.InstancedMesh(capGeo, marbleCream, colCount);
      colMesh.castShadow = true;
      colMesh.receiveShadow = true;

      const dummy = new THREE.Object3D();
      for (let c = 0; c < colCount; c++) {
        const ang = (c / colCount) * Math.PI * 2;
        const cx = Math.cos(ang) * (r - 0.12);
        const cz = Math.sin(ang) * (r - 0.12);
        dummy.position.set(cx, h * 0.47, cz);
        dummy.rotation.set(0, -ang, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        colMesh.setMatrixAt(c, dummy.matrix);

        dummy.position.set(cx, h - 0.72, cz);
        dummy.updateMatrix();
        capMesh.setMatrixAt(c, dummy.matrix);
      }
      colMesh.instanceMatrix.needsUpdate = true;
      capMesh.instanceMatrix.needsUpdate = true;
      tierGroup.add(colMesh, capMesh);

      if (isGround) {
        // Real Photorealistic Poly Haven Medieval Oak & Iron Castle Door (`large_castle_door.glb`)!
        const portal = assetLibrary.spawnProp('castleDoor', { height: 4.3, castShadow: false });
        portal.position.set(0, 0, r - 0.15);
        tierGroup.add(portal);
      }

      if (isBelfry) {
        const parapet = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.35, r + 0.25, 0.7, 28, 1, true), marbleLight);
        parapet.position.y = h + 0.3;
        tierGroup.add(parapet);
        for (let b = 0; b < 7; b++) {
          const ang = (b / 7) * Math.PI * 2;
          const bell = new THREE.Mesh(new THREE.ConeGeometry(0.46 + (b === 0 ? 0.18 : 0), 0.95, 12), bronzeMat);
          bell.position.set(Math.cos(ang) * (r - 0.7), h * 0.56, Math.sin(ang) * (r - 0.7));
          tierGroup.add(bell);
          this.bells.push({ mesh: bell, phase: b * 0.9 });
        }
      }

      this.towerTiers.push({ group: tierGroup, baseY: currentY, height: h });
      this.towerTiltPivot.add(tierGroup);
      currentY += h;
    }

    const plumbGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -18, 0)]);
    this.plumbLine = new THREE.Line(plumbGeo, new THREE.LineBasicMaterial({ color: 0xf97316 }));
    this.plumbBob = new THREE.Mesh(
      new THREE.ConeGeometry(0.3, 0.8, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x5c2105, roughness: 0.35 })
    );
    this.plumbBob.rotation.x = Math.PI;
    this.scene.add(this.plumbLine, this.plumbBob);
  }

  async buildScaffoldingAndCrane() {
    this.scaffoldGroup = new THREE.Group();
    this.scene.add(this.scaffoldGroup);

    const woodMat = await assetLibrary.createPbrMaterial('wood', { repeatX: 2, repeatY: 2, color: 0xb8966e, roughness: 0.88 });
    const marbleMat = await assetLibrary.createPbrMaterial('marble', { repeatX: 1, repeatY: 1, color: 0xf4efe4, roughness: 0.48 });

    // Walkable spiral wooden ramp around the tower (Instanced for ultra-low draw calls!)
    this.rampSegments = [];
    const rampSteps = 28;
    const rampRadius = 10.6;
    const plankGeo = new THREE.BoxGeometry(2.3, 0.16, 2.2);
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.13, 1.0, 8);
    const plankIM = new THREE.InstancedMesh(plankGeo, woodMat, rampSteps);
    const poleIM = new THREE.InstancedMesh(poleGeo, woodMat, Math.ceil(rampSteps / 2));
    plankIM.castShadow = true;
    plankIM.receiveShadow = true;
    poleIM.castShadow = true;

    const dummy = new THREE.Object3D();
    let poleIdx = 0;
    for (let i = 0; i < rampSteps; i++) {
      const t = i / (rampSteps - 1);
      const ang = 0.6 + t * Math.PI * 1.45;
      const y = 0.22 + t * 8.4;
      const x = Math.cos(ang) * rampRadius;
      const z = Math.sin(ang) * rampRadius;

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, -ang, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      plankIM.setMatrixAt(i, dummy.matrix);
      this.rampSegments.push({ x, y, z, radius: 2.3 });

      if (i % 2 === 0 && poleIdx < poleIM.count) {
        const h = y + 1.8;
        dummy.position.set(Math.cos(ang) * (rampRadius + 1.05), h * 0.5, Math.sin(ang) * (rampRadius + 1.05));
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        poleIM.setMatrixAt(poleIdx++, dummy.matrix);
      }
    }
    plankIM.instanceMatrix.needsUpdate = true;
    poleIM.instanceMatrix.needsUpdate = true;
    this.scaffoldGroup.add(plankIM, poleIM);

    // Medieval Timber Treadwheel Crane (PBR Wood + Hoisted Carrara Marble Block!)
    const craneBase = new THREE.Group();
    craneBase.position.set(-10.5, 0, 5.2);
    this.scaffoldGroup.add(craneBase);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 18.5, 10), woodMat);
    mast.position.y = 9.25;
    mast.castShadow = true;
    craneBase.add(mast);

    this.cranePivot = new THREE.Group();
    this.cranePivot.position.y = 17.5;
    craneBase.add(this.cranePivot);

    const jib = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.38, 0.38), woodMat);
    jib.position.set(3.2, 0.6, 0);
    jib.rotation.z = 0.22;
    jib.castShadow = true;
    this.cranePivot.add(jib);

    this.craneLoad = new THREE.Group();
    this.craneLoad.position.set(7.8, -5.5, 0);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 11, 6), new THREE.MeshStandardMaterial({ color: 0xa68c63, roughness: 0.95 }));
    rope.position.y = 5.5;
    const marbleBlock = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.05, 1.25), marbleMat);
    marbleBlock.position.y = -0.5;
    marbleBlock.castShadow = true;
    this.craneLoad.add(rope, marbleBlock);
    this.cranePivot.add(this.craneLoad);

    // Large wooden treadwheel at crane base
    this.craneWheel = new THREE.Group();
    this.craneWheel.position.set(-1.35, 2.2, 0.6);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.16, 8, 22), woodMat);
    this.craneWheel.add(rim);
    for (let s = 0; s < 6; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.12, 0.16), woodMat);
      spoke.rotation.z = (s / 6) * Math.PI;
      this.craneWheel.add(spoke);
    }
    craneBase.add(this.craneWheel);
  }

  async buildDuomoAndBaptistery() {
    const marbleMat = await assetLibrary.createPbrMaterial('marble', { repeatX: 6, repeatY: 3, color: 0xeee8db, roughness: 0.55 });
    const stripeMat = await assetLibrary.createPbrMaterial('marble', { repeatX: 6, repeatY: 3, color: 0xd0c6b2, roughness: 0.65 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xa65c3e, roughness: 0.86 });

    const duomo = new THREE.Group();
    duomo.position.set(-54, 0, -14);
    const nave = new THREE.Mesh(new THREE.BoxGeometry(46, 17, 22), marbleMat);
    nave.position.y = 8.5;
    nave.receiveShadow = true;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 46, 3), roofMat);
    roof.rotation.set(0, Math.PI / 2, Math.PI / 2);
    roof.position.set(0, 20.5, 0);
    roof.scale.set(1, 1, 0.62);
    const transept = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 38), stripeMat);
    transept.position.set(6, 8, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(7.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), roofMat);
    dome.position.set(6, 16.5, 0);
    dome.scale.set(1.15, 1.3, 0.9);
    duomo.add(nave, roof, transept, dome);
    this.scene.add(duomo);

    const bap = new THREE.Group();
    bap.position.set(-108, 0, -14);
    const bapBody = new THREE.Mesh(new THREE.CylinderGeometry(15, 15.5, 20, 24), marbleMat);
    bapBody.position.y = 10;
    const bapDome = new THREE.Mesh(new THREE.ConeGeometry(15.2, 14, 24), roofMat);
    bapDome.position.y = 27;
    bap.add(bapBody, bapDome);
    this.scene.add(bap);
  }

  async buildConstructionYardProps() {
    const woodMat = await assetLibrary.createPbrMaterial('wood', { repeatX: 2, repeatY: 2, color: 0x8a6a47, roughness: 0.9 });
    const marbleMat = await assetLibrary.createPbrMaterial('marble', { repeatX: 2, repeatY: 1, color: 0xf2ece0, roughness: 0.48 });
    const linenMat = await assetLibrary.createPbrMaterial('linen', { repeatX: 3, repeatY: 3, color: 0xc9b595, roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x263f24, roughness: 0.92 });

    // Medieval Mason Workshop Canopy (PBR wood + linen)
    const canopy = new THREE.Group();
    canopy.position.set(-18, 0, 18);
    canopy.rotation.y = 0.55;
    for (const [px, pz] of [[-2.4, -1.6], [2.4, -1.6], [-2.4, 1.6], [2.4, 1.6]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 3.1, 8), woodMat);
      post.position.set(px, 1.55, pz);
      canopy.add(post);
    }
    const tarp = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 3.9), linenMat);
    tarp.position.y = 3.15;
    tarp.rotation.x = 0.12;
    canopy.add(tarp);
    this.scene.add(canopy);

    // Real Poly Haven Photorealistic Props (Gothic Statue, Fire Pit, Bench, Table, Lantern, Barrels, Crates, Buckets, Ferns!)
    const props = [
      { key: 'table', x: -18, z: 18, height: 0.95, ry: 0.55 },
      { key: 'lantern', x: -18.5, z: 18.2, yOff: 0.95, height: 0.48 },
      { key: 'barrels', x: -13.5, z: 16.5, height: 1.05 },
      { key: 'crate2', x: -11.2, z: 18.2, height: 0.72 },
      { key: 'bucket2', x: 9.8, z: 12.6, height: 0.46 },
      { key: 'table', x: 10.6, z: 12.0, height: 0.92, ry: -0.6 },
      { key: 'bench', x: 13.5, z: 14.5, height: 0.95, ry: -0.8 },
      { key: 'firePit', x: -15.5, z: 13.2, height: 0.46 },
      { key: 'gothicStatue', x: -24.5, z: -3.5, height: 3.1, ry: 1.2 },
      { key: 'barrels', x: 16.5, z: 8.5, height: 1.05 },
      { key: 'boulder', x: -24, z: 11, height: 1.75 },
      { key: 'fern', x: 24, z: 16, height: 0.68 },
      { key: 'fern', x: -23, z: 22, height: 0.72 },
    ];
    for (const p of props) {
      const obj = assetLibrary.spawnProp(p.key, { height: p.height, castShadow: false });
      obj.position.set(p.x, p.yOff || 0, p.z);
      if (p.ry) obj.rotation.y = p.ry;
      this.scene.add(obj);
    }

    // Medieval Poly Haven Stone Fort Wall bordering the north edge of Piazza dei Miracoli!
    const fortWall = assetLibrary.spawnProp('fort', { scale: 1.25, castShadow: false });
    fortWall.position.set(0, 0, -56);
    this.scene.add(fortWall);

    // Stacked Carrara Marble Columns & Wooden Carts loaded with marble blocks
    for (let i = 0; i < 6; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.6, 12), marbleMat);
      col.position.set(-22 + (i % 3) * 1.4, 0.26, 13 + Math.floor(i / 3) * 4.2);
      col.rotation.z = Math.PI / 2;
      col.castShadow = true;
      this.scene.add(col);
    }

    // Realistic Wooden Marble Carts
    for (const [cx, cz, ry] of [[-15.5, 24.5, 0.45], [20.5, 10.2, -1.1]]) {
      const cart = new THREE.Group();
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 3.1), woodMat);
      bed.position.y = 0.85;
      const block = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 1.9), marbleMat);
      block.position.y = 1.45;
      block.castShadow = true;
      cart.add(bed, block);
      for (const sx of [-1.02, 1.02]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 8, 16), woodMat);
        wheel.rotation.y = Math.PI / 2;
        wheel.position.set(sx, 0.68, 0);
        cart.add(wheel);
      }
      cart.position.set(cx, 0, cz);
      cart.rotation.y = ry;
      this.scene.add(cart);
    }

    // Real Downloaded 3D Trees ringing Piazza dei Miracoli (`tree_real.glb` tinted to deep Tuscan olive/cypress green!)
    const treeSrc = assetLibrary.extractFirstMesh('treeReal');
    if (treeSrc) {
      treeSrc.material.color.multiply(new THREE.Color(0x5b6b4c));
      treeSrc.material.roughness = 0.92;
      const cCount = 34;
      const treeIM = new THREE.InstancedMesh(treeSrc.geometry, treeSrc.material, cCount);
      assetLibrary.trackUse('treeReal', cCount);
      const dummy = new THREE.Object3D();
      let idx = 0;
      for (let i = 0; i < 40 && idx < cCount; i++) {
        const ang = (i / 40) * Math.PI * 2;
        const dist = 46 + (i % 3) * 14;
        const x = Math.cos(ang) * dist;
        const z = Math.sin(ang) * dist;
        if (x < -20 && Math.abs(z + 10) < 22) continue;
        const s = 2.0 + (i % 4) * 0.4;
        dummy.position.set(x, 2.7, z);
        dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
        dummy.scale.set(s, s * 1.25, s);
        dummy.updateMatrix();
        treeIM.setMatrixAt(idx++, dummy.matrix);
      }
      treeIM.instanceMatrix.needsUpdate = true;
      this.scene.add(treeIM);
    }
  }

  spawnWorkersAndCitizens() {
    const masonTunics = [0xb3a186, 0x8f775c, 0x7a6a58, 0x9e8c72, 0x6c7c5e];
    const citizenTunics = [0x8c342b, 0x34608c, 0x96702d, 0x684575, 0x3f704f];

    // Master Architect Bonanno Pisano — Real Rigged Human (`Soldier.glb` in crimson scholar tint)
    const bonanno = assetLibrary.spawnRiggedHuman({
      height: 1.84,
      tintColor: 0x8c2424,
      tintStrength: 0.45,
    });
    bonanno.root.position.set(8.8, 0, 12.2);
    bonanno.root.rotation.y = Math.atan2(-8.8, -12.2);
    bonanno.play('idle');
    this.scene.add(bonanno.root);
    this.workers.push({ ...bonanno, role: 'architect' });

    // 7 Real Downloaded Animated Masons & Workers (`soldier-male.glb` + `Soldier.glb`)
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const onRamp = i < 3 && this.rampSegments[i * 8 + 4];
      const pos = onRamp
        ? new THREE.Vector3(this.rampSegments[i * 8 + 4].x, this.rampSegments[i * 8 + 4].y, this.rampSegments[i * 8 + 4].z)
        : new THREE.Vector3(Math.cos(ang) * (12.8 + (i % 2) * 3.0), 0, Math.sin(ang) * (12.8 + (i % 2) * 3.0));

      const worker = i % 2 === 0
        ? assetLibrary.spawnRiggedHuman({ height: 1.78, tintColor: masonTunics[i % masonTunics.length], tintStrength: 0.42 })
        : assetLibrary.spawnAnimatedMedieval('soldierAnim', { height: 1.78, tint: masonTunics[i % masonTunics.length] });
      worker.root.position.copy(pos);
      worker.root.rotation.y = Math.atan2(-pos.x, -pos.z);
      worker.play('work');
      this.scene.add(worker.root);
      this.workers.push({ ...worker, role: 'mason', onRamp });
    }

    // 5 Strolling Pisan Citizens (Real Rigged GLB Humans walking around the Piazza!)
    for (let i = 0; i < 5; i++) {
      const orbitR = 22.5 + (i % 2) * 4.2;
      const startAng = (i / 5) * Math.PI * 2;
      const citizen = i % 2 === 0
        ? assetLibrary.spawnRiggedHuman({ height: 1.76, tintColor: citizenTunics[i % citizenTunics.length], tintStrength: 0.42 })
        : assetLibrary.spawnAnimatedMedieval('soldierAnim', { height: 1.76, tint: citizenTunics[i % citizenTunics.length] });

      citizen.root.position.set(Math.cos(startAng) * orbitR, 0, Math.sin(startAng) * orbitR);
      citizen.play('walk');
      this.scene.add(citizen.root);
      this.workers.push({
        ...citizen,
        role: 'citizen',
        orbitR,
        angle: startAng,
        speed: (0.075 + (i % 3) * 0.025) * (i % 2 === 0 ? 1 : -1),
      });
    }

    // Realistic Anatomical Draft Horses (`Horse.glb`) hitched beside marble carts!
    for (const [hx, hz, ry, col] of [[-12.8, 26.8, 0.45, 0x855936], [23.2, 8.8, -1.1, 0xa89278]]) {
      const horse = assetLibrary.spawnRealisticHorse({ heightMeters: 1.85, coatColor: col });
      horse.root.position.set(hx, 0, hz);
      horse.root.rotation.y = ry;
      horse.play(0.22);
      this.scene.add(horse.root);
      this.horses.push(horse);
    }
  }

  spawnPlayerExplorer() {
    this.playerChar = assetLibrary.spawnRiggedHuman({
      height: 1.82,
      tintColor: 0x356494,
      tintStrength: 0.35,
    });
    this.playerChar.root.position.copy(this.playerPos);
    this.playerChar.root.rotation.y = this.playerRotY;
    this.scene.add(this.playerChar.root);
    this.updateCamera(true);
  }

  setupHUD() {
    document.getElementById('hud-scene-date').textContent = '1173–1372 · ПЬЯЦЦА-ДЕЙ-МИРАКОЛИ';
    document.getElementById('hud-scene-title').textContent = 'Строительство Пизанской башни';

    document.getElementById('hud-center-slot').innerHTML = `
      <div class="pisa-tilt-chip">
        <div class="tilt-metric"><span>Год</span><strong id="pisa-year-val">1175 г.</strong></div>
        <div class="tilt-metric"><span>Высота</span><strong id="pisa-height-val">16.5 м</strong></div>
        <div class="tilt-metric"><span>Крен к ЮВ</span><strong id="pisa-tilt-val">0.35°</strong></div>
        <div class="tilt-metric"><span>Фундамент</span><strong>3.0 м (глина)</strong></div>
      </div>
    `;

    document.getElementById('hud-event-overlays').innerHTML = `
      <div class="pisa-controls-panel">
        <div class="pisa-stage-pills" id="pisa-stage-pills">
          ${CONSTRUCTION_STAGES.map(
            (s, i) => `<button class="phase-pill ${i === this.stageIndex ? 'active' : ''}" data-stage="${i}">${s.year}</button>`
          ).join('')}
        </div>
        <div class="chronicle-heading">
          <span id="pisa-stage-title">${CONSTRUCTION_STAGES[this.stageIndex].title}</span>
        </div>
        <div class="chronicle-text" id="pisa-stage-desc">${CONSTRUCTION_STAGES[this.stageIndex].description}</div>
        <div class="chronicle-source" id="pisa-stage-src">${CONSTRUCTION_STAGES[this.stageIndex].source}</div>
        <div class="pisa-actions-row">
          <button id="btn-pisa-xray" class="pisa-btn">🪨 Разрез грунта</button>
          <button id="btn-pisa-scaffold" class="pisa-btn">🪜 На строительные леса</button>
        </div>
      </div>

      <div class="hotspot-card">
        <div class="chronicle-heading" style="font-size:13px;">◎ Точки осмотра стройки</div>
        <div class="chronicle-text" id="hotspot-info" style="font-size:11.5px;">
          Ходите вокруг башни, поднимайтесь по лесам или выберите точку ниже для мгновенного осмотра.
        </div>
        <div class="hotspot-list">
          ${HOTSPOTS.map(
            (h) => `<button class="hotspot-item-btn" data-hotspot="${h.id}"><span>${h.title}</span><span>→</span></button>`
          ).join('')}
        </div>
      </div>
    `;

    document.getElementById('controls-hint').innerHTML =
      `<kbd>WASD</kbd> Ходить (можно по лесам!) · <kbd>Shift</kbd> Бег · <kbd>Мышь</kbd> Обзор · <kbd>V</kbd> Камера · <kbd>1–5</kbd> Этапы 1173–1372 · <kbd>X</kbd> Разрез грунта`;

    document.querySelectorAll('#pisa-stage-pills .phase-pill').forEach((btn) => {
      btn.addEventListener('click', () => this.setStage(Number(btn.dataset.stage)));
    });

    const xrayBtn = document.getElementById('btn-pisa-xray');
    xrayBtn.addEventListener('click', () => {
      this.toggleXray();
      xrayBtn.classList.toggle('active', this.xraySubsoil);
    });

    document.getElementById('btn-pisa-scaffold').addEventListener('click', () => this.teleportToHotspot('scaffold'));
    document.querySelectorAll('[data-hotspot]').forEach((btn) => {
      btn.addEventListener('click', () => this.teleportToHotspot(btn.dataset.hotspot));
    });
  }

  toggleXray() {
    this.xraySubsoil = !this.xraySubsoil;
    this.subsoilGroup.visible = this.xraySubsoil;
  }

  teleportToHotspot(id) {
    const h = HOTSPOTS.find((item) => item.id === id);
    if (!h) return;
    if (this.cameraMode === 'free') this.camera.position.copy(h.pos).add(new THREE.Vector3(0, 4, 0));
    else this.playerPos.copy(h.pos);
    const dir = h.lookAt.clone().sub(h.pos);
    this.camYaw = Math.atan2(dir.x, dir.z);
    this.playerRotY = this.camYaw;

    const infoEl = document.getElementById('hotspot-info');
    if (infoEl) infoEl.textContent = h.info;
    document.querySelectorAll('[data-hotspot]').forEach((b) => b.classList.toggle('active', b.dataset.hotspot === id));
    if (id === 'foundation' && !this.xraySubsoil) {
      this.toggleXray();
      document.getElementById('btn-pisa-xray')?.classList.add('active');
    }
  }

  setStage(idx) {
    this.stageIndex = Math.max(0, Math.min(CONSTRUCTION_STAGES.length - 1, idx));
    const st = CONSTRUCTION_STAGES[this.stageIndex];
    this.targetTiltRad = THREE.MathUtils.degToRad(st.tiltDeg);

    for (let t = 0; t < this.towerTiers.length; t++) {
      const tier = this.towerTiers[t];
      tier.group.visible = t < st.tiersBuilt;
      tier.group.rotation.x = st.curvedUpper && t >= 3 ? -THREE.MathUtils.degToRad(0.75 * (t - 2)) : 0;
    }

    this.scaffoldGroup.visible = this.stageIndex < 4;

    document.querySelectorAll('#pisa-stage-pills .phase-pill').forEach((btn, i) => btn.classList.toggle('active', i === this.stageIndex));
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set('pisa-year-val', `${st.year} г.`);
    set('pisa-height-val', `${st.heightMeters.toFixed(1)} м`);
    const tiltEl = document.getElementById('pisa-tilt-val');
    if (tiltEl) {
      tiltEl.textContent = `${st.tiltDeg.toFixed(2)}°`;
      tiltEl.classList.toggle('warn', st.tiltDeg >= 1.5);
    }
    set('pisa-stage-title', st.title);
    set('pisa-stage-desc', st.description);
    set('pisa-stage-src', st.source);

    for (const w of this.workers) {
      if (w.role === 'mason') {
        if (w.onRamp) w.root.visible = this.stageIndex < 4;
        w.play(st.workersActive ? 'work' : 'idle');
      }
    }
  }

  cycleCameraMode() {
    const order = ['third', 'first', 'free'];
    const labels = { third: '🎥 3-е лицо', first: '👁 1-е лицо', free: '🦅 Обзор' };
    this.cameraMode = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    if (this.playerChar) this.playerChar.root.visible = this.cameraMode !== 'first';
    if (this.cameraMode === 'free') {
      this.camera.position.set(28, 25, 32);
      this.camYaw = Math.atan2(-28, -32);
      this.camPitch = 0.35;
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
      if (e.code === 'Digit1') this.setStage(0);
      else if (e.code === 'Digit2') this.setStage(1);
      else if (e.code === 'Digit3') this.setStage(2);
      else if (e.code === 'Digit4') this.setStage(3);
      else if (e.code === 'Digit5') this.setStage(4);
      else if (e.code === 'KeyX') {
        this.toggleXray();
        document.getElementById('btn-pisa-xray')?.classList.toggle('active', this.xraySubsoil);
      }
    });
    on(window, 'keyup', (e) => this.keys.delete(e.code));

    on(dom, 'mousedown', (e) => {
      if (e.button === 0) {
        this.isDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
      }
    });
    on(window, 'mouseup', () => (this.isDragging = false));
    on(dom, 'contextmenu', (e) => e.preventDefault());

    on(window, 'mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      this.camYaw -= dx * 0.0042;
      this.camPitch = Math.max(-0.35, Math.min(1.2, this.camPitch + dy * 0.0036));
    });

    on(dom, 'wheel', (e) => {
      this.camDistance = Math.max(3.2, Math.min(26, this.camDistance + e.deltaY * 0.01));
    }, { passive: true });
  }

  getWalkableHeight(x, z, currentY) {
    if (!this.scaffoldGroup.visible) return 0;
    let bestY = 0;
    for (const seg of this.rampSegments) {
      const distSq = (x - seg.x) ** 2 + (z - seg.z) ** 2;
      if (distSq < seg.radius * seg.radius && Math.abs(seg.y - currentY) < 2.2) {
        bestY = Math.max(bestY, seg.y + 0.12);
      }
    }
    return bestY;
  }

  update(dt) {
    const safeDt = Math.min(dt, 0.05);
    this.clockTime += safeDt;

    this.currentTiltRad = THREE.MathUtils.lerp(this.currentTiltRad, this.targetTiltRad, safeDt * 3.2);
    this.towerTiltPivot.rotation.x = this.currentTiltRad * 0.92;
    this.towerTiltPivot.rotation.z = -this.currentTiltRad * 0.38;

    const st = CONSTRUCTION_STAGES[this.stageIndex];
    const topH = Math.max(6, Math.min(32, st.heightMeters * 0.78));
    this.towerTiltPivot.updateMatrixWorld();
    const anchorWorld = new THREE.Vector3(0, topH, 7.85).applyMatrix4(this.towerTiltPivot.matrixWorld);
    const posAttr = this.plumbLine.geometry.attributes.position;
    posAttr.setXYZ(0, anchorWorld.x, anchorWorld.y, anchorWorld.z);
    posAttr.setXYZ(1, anchorWorld.x, 0.8, anchorWorld.z);
    posAttr.needsUpdate = true;
    this.plumbBob.position.set(anchorWorld.x, 0.8, anchorWorld.z);
    this.plumbLine.visible = st.tiersBuilt >= 1;
    this.plumbBob.visible = st.tiersBuilt >= 1;

    if (st.workersActive && this.cranePivot) {
      this.cranePivot.rotation.y = Math.sin(this.clockTime * 0.32) * 0.55 - 0.35;
      this.craneWheel.rotation.z += safeDt * 1.1;
      this.craneLoad.position.y = -7.5 + Math.sin(this.clockTime * 0.55) * 3.8;
      this.stoneTapTimer -= safeDt;
      if (this.stoneTapTimer <= 0) {
        this.stoneTapTimer = 0.85 + Math.random() * 1.1;
        audioEngine.playStoneTap();
      }
    }

    if (this.stageIndex === 4) {
      for (const b of this.bells) b.mesh.rotation.z = Math.sin(this.clockTime * 1.8 + b.phase) * 0.09;
    }

    for (const w of this.workers) {
      w.update?.(safeDt, this.clockTime);
      if (w.role === 'citizen') {
        w.angle += w.speed * safeDt;
        const nx = Math.cos(w.angle) * w.orbitR;
        const nz = Math.sin(w.angle) * w.orbitR;
        w.root.rotation.y = Math.atan2(nx - w.root.position.x, nz - w.root.position.z);
        w.root.position.set(nx, 0, nz);
      }
    }

    for (const h of this.horses) h.mixer?.update(safeDt);

    this.updatePlayer(safeDt);
    this.updateCamera();
    this.renderer.render(this.scene, this.camera);
  }

  updatePlayer(dt) {
    if (this.cameraMode === 'free') {
      const flySpeed = (this.keys.has('ShiftLeft') ? 44 : 20) * dt;
      const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
      if (this.keys.has('KeyW')) this.camera.position.addScaledVector(forward, flySpeed);
      if (this.keys.has('KeyS')) this.camera.position.addScaledVector(forward, -flySpeed);
      if (this.keys.has('KeyD')) this.camera.position.addScaledVector(right, flySpeed);
      if (this.keys.has('KeyA')) this.camera.position.addScaledVector(right, -flySpeed);
      if (this.keys.has('KeyQ')) this.camera.position.y -= flySpeed * 0.65;
      if (this.keys.has('KeyE')) this.camera.position.y += flySpeed * 0.65;
      this.camera.position.y = Math.max(1.8, Math.min(95, this.camera.position.y));
      return;
    }

    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('KeyW')) moveZ += 1;
    if (this.keys.has('KeyS')) moveZ -= 1;
    if (this.keys.has('KeyA')) moveX += 1;
    if (this.keys.has('KeyD')) moveX -= 1;

    const moving = moveX !== 0 || moveZ !== 0;
    const sprinting = moving && this.keys.has('ShiftLeft');
    const speed = sprinting ? 10.2 : 6.0;

    if (moving) {
      const worldAngle = this.camYaw + Math.atan2(moveX, moveZ);
      let nx = this.playerPos.x + Math.sin(worldAngle) * speed * dt;
      let nz = this.playerPos.z + Math.cos(worldAngle) * speed * dt;

      const distFromTower = Math.hypot(nx, nz);
      if (distFromTower < 8.7) {
        nx = (nx / Math.max(0.01, distFromTower)) * 8.7;
        nz = (nz / Math.max(0.01, distFromTower)) * 8.7;
      }
      this.playerPos.x = THREE.MathUtils.clamp(nx, -85, 85);
      this.playerPos.z = THREE.MathUtils.clamp(nz, -85, 85);

      let diff = worldAngle - this.playerRotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerRotY += diff * Math.min(1, dt * 11);
    }

    const targetY = this.getWalkableHeight(this.playerPos.x, this.playerPos.z, this.playerPos.y);
    this.playerPos.y = THREE.MathUtils.lerp(this.playerPos.y, targetY, Math.min(1, dt * 14));

    if (this.playerChar) {
      this.playerChar.root.position.copy(this.playerPos);
      this.playerChar.root.rotation.y = this.playerRotY;
      if (sprinting) this.playerChar.play('sprint');
      else if (moving) this.playerChar.play('walk');
      else this.playerChar.play('idle');
      this.playerChar.update(dt);
    }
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
      const eye = this.playerPos.clone().add(new THREE.Vector3(0, 1.65, 0));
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
    const target = this.playerPos.clone().add(new THREE.Vector3(0, 2.8, 0));
    const desired = target.clone().add(
      new THREE.Vector3(
        -Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDistance,
        Math.sin(this.camPitch) * this.camDistance + 0.6,
        -Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDistance
      )
    );
    desired.y = Math.max(1.2, desired.y);
    if (snap) this.camera.position.copy(desired);
    else this.camera.position.lerp(desired, 0.22);
    this.camera.position.y = Math.max(1.2, this.camera.position.y);
    this.camera.lookAt(target);
  }

  getPerfSummary() {
    return `${this.workers.length + 1} персонажей · Пиза ${CONSTRUCTION_STAGES[this.stageIndex].year}`;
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
