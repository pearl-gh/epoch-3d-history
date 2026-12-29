import { HISTORICAL_EVENTS, HISTORICAL_REALMS, getEraLabel } from '../data/historicalEvents.js';

/**
 * EPOCH World Command Map Controller
 * Original dark tactical glass UI with live Google Maps Satellite/Terrain + Esri Relief layers,
 * shifting historical realms, quick-jump timeline & instant transition into photorealistic 3D scenes.
 */
export class MapController {
  constructor({ onEnterEvent, onOpenAssetLibrary }) {
    this.onEnterEvent = onEnterEvent;
    this.onOpenAssetLibrary = onOpenAssetLibrary;
    this.currentYear = 1066;
    this.currentFilter = 'all';
    this.selectedEventId = null;
    this.selectedRoleByEvent = { 'hastings-1066': 'saxon' };

    this.markers = new Map();
    this.realmLayers = new Map();
    this.baseLayers = {};
    this.activeBaseLayer = null;

    this.initMap();
    this.initRealms();
    this.initMarkers();
    this.initCommandRail();
    this.initTimeline();
    this.initFilters();
    this.updateYear(1066);
  }

  initMap() {
    this.map = L.map('world-map', {
      center: [48.2, 16.5],
      zoom: 5,
      minZoom: 3,
      maxZoom: 16,
      zoomControl: false,
      worldCopyJump: true,
    });

    L.control.zoom({ position: 'topright' }).addTo(this.map);

    // Switchable Google Maps Satellite Hybrid, Google Terrain & Esri Physical Relief layers (zero API key!)
    this.baseLayers = {
      'google-hybrid': L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
        attribution: 'Map &copy; Google · EPOCH 3D Living History',
        maxZoom: 19,
      }),
      'google-terrain': L.tileLayer('https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', {
        attribution: 'Map &copy; Google Terrain · EPOCH 3D',
        maxZoom: 18,
      }),
      'esri-physical': L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Tiles &copy; Esri National Geographic · EPOCH 3D',
          maxZoom: 16,
        }
      ),
    };

    this.setBaseLayer('google-hybrid');

    document.querySelectorAll('#map-layer-switcher .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#map-layer-switcher .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.setBaseLayer(btn.dataset.layer);
      });
    });
  }

  setBaseLayer(key) {
    const next = this.baseLayers[key];
    if (!next || next === this.activeBaseLayer) return;
    if (this.activeBaseLayer) this.map.removeLayer(this.activeBaseLayer);
    next.addTo(this.map);
    this.activeBaseLayer = next;
  }

  initRealms() {
    for (const realm of HISTORICAL_REALMS) {
      const poly = L.polygon(realm.coords, {
        color: realm.color,
        weight: 1.6,
        opacity: 0.72,
        fillColor: realm.color,
        fillOpacity: 0.16,
        dashArray: '6 5',
      });
      poly.bindTooltip(realm.name, { sticky: true, direction: 'center' });
      this.realmLayers.set(realm.id, { realm, poly });
    }
  }

  initMarkers() {
    for (const ev of HISTORICAL_EVENTS) {
      const pinClasses = ['marker-pin', ev.playable ? 'playable' : 'chronicle', ev.category].join(' ');
      const html = `
        <div class="chrono-marker" data-event-id="${ev.id}">
          <div class="${pinClasses}">${ev.icon}</div>
          <div class="marker-label">
            <span class="ml-year">${ev.year}</span>${ev.title}
          </div>
        </div>
      `;

      const icon = L.divIcon({
        html,
        className: 'chrono-div-icon',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([ev.lat, ev.lng], {
        icon,
        zIndexOffset: ev.playable ? 600 : 100,
      }).addTo(this.map);

      marker.on('click', () => this.selectEvent(ev.id, true));
      this.markers.set(ev.id, { ev, marker });
    }
  }

  initCommandRail() {
    const container = document.getElementById('featured-cards');
    const playableEvents = HISTORICAL_EVENTS.filter((e) => e.playable);
    container.innerHTML = '';

    for (const ev of playableEvents) {
      const card = document.createElement('div');
      card.className = 'scenario-card';
      const bannerBg = ev.coverImage
        ? `style="background-image: linear-gradient(180deg, rgba(7,10,15,0.3), rgba(7,10,15,0.88)), url('${ev.coverImage}')"`
        : '';

      card.innerHTML = `
        <div class="sc-banner ${ev.category}" ${bannerBg}>
          <div class="sc-banner-top">
            <span class="sc-badge">${ev.category === 'battle' ? 'PLAYABLE BATTLE · 3D' : 'EXPLORABLE SITE · 3D'}</span>
            <span class="sc-year">${ev.year} AD</span>
          </div>
          <div class="sc-title">${ev.title}</div>
        </div>
        <div class="sc-body">
          <div class="sc-meta">${ev.scaleLabel}</div>
          <div class="sc-actions">
            <button class="btn-launch" data-enter="${ev.id}">▶ Запустить 3D</button>
            <button class="btn-pin" data-locate="${ev.id}" title="Показать на карте">◎</button>
          </div>
        </div>
      `;

      card.querySelector(`[data-enter="${ev.id}"]`).addEventListener('click', (e) => {
        e.stopPropagation();
        this.launchEventWithFlyTo(ev);
      });

      card.querySelector(`[data-locate="${ev.id}"]`).addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectEvent(ev.id, true);
      });

      card.addEventListener('click', () => this.selectEvent(ev.id, true));
      container.appendChild(card);
    }

    // Populate secondary chronicles list in left rail
    const chronicleList = document.getElementById('chronicle-list');
    chronicleList.innerHTML = '';
    for (const ev of HISTORICAL_EVENTS.filter((e) => !e.playable)) {
      const item = document.createElement('div');
      item.className = 'chronicle-mini-item';
      item.innerHTML = `<span class="cmi-year">${ev.year}</span><span class="cmi-title">${ev.title}</span>`;
      item.addEventListener('click', () => this.selectEvent(ev.id, true));
      chronicleList.appendChild(item);
    }

    document.getElementById('btn-close-drawer').addEventListener('click', () => this.closeDrawer());
    document.getElementById('btn-asset-drawer').addEventListener('click', () => this.onOpenAssetLibrary?.());
  }

  initTimeline() {
    const slider = document.getElementById('year-slider');
    const ticksEl = document.getElementById('timeline-ticks');
    const markersEl = document.getElementById('timeline-markers');
    const minYear = Number(slider.min);
    const maxYear = Number(slider.max);

    ticksEl.innerHTML = '';
    for (let y = minYear; y <= maxYear; y += 50) {
      const span = document.createElement('span');
      span.textContent = `${y}`;
      ticksEl.appendChild(span);
    }

    markersEl.innerHTML = '';
    for (const ev of HISTORICAL_EVENTS) {
      const pct = ((ev.year - minYear) / (maxYear - minYear)) * 100;
      const dot = document.createElement('button');
      dot.className = `tl-dot ${ev.playable ? 'playable' : ''}`;
      dot.style.left = `${pct}%`;
      dot.title = `${ev.year} — ${ev.title}`;
      dot.addEventListener('click', () => {
        slider.value = String(ev.year);
        this.updateYear(ev.year);
        this.selectEvent(ev.id, true);
      });
      markersEl.appendChild(dot);
    }

    slider.addEventListener('input', () => this.updateYear(Number(slider.value)));

    document.querySelectorAll('[data-jump-event]').forEach((btn) => {
      btn.addEventListener('click', () => this.selectEvent(btn.dataset.jumpEvent, true));
    });
  }

  initFilters() {
    const chips = document.querySelectorAll('#category-filters .chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        this.currentFilter = chip.dataset.filter;
        this.refreshMarkerVisibility();
      });
    });
  }

  updateYear(year) {
    this.currentYear = year;
    document.getElementById('current-year-display').textContent = `${year}`;
    document.getElementById('era-name-display').textContent = getEraLabel(year);

    for (const { realm, poly } of this.realmLayers.values()) {
      const active = year >= realm.from && year <= realm.to;
      if (active && !this.map.hasLayer(poly)) poly.addTo(this.map);
      else if (!active && this.map.hasLayer(poly)) this.map.removeLayer(poly);
    }
    this.refreshMarkerVisibility();
  }

  refreshMarkerVisibility() {
    for (const { ev, marker } of this.markers.values()) {
      const matchesFilter =
        this.currentFilter === 'all' ||
        (this.currentFilter === 'playable' && ev.playable) ||
        ev.category === this.currentFilter;

      if (!matchesFilter) {
        if (this.map.hasLayer(marker)) this.map.removeLayer(marker);
        continue;
      }
      if (!this.map.hasLayer(marker)) marker.addTo(this.map);

      const el = marker.getElement();
      const pin = el?.querySelector('.marker-pin');
      if (!pin) continue;

      const dist = Math.abs(ev.year - this.currentYear);
      pin.classList.toggle('dimmed', !ev.playable && dist > 110);
    }
  }

  selectEvent(eventId, fly = true) {
    const ev = HISTORICAL_EVENTS.find((e) => e.id === eventId);
    if (!ev) return;
    this.selectedEventId = eventId;

    const slider = document.getElementById('year-slider');
    slider.value = String(ev.year);
    this.updateYear(ev.year);

    if (fly) {
      this.map.flyTo([ev.lat, ev.lng], Math.max(this.map.getZoom(), 6), { duration: 0.85 });
    }
    this.renderDrawer(ev);
  }

  renderDrawer(ev) {
    const drawer = document.getElementById('event-drawer');
    const content = document.getElementById('event-drawer-content');
    drawer.classList.remove('hidden');

    const roleHtml = ev.roles
      ? `
        <div>
          <div class="stat-label" style="margin-bottom:6px;">СТОРОНА УЧАСТИЯ</div>
          <div class="role-selector" id="drawer-role-selector">
            ${ev.roles
              .map(
                (r) => `
              <button class="role-btn ${(this.selectedRoleByEvent[ev.id] || ev.roles[0].id) === r.id ? 'active' : ''}" data-role="${r.id}">
                ${r.label}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

    const ctaHtml = ev.playable
      ? `
        ${roleHtml}
        <button id="btn-drawer-enter-3d" class="btn-enter-3d">
          ${ev.category === 'battle' ? '⚔ ВОЙТИ В БИТВУ (3D PBR WEBGL)' : '🏛 ИССЛЕДОВАТЬ СТРОЙКУ (3D PBR WEBGL)'}
        </button>
      `
      : `
        <div class="coming-soon-box">
          <strong>Хроника в архиве карты</strong><br />
          Эта точка нанесена на карту с историческими источниками. Полностью интерактивны сейчас две 3D-сцены: <strong>Битва при Гастингсе (1066)</strong> и <strong>Строительство Пизанской башни (1173)</strong>.
        </div>
      `;

    content.innerHTML = `
      <div class="drawer-kicker">${ev.dateDisplay} · ${ev.category === 'battle' ? 'СРАЖЕНИЕ' : 'АРХИТЕКТУРА'}</div>
      <h2 class="drawer-title">${ev.title}</h2>
      <div class="drawer-loc">◎ ${ev.location}</div>
      <p class="drawer-summary">${ev.summary}</p>
      <div class="stats-grid">
        ${ev.stats
          .map(
            (s) => `
          <div class="stat-box">
            <div class="stat-label">${s.label}</div>
            <div class="stat-val">${s.value}</div>
          </div>
        `
          )
          .join('')}
      </div>
      ${ctaHtml}
      <div>
        <div class="stat-label" style="margin-bottom:7px;">ДОКУМЕНТАЛЬНЫЕ ИСТОЧНИКИ</div>
        <div class="sources-list">
          ${ev.sources
            .map(
              (src) => `
            <div class="source-item">
              <strong>${src.title}</strong>
              ${src.detail}
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    if (ev.roles) {
      content.querySelectorAll('#drawer-role-selector .role-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedRoleByEvent[ev.id] = btn.dataset.role;
          content.querySelectorAll('#drawer-role-selector .role-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
        });
      });
    }

    const enterBtn = content.querySelector('#btn-drawer-enter-3d');
    if (enterBtn) {
      enterBtn.addEventListener('click', () => this.launchEventWithFlyTo(ev));
    }
  }

  launchEventWithFlyTo(ev) {
    const role = this.selectedRoleByEvent[ev.id] || (ev.roles ? ev.roles[0].id : 'explorer');
    this.map.flyTo([ev.lat, ev.lng], Math.min(ev.zoom || 10, 11), { duration: 0.7 });
    setTimeout(() => {
      this.onEnterEvent(ev, { role });
    }, 450);
  }

  closeDrawer() {
    document.getElementById('event-drawer').classList.add('hidden');
    this.selectedEventId = null;
  }

  invalidateSize() {
    setTimeout(() => this.map.invalidateSize(), 60);
  }
}
