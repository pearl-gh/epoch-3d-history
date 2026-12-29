import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

/**
 * PHOTOREALISTIC FREE 3D ASSET LIBRARY
 * 100% real downloaded sculpted & photogrammetry GLB/glTF models (Poly Haven CC0 + Hugging Face Open 3D + Three.js),
 * real 1K PBR texture sets (Albedo/Normal/Roughness), and 1K Sky HDRIs (IBL).
 * ZERO hand-coded stick-figure primitives.
 */

export const PBR_TEXTURES = {
  grass: {
    label: 'Grass Ground (1K PBR)',
    diff: './assets/realistic/textures/grass_ground/grass_ground_diff_1k.jpg',
    nor: './assets/realistic/textures/grass_ground/grass_ground_nor_gl_1k.jpg',
    rough: './assets/realistic/textures/grass_ground/grass_ground_rough_1k.jpg',
    reusedIn: 'Холм Сенлак (Гастингс) и лужайка Пьяцца-дей-Мираколи (Пиза)',
  },
  mud: {
    label: 'Battlefield Mud (1K PBR)',
    diff: './assets/realistic/textures/mud_forest/mud_forest_diff_1k.jpg',
    nor: './assets/realistic/textures/mud_forest/mud_forest_nor_gl_1k.jpg',
    rough: './assets/realistic/textures/mud_forest/mud_forest_rough_1k.jpg',
    reusedIn: 'Вытоптанный склон боя при Гастингсе и котлован фундамента в Пизе',
  },
  cobble: {
    label: 'Medieval Cobblestone (1K PBR)',
    diff: './assets/realistic/textures/cobblestone_01/cobblestone_01_diff_1k.jpg',
    nor: './assets/realistic/textures/cobblestone_01/cobblestone_01_nor_gl_1k.jpg',
    rough: './assets/realistic/textures/cobblestone_01/cobblestone_01_rough_1k.jpg',
    reusedIn: 'Мостовая Пьяцца-дей-Мираколи, фундамент башни и каменные дороги',
  },
  marble: {
    label: 'Carrara Marble (1K PBR)',
    diff: './assets/realistic/textures/marble_01/marble_01_diff_1k.jpg',
    nor: './assets/realistic/textures/marble_01/marble_01_nor_gl_1k.jpg',
    rough: './assets/realistic/textures/marble_01/marble_01_rough_1k.jpg',
    reusedIn: 'Все 8 ярусов и колоннады Пизанской башни, Дуомо и Баптистерий',
  },
  wood: {
    label: 'Medieval Timber Wood (1K PBR)',
    diff: './assets/realistic/textures/medieval_wood/medieval_wood_diff_1k.jpg',
    nor: './assets/realistic/textures/medieval_wood/medieval_wood_nor_gl_1k.jpg',
    rough: './assets/realistic/textures/medieval_wood/medieval_wood_rough_1k.jpg',
    reusedIn: 'Строительные леса, ступальный кран, повозки и балки',
  },
  linen: {
    label: 'Woven Medieval Linen (1K PBR)',
    diff: './assets/realistic/textures/rough_linen/rough_linen_diff_1k.jpg',
    nor: './assets/realistic/textures/rough_linen/rough_linen_nor_gl_1k.jpg',
    rough: './assets/realistic/textures/rough_linen/rough_linen_rough_1k.jpg',
    reusedIn: 'Шатры лагеря Вильгельма, навесы каменотёсов и знамёна',
  },
};

export const HDRI_MANIFEST = {
  hastings: {
    path: './assets/realistic/hdris/farmland_overcast_1k.hdr',
    label: 'Farmland Overcast 1K HDRI (CC0)',
    reusedIn: 'Реалистичное IBL-освещение и отражения на броне при Гастингсе',
  },
  pisa: {
    path: './assets/realistic/hdris/sunny_country_road_1k.hdr',
    label: 'Sunny Countryside 1K HDRI (CC0)',
    reusedIn: 'Яркое тосканское солнце и IBL-блики на мраморе Пизанской башни',
  },
};

