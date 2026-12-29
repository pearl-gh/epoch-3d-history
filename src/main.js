import * as THREE from 'three';
import { MapController } from './map/MapController.js';
import { assetLibrary } from './assets/AssetLibrary.js';
import { BattleOfHastingsScene } from './scenes/BattleOfHastingsScene.js';
import { TowerOfPisaScene } from './scenes/TowerOfPisaScene.js';
import { audioEngine } from './engine/AudioEngine.js';

/**
 * Chrono Atlas 3D — Application Coordinator
 * Connects the OldMapsOnline-inspired Historical Map with live WebGL2 3D Participatory Scenes.
 */
class ChronoAtlasApp {
  constructor() {
    this.activeScene = null;
    this.activeEvent = null;
    this.renderer = null;
    this.rafId = null;
    this.lastTime = 0;

    // FPS tracking
    this.fpsFrames = 0;
    this.fpsLast = performance.now();
    this.currentFps = 60;

    this.mapView = document.getElementById('map-view');
    this.sceneView = document.getElementById('scene-view');
    this.webglContainer = document.getElementById('webgl-container');

    this.mapController = new MapController({
      onEnterEvent: (ev, opts) => this.enterScene(ev, opts),
      onOpenAssetLibrary: () => this.openAssetModal(),
    });

    this.initSceneShellUI();

    // Auto-select Battle of Hastings drawer on load? Keep map open & clean so user sees full atlas + featured 3D dock!
    window.addEventListener('resize', () => {
      if (this.renderer && this.activeScene) {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.activeScene.onResize();
      }
    });
  }

  initRenderer() {
    if (this.renderer) return;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.webglContainer.innerHTML = '';
    this.webglContainer.appendChild(this.renderer.domElement);
  }

  initSceneShellUI() {
    document.getElementById('btn-back-to-map').addEventListener('click', () => this.exitScene());

    const soundBtn = document.getElementById('btn-sound-toggle');
    soundBtn.addEventListener('click', () => {
      const enabled = audioEngine.toggle();
      soundBtn.textContent = enabled ? '🔊' : '🔇';
    });

    const camBtn = document.getElementById('btn-camera-mode');
    camBtn.addEventListener('click', () => {
      if (this.activeScene) {
        camBtn.textContent = this.activeScene.cycleCameraMode();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (!this.activeScene) return;
      if (e.code === 'KeyV') {
        camBtn.textContent = this.activeScene.cycleCameraMode();
      } else if (e.code === 'Escape') {
        const openModal = document.querySelector('.modal-backdrop:not(.hidden)');
        if (openModal) {
          openModal.classList.add('hidden');
        }
      }
    });

    document.getElementById('btn-scene-sources').addEventListener('click', () => this.openSourcesModal());
    document.getElementById('btn-scene-assets').addEventListener('click', () => this.openAssetModal());

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.closeModal).classList.add('hidden');
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });
  }

  async enterScene(ev, opts = {}) {
    if (!ev || !ev.playable) return;
    this.activeEvent = ev;

    // Switch views
    this.mapView.classList.remove('active');
    this.sceneView.classList.add('active');

    const loader = document.getElementById('scene-loader');
    const bar = document.getElementById('loader-bar-fill');
    const log = document.getElementById('loader-log');
    document.getElementById('loader-title').textContent = ev.title;
    document.getElementById('loader-subtitle').textContent = ev.subtitle;
    bar.style.width = '10%';
    log.textContent = 'Инициализация WebGL2 и общих CC0 ассетов...';
    loader.classList.remove('hidden');

    this.initRenderer();
    this.cleanupActiveScene();

    const SceneClass = ev.sceneId === 'hastings' ? BattleOfHastingsScene : TowerOfPisaScene;
    const required = SceneClass.getRequiredAssets();

    await assetLibrary.preload(required, (loaded, total, key) => {
      const pct = Math.round(10 + (loaded / total) * 70);
      bar.style.width = `${pct}%`;
      log.textContent = `Загрузка PBR-ресурсов (${loaded}/${total}): ${key}`;
    });

    log.textContent = 'Сборка HDRI IBL, PBR-ландшафта и 3D-инстансов...';
    bar.style.width = '88%';

    this.activeScene = new SceneClass(this.renderer, { role: opts.role });
    await this.activeScene.init();

    document.getElementById('btn-camera-mode').textContent = '🎥 3-е лицо';
    bar.style.width = '100%';
    setTimeout(() => loader.classList.add('hidden'), 180);

    this.lastTime = performance.now();
    this.fpsLast = performance.now();
    this.fpsFrames = 0;
    this.startLoop();
  }

  startLoop() {
    const tick = (now) => {
      if (!this.activeScene) return;
      this.rafId = requestAnimationFrame(tick);

      const dt = (now - this.lastTime) / 1000;
      this.lastTime = now;

      this.activeScene.update(dt);

      // Update live WebGL performance telemetry every 500ms
      this.fpsFrames++;
      if (now - this.fpsLast >= 500) {
        this.currentFps = Math.round((this.fpsFrames * 1000) / (now - this.fpsLast));
        this.fpsFrames = 0;
        this.fpsLast = now;

        const fpsEl = document.getElementById('perf-fps');
        const agentsEl = document.getElementById('perf-agents');
        const drawsEl = document.getElementById('perf-draws');
        if (fpsEl) fpsEl.textContent = `${this.currentFps} FPS`;
        if (agentsEl) agentsEl.textContent = this.activeScene.getPerfSummary();
        if (drawsEl) drawsEl.textContent = `${this.renderer.info.render.calls} draw calls`;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  cleanupActiveScene() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.activeScene) {
      this.activeScene.dispose();
      this.activeScene = null;
    }
  }

  exitScene() {
    this.cleanupActiveScene();
    this.sceneView.classList.remove('active');
    this.mapView.classList.add('active');
    this.mapController.invalidateSize();
  }

  openSourcesModal() {
    if (!this.activeEvent) return;
    document.getElementById('sources-modal-title').textContent = `Исторические источники — ${this.activeEvent.title}`;
    document.getElementById('sources-modal-body').innerHTML = `
      <p>${this.activeEvent.summary}</p>
      <div class="sources-list">
        ${this.activeEvent.sources
          .map(
            (s) => `
          <div class="source-item">
            <strong>${s.title}</strong>
            ${s.detail}
          </div>
        `
          )
          .join('')}
      </div>
    `;
    document.getElementById('sources-modal').classList.remove('hidden');
  }

  openAssetModal() {
    document.getElementById('assets-modal-body').innerHTML = assetLibrary.renderLibraryModalHtml();
    document.getElementById('assets-modal').classList.remove('hidden');
  }
}

window.chronoApp = new ChronoAtlasApp();