export const ASSET_MANIFEST = {
  // Real Rigged & Sculpted 3D Characters (Downloaded Open GLBs)
  soldierRigged: {
    path: './assets/realistic/models_glb/Soldier.glb',
    category: 'Персонажи · Rigged GLB',
    label: 'Realistic Rigged Human (11.4k tris)',
    license: 'Mixamo / Three.js MIT',
    reusedIn: 'Игрок, воины ближнего боя (Гастингс), исследователь и мастера (Пиза) — скелетные анимации Idle/Walk/Run',
  },
  knightSculpted: {
    path: './assets/realistic/models_glb/knight.glb',
    category: 'Персонажи · Sculpted GLB',
    label: 'Sculpted Medieval Knight',
    license: 'Open 3D GLB',
    reusedIn: 'Король Гарольд II, герцог Вильгельм и рыцари на передовой при Гастингсе',
  },
  knightAnim: {
    path: './assets/realistic/models_glb/knight-male.glb',
    category: 'Персонажи · Animated CC0',
    label: 'Animated Medieval Knight (11 clips)',
    license: 'Realm CC0',
    reusedIn: 'Бойцы передовой и стража (Idle, Walk, Punch, Victory, Defeat)',
  },
  soldierAnim: {
    path: './assets/realistic/models_glb/soldier-male.glb',
    category: 'Персонажи · Animated CC0',
    label: 'Animated Footman / Worker (11 clips)',
    license: 'Realm CC0',
    reusedIn: 'Англосаксы, норманны и рабочие на стройке Пизанской башни (Walk_Carry, Punch, Idle)',
  },
  horse: {
    path: './assets/realistic/characters/Horse.glb',
    category: 'Животные · Animated GLB',
    label: 'Realistic Galloping Horse',
    license: 'Three.js MIT',
    reusedIn: 'Конь Вильгельма, нормандская кавалерия и упряжки с мрамором в Пизе',
  },

  // Photorealistic Medieval Weapons, Shields & Architecture (Poly Haven CC0 GLBs)
  kiteShield: {
    path: './assets/realistic/models_glb/kite_shield.glb',
    category: 'Оружие и броня · Poly Haven CC0',
    label: 'Photorealistic Medieval Kite Shield',
    license: 'Poly Haven CC0',
    reusedIn: 'Щиты игрока, норманнов и англосаксов (10k tris, 6 PBR карт)',
  },
  axe2: {
    path: './assets/realistic/models_glb/wooden_axe_02.glb',
    category: 'Оружие и инструменты · Poly Haven CC0',
    label: 'Forged Medieval Axe 02',
    license: 'Poly Haven CC0',
    reusedIn: 'Боевые топоры хускарлов и плотницкие топоры на лесах в Пизе',
  },
  castleDoor: {
    path: './assets/realistic/models_glb/large_castle_door.glb',
    category: 'Архитектура · Poly Haven CC0',
    label: 'Medieval Oak & Iron Castle Door',
    license: 'Poly Haven CC0',
    reusedIn: 'Портал входа в Пизанскую башню (12.6k tris, 3 PBR карты)',
  },
  gothicStatue: {
    path: './assets/realistic/models_glb/gothic_statue.glb',
    category: 'Архитектура · Poly Haven CC0',
    label: 'Photogrammetry Stone Gothic Statue',
    license: 'Poly Haven CC0',
    reusedIn: 'Скульптура на Пьяцца-дей-Мираколи у Пизанского собора',
  },
  fort: {
    path: './assets/realistic/models/modular_fort_01/modular_fort_01_1k.gltf',
    category: 'Архитектура · Poly Haven CC0',
    label: 'Medieval Stone Fort Wall',
    license: 'Poly Haven CC0',
    reusedIn: 'Средневековая каменная стена по периметру площади в Пизе',
  },

  // Photorealistic Outdoor Props & Nature (Poly Haven CC0 + Open GLBs)
  treeReal: {
    path: './assets/realistic/models_glb/tree_real.glb',
    category: 'Природа · Real 3D GLB',
    label: 'Textured 3D Broadleaf Tree',
    license: 'Open GIS 3D',
    reusedIn: 'Лес Андредсвельд за холмом Сенлак и деревья вокруг Пьяцца-дей-Мираколи',
  },
  fern: {
    path: './assets/realistic/models_glb/fern_02.glb',
    category: 'Природа · Poly Haven CC0',
    label: 'Photogrammetry Forest Fern',
    license: 'Poly Haven CC0',
    reusedIn: 'Растительность на склонах Сенлака и у стен площади в Пизе',
  },
  boulder: {
    path: './assets/realistic/models/boulder_01/boulder_01_1k.gltf',
    category: 'Природа · Poly Haven CC0',
    label: 'Photogrammetry Boulder 01',
    license: 'Poly Haven CC0',
    reusedIn: 'Валуны на склонах и каменные глыбы на стройке',
  },
  rock: {
    path: './assets/realistic/models/rock_07/rock_07_1k.gltf',
    category: 'Природа · Poly Haven CC0',
    label: 'Photogrammetry Rock 07',
    license: 'Poly Haven CC0',
    reusedIn: 'Камни и осыпи в обеих сценах',
  },
  firePit: {
    path: './assets/realistic/models_glb/stone_fire_pit.glb',
    category: 'Реквизит · Poly Haven CC0',
    label: 'Medieval Stone Fire Pit',
    license: 'Poly Haven CC0',
    reusedIn: 'Походные костры в лагере Вильгельма и у мастерской в Пизе',
  },
  bench: {
    path: './assets/realistic/models_glb/painted_wooden_bench.glb',
    category: 'Реквизит · Poly Haven CC0',
    label: 'Weathered Wooden Bench',
    license: 'Poly Haven CC0',
    reusedIn: 'Лавки у шатров и в зоне отдыха мастеров на площади',
  },
  crate2: {
    path: './assets/realistic/models_glb/wooden_crate_02.glb',
    category: 'Реквизит · Poly Haven CC0',
    label: 'Realistic Wooden Supply Crate',
    license: 'Poly Haven CC0',
    reusedIn: 'Припасы и стрелы (Гастингс), ящики инструментов (Пиза)',
  },
  barrels: {
    path: './assets/realistic/models/wooden_barrels_01/wooden_barrels_01_1k.gltf',
    category: 'Реквизит · Poly Haven CC0',
    label: 'Realistic Oak Barrels',
    license: 'Poly Haven CC0',
    reusedIn: 'Обоз армии и бочки с раствором в Пизе',
  },
  bucket2: {
    path: './assets/realistic/models_glb/wooden_bucket_02.glb',
    category: 'Реквизит · Poly Haven CC0',
    label: 'Medieval Wooden Bucket',
    license: 'Poly Haven CC0',
    reusedIn: 'Вода и известковый раствор на стройке Пизанской башни',
  },
  table: {
    path: './assets/realistic/models/wooden_table_02/wooden_table_02_1k.gltf',
    category: 'Реквизит · Poly Haven CC0',
    label: 'Craftsman Wooden Table',
    license: 'Poly Haven CC0',
    reusedIn: 'Чертёжный стол архитектора Бонанно Пизано и полевой штаб',
  },
  lantern: {
    path: './assets/realistic/models/wooden_lantern_01/wooden_lantern_01_1k.gltf',
    category: 'Реквизит · Poly Haven CC0',
    label: 'Medieval Timber Lantern',
    license: 'Poly Haven CC0',
    reusedIn: 'Фонари в лагере и у мастерской каменотёсов',
  },
};

export const SKIN_TONES = [0xe4b898, 0xd8a782, 0xc7926c, 0xb27c58, 0x8f5d3e, 0x6b432b];

/**
 * Normalizes any downloaded GLB/glTF object so its height equals `targetHeight` meters
 * and its bottom rests cleanly at `y = 0`!
 */
export function normalizeToHeight(obj, targetHeight = 1.78) {
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);
  const h = size.y > 0.0001 ? size.y : 1.0;
  const s = targetHeight / h;
  obj.scale.multiplyScalar(s);
  obj.updateMatrixWorld(true);
  const box2 = new THREE.Box3().setFromObject(obj);
  const center = new THREE.Vector3();
  box2.getCenter(center);
  obj.position.x -= center.x;
  obj.position.z -= center.z;
  obj.position.y -= box2.min.y;
  return obj;
}

class AssetLibrary {
  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    this.rgbeLoader = new RGBELoader();
    this.texLoader = new THREE.TextureLoader();

    this.modelCache = new Map();
    this.texCache = new Map();
    this.hdriCache = new Map();
    this.usageStats = new Map();
  }

  trackUse(key, count = 1) {
    this.usageStats.set(key, (this.usageStats.get(key) || 0) + count);
  }

  resetUsageStats() {
    this.usageStats.clear();
  }

  async loadModel(key) {
    if (this.modelCache.has(key)) return this.modelCache.get(key);
    const entry = ASSET_MANIFEST[key];
    if (!entry) throw new Error(`Unknown model key: ${key}`);

    const gltf = await new Promise((resolve, reject) => {
      this.gltfLoader.load(entry.path, resolve, undefined, reject);
    });

    gltf.scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    this.modelCache.set(key, gltf);
    return gltf;
  }

  async loadPbrTextureSet(key, repeatX = 1, repeatY = 1) {
    const cacheKey = `${key}_${repeatX}_${repeatY}`;
    if (this.texCache.has(cacheKey)) return this.texCache.get(cacheKey);

    const def = PBR_TEXTURES[key];
    if (!def) throw new Error(`Unknown PBR texture set: ${key}`);

    const loadTex = (url, isColor) =>
      new Promise((resolve) => {
        this.texLoader.load(
          url,
          (tex) => {
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(repeatX, repeatY);
            tex.anisotropy = 4;
            if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
            resolve(tex);
          },
          undefined,
          () => resolve(null)
        );
      });

    const [map, normalMap, roughnessMap] = await Promise.all([
      loadTex(def.diff, true),
      loadTex(def.nor, false),
      loadTex(def.rough, false),
    ]);

    const bundle = { map, normalMap, roughnessMap };
    this.texCache.set(cacheKey, bundle);
    this.trackUse(`tex:${key}`, 1);
    return bundle;
  }

  async createPbrMaterial(texKey, { repeatX = 1, repeatY = 1, color = 0xffffff, roughness = 0.88, metalness = 0.04, normalScale = 1.0 } = {}) {
    const maps = await this.loadPbrTextureSet(texKey, repeatX, repeatY);
    return new THREE.MeshStandardMaterial({
      color,
      map: maps.map,
      normalMap: maps.normalMap,
      normalScale: new THREE.Vector2(normalScale, normalScale),
      roughnessMap: maps.roughnessMap,
      roughness,
      metalness,
    });
  }

  async applyHDRI(renderer, scene, hdriKey, { setBackground = true, backgroundBlurriness = 0.03, envIntensity = 1.0 } = {}) {
    const entry = HDRI_MANIFEST[hdriKey];
    if (!entry) return null;
    this.trackUse(`hdri:${hdriKey}`, 1);

    let envRT = this.hdriCache.get(hdriKey);
    if (!envRT) {
      const hdrTex = await new Promise((resolve, reject) => {
        this.rgbeLoader.load(entry.path, resolve, undefined, reject);
      });
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      envRT = { raw: hdrTex, pmrem: pmrem.fromEquirectangular(hdrTex) };
      pmrem.dispose();
      this.hdriCache.set(hdriKey, envRT);
    }

    scene.environment = envRT.pmrem.texture;
    scene.environmentIntensity = envIntensity;
    if (setBackground) {
      scene.background = envRT.raw;
      scene.backgroundBlurriness = backgroundBlurriness;
    }
    return envRT;
  }

  async preload({ models = [], textures = [], hdri = null }, onProgress) {
    const total = models.length + textures.length + (hdri ? 1 : 0);
    let done = 0;
    const step = (label) => {
      done++;
      onProgress?.(done, Math.max(1, total), label);
    };

    await Promise.all([
      ...models.map((k) => this.loadModel(k).catch((e) => console.warn('Model load fail:', k, e)).finally(() => step(k))),
      ...textures.map((t) =>
        this.loadPbrTextureSet(t.key, t.rx || 1, t.ry || 1)
          .catch((e) => console.warn('Tex load fail:', t.key, e))
          .finally(() => step(`PBR:${t.key}`))
      ),
    ]);
  }

  /**
   * Spawn any downloaded GLB/glTF prop normalized to exact real-world height in meters!
   */
  spawnProp(key, { height = null, scale = 1, castShadow = true, receiveShadow = true, tint = null } = {}) {
    const gltf = this.modelCache.get(key);
    if (!gltf) return new THREE.Group();
    this.trackUse(key, 1);

    const wrapper = new THREE.Group();
    const clone = gltf.scene.clone(true);
    if (height !== null) {
      normalizeToHeight(clone, height);
    } else {
      clone.scale.setScalar(scale);
    }
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = castShadow;
        child.receiveShadow = receiveShadow;
        if (tint !== null && child.material) {
          child.material = child.material.clone();
          child.material.color.lerp(new THREE.Color(tint), 0.35);
        }
      }
    });
    wrapper.add(clone);
    return wrapper;
  }

  extractFirstMesh(key) {
    const gltf = this.modelCache.get(key);
    if (!gltf) return null;
    let found = null;
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((obj) => {
      if (!found && obj.isMesh && obj.geometry) {
        const geo = obj.geometry.clone();
        geo.applyMatrix4(obj.matrixWorld);
        found = { geometry: geo, material: obj.material.clone() };
      }
    });
    return found;
  }

  /**
   * Realistic anatomical galloping Horse (`Horse.glb` normalized to ~1.95m shoulder-to-ear height!)
   */
  spawnRealisticHorse({ heightMeters = 1.95, coatColor = 0x7c5334 } = {}) {
    const gltf = this.modelCache.get('horse');
    if (!gltf) return { root: new THREE.Group(), mixer: null, play: () => {} };
    this.trackUse('horse', 1);

    const root = new THREE.Group();
    const model = SkeletonUtils.clone(gltf.scene);
    model.scale.setScalar(heightMeters / 182.3);

    const coatMat = new THREE.MeshStandardMaterial({
      color: coatColor,
      roughness: 0.56,
      metalness: 0.04,
    });

    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.geometry && !obj.geometry.attributes.normal) obj.geometry.computeVertexNormals();
        obj.material = coatMat;
      }
    });
    root.add(model);

    const mixer = new THREE.AnimationMixer(model);
    const clip = gltf.animations?.[0];
    const action = clip ? mixer.clipAction(clip) : null;
    if (action) action.play();

    return {
      root,
      model,
      mixer,
      play: (speed = 1.0) => { if (action) action.timeScale = speed; },
    };
  }

  /**
   * REAL PHOTOREALISTIC RIGGED HUMAN (`Soldier.glb` — 11,376 tris, Mixamo skeleton, Idle/Walk/Run)
   * Retinted for faction/role + optional real PBR `kite_shield.glb` & `wooden_axe_02.glb` attachments!
   */
  spawnRiggedHuman({
    height = 1.82,
    tintColor = 0x9c4638,
    tintStrength = 0.45,
    attachShield = false,
    attachAxe = false,
    shieldTint = null,
    facingFix = Math.PI, // Soldier.glb faces -Z by default -> rotate PI so forward is +Z!
  } = {}) {
    const gltf = this.modelCache.get('soldierRigged');
    if (!gltf) return { root: new THREE.Group(), play: () => {}, update: () => {} };
    this.trackUse('soldierRigged', 1);

    const root = new THREE.Group();
    const model = SkeletonUtils.clone(gltf.scene);
    normalizeToHeight(model, height);
    model.rotation.y = facingFix;

    model.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const mat = obj.material.clone();
        mat.color.lerp(new THREE.Color(tintColor), tintStrength);
        mat.roughness = Math.max(0.55, mat.roughness ?? 0.72);
        obj.material = mat;
      }
    });
    root.add(model);

    // Attach real PBR Poly Haven axe & kite shield cleanly in world-meter space on root (no Mixamo 100x bone scale artifacts!)
    if (attachAxe && this.modelCache.has('axe2')) {
      const axe = this.spawnProp('axe2', { height: 0.88, castShadow: false });
      axe.position.set(0.36, 0.82, 0.34);
      axe.rotation.set(0.35, 0, -0.18);
      root.add(axe);
    }

    if (attachShield && this.modelCache.has('kiteShield')) {
      const sh = this.spawnProp('kiteShield', { height: 1.02, castShadow: false, tint: shieldTint });
      sh.position.set(-0.38, 0.56, 0.28);
      sh.rotation.set(0, -0.35, 0);
      root.add(sh);
    }

    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    for (const clip of gltf.animations || []) {
      actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
    }

    let current = null;
    let dead = false;
    let attackSwing = 0;

    const play = (name) => {
      if (name === 'die') {
        dead = true;
        return;
      }
      if (name === 'attack-melee-right') {
        attackSwing = 0.42;
      }
      const mapName = name === 'sprint' ? 'run' : name === 'walk' ? 'walk' : 'idle';
      const next = actions[mapName] || actions.idle || Object.values(actions)[0];
      if (!next || next === current) return;
      next.reset().play();
      if (current) current.crossFadeTo(next, 0.18, false);
      current = next;
    };

    play('idle');

    return {
      root,
      mixer,
      play,
      update(dt) {
        if (dead) {
          model.rotation.x = THREE.MathUtils.lerp(model.rotation.x, -Math.PI * 0.48, dt * 6);
          return;
        }
        mixer.update(dt);
        if (attackSwing > 0) {
          attackSwing = Math.max(0, attackSwing - dt);
          const p = 1 - attackSwing / 0.42;
          model.rotation.y = facingFix + Math.sin(p * Math.PI) * 0.55;
        } else {
          model.rotation.y = facingFix;
        }
      },
    };
  }

  /**
   * REAL SCULPTED MEDIEVAL KNIGHT (`knight.glb` — downloaded open sculpted mesh!)
   */
  spawnSculptedKnight({ height = 1.88, tint = null, facingFix = 0 } = {}) {
    const gltf = this.modelCache.get('knightSculpted');
    if (!gltf) return this.spawnRiggedHuman({ height, tintColor: tint || 0x8a2c24 });
    this.trackUse('knightSculpted', 1);

    const root = new THREE.Group();
    const clone = gltf.scene.clone(true);
    normalizeToHeight(clone, height);
    clone.rotation.y = facingFix;
    clone.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (tint !== null) {
          obj.material = obj.material.clone();
          obj.material.color.lerp(new THREE.Color(tint), 0.35);
        }
      }
    });
    root.add(clone);

    const phase = Math.random() * 6.28;
    let dead = false;
    return {
      root,
      play(clip) { if (clip === 'die') dead = true; },
      update(dt, time = 0) {
        if (dead) {
          clone.rotation.x = THREE.MathUtils.lerp(clone.rotation.x, -Math.PI * 0.48, dt * 6);
          return;
        }
        clone.position.y = Math.abs(Math.sin(time * 3.2 + phase)) * 0.03;
      },
    };
  }

  /**
   * REAL ANIMATED CC0 MEDIEVAL KNIGHT / SOLDIER (`knight-male.glb` / `soldier-male.glb` — 11 skeletal clips!)
   */
  spawnAnimatedMedieval(key = 'knightAnim', { height = 1.82, tint = null } = {}) {
    const gltf = this.modelCache.get(key);
    if (!gltf) return this.spawnRiggedHuman({ height, tintColor: tint || 0x7c5840 });
    this.trackUse(key, 1);

    const root = new THREE.Group();
    const model = SkeletonUtils.clone(gltf.scene);
    normalizeToHeight(model, height);
    model.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (tint !== null) {
          obj.material = obj.material.clone();
          obj.material.color.lerp(new THREE.Color(tint), 0.32);
        }
      }
    });
    root.add(model);

    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    for (const clip of gltf.animations || []) {
      actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
    }

    let current = null;
    const play = (name) => {
      const n = name.toLowerCase();
      const map = {
        idle: 'idle',
        walk: 'walk',
        sprint: 'walk',
        work: 'punch',
        'attack-melee-right': 'punch',
        die: 'defeat',
        victory: 'victory',
        carry: 'walk_carry',
      };
      const targetKey = map[n] || n;
      const next = actions[targetKey] || actions.idle || Object.values(actions)[0];
      if (!next || next === current) return;
      next.reset();
      if (targetKey === 'defeat') {
        next.setLoop(THREE.LoopOnce);
        next.clampWhenFinished = true;
      }
      next.play();
      if (current) current.crossFadeTo(next, 0.18, false);
      current = next;
    };

    play('idle');
    return {
      root,
      mixer,
      play,
      update(dt) { mixer.update(dt); },
    };
  }

  renderLibraryModalHtml() {
    const modelItems = Object.entries(ASSET_MANIFEST);
    const texItems = Object.entries(PBR_TEXTURES);
    const hdriItems = Object.entries(HDRI_MANIFEST);

    return `
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:4px;">
        <div class="stat-box" style="flex:1;min-width:140px;">
          <div class="stat-label">Скачанные 3D GLB</div>
          <div class="stat-val">${modelItems.length} реальных моделей</div>
        </div>
        <div class="stat-box" style="flex:1;min-width:140px;">
          <div class="stat-label">1K PBR Текстуры</div>
          <div class="stat-val">${texItems.length} наборов Poly Haven</div>
        </div>
        <div class="stat-box" style="flex:1;min-width:140px;">
          <div class="stat-label">Освещение</div>
          <div class="stat-val">${hdriItems.length} Sky HDRI (IBL)</div>
        </div>
      </div>
      <div class="asset-grid">
        ${modelItems
          .map(([k, item]) => {
            const uses = this.usageStats.get(k) || 0;
            return `
            <div class="asset-card">
              <div class="asset-card-head">
                <strong>${item.label}</strong>
                <span class="asset-badge">${uses > 0 ? `×${uses} в сцене` : item.license}</span>
              </div>
              <div class="asset-file">${item.category}</div>
              <div class="asset-uses">${item.reusedIn}</div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }
}

export const assetLibrary = new AssetLibrary();
