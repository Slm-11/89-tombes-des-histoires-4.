/* =====================================================================
   Cerdon – Les tombes qui racontent
   Application statique (aucune dépendance, aucun build).
   Pages : #accueil  #cimetiere[/id]  #parcours[/id]  #memoire  #ressources
   ===================================================================== */
'use strict';

/* ---------- Utilitaires ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const natOf = id => NATIONALITIES.find(n => n.id === id) || NATIONALITIES[NATIONALITIES.length - 1];
const personById = id => PEOPLE.find(p => p.id === id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safeGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* ---------- Traduction de l'interface (FR / EN) ---------- */
const I18N = {
  fr: {
    tagline: 'Les tombes qui racontent', search: 'Rechercher un nom…',
    'nav.home': 'Accueil', 'nav.cemetery': 'Le cimetière', 'nav.stories': 'Les histoires', 'nav.memory': 'La mémoire', 'nav.resources': 'Ressources',
    heroTitle: 'Un cimetière, des histoires, venues d’ailleurs.',
    heroSub: '89 tombes. Des résistants. Des nationalités différentes. Cliquez sur une tombe pour découvrir leur histoire.',
    heroTag1: 'Ils sont morts', heroTag2: 'en France', heroTag3: 'pour la liberté.',
    filterTitle: 'Filtrer par nationalité', all: 'Tous',
    infoBox: 'Sur les 89 tombes, plusieurs nationalités sont représentées : Espagnols, Polonais, Italiens, Russes et Nord-Africains.',
    clickHint: 'Clique sur une tombe pour en savoir plus.',
    aerial: 'Vue aérienne', illustrated: 'Vue illustrée', situation: 'Voir la situation', zoomIn: 'Zoom avant', zoomOut: 'Zoom arrière',
    grave: 'Tombe n°', back: 'Retour au plan', born: 'Né le', died: 'Décédé le', at: 'à',
    tabStory: 'Son histoire', tabDocs: 'Documents', tabPhotos: 'Photos', tabSources: 'Sources',
    before: 'Avant la guerre', inFrance: 'En France', resistance: 'La Résistance', end: 'La fin',
    seeRoute: 'Voir son parcours →', noItems: 'Rien à afficher pour l’instant.', sample: 'Fiche d’exemple',
    introTitle: 'Choisissez une tombe', introText: 'Sélectionnez une épingle sur le plan pour découvrir la personne qui repose ici.',
    tlNote: 'Une histoire qui commence bien avant la tombe…', tlNote2: 'Et si vous découvriez leur histoire ?',
    route: 'Son parcours', docsMenu: 'Documents d’archives', photosMenu: 'Photos', sourcesMenu: 'Sources', brief: 'En bref',
    download: 'Télécharger sa fiche complète', play: '▶ Lecture automatique', pause: '❚❚ Pause', overview: 'Vue d’ensemble',
    legendTitle: 'Légende', mainRoute: 'Parcours principal', escapeRoute: 'Parcours de fuite', chooseStory: 'Choisir une histoire',
    noRouteTitle: 'Parcours en cours d’écriture', noRouteText: 'Le parcours détaillé de cette personne n’a pas encore été renseigné. Ajoutez ses étapes dans js/data.js.',
    spain: 'ESPAGNE', france: 'FRANCE', swiss: 'SUISSE', foot: 'Mémorial numérique – les données « fiche d’exemple » sont à remplacer par les données historiques vérifiées.',
    noResult: 'Aucun résultat'
  },
  en: {
    tagline: 'The graves that tell stories', search: 'Search a name…',
    'nav.home': 'Home', 'nav.cemetery': 'The cemetery', 'nav.stories': 'The stories', 'nav.memory': 'Remembrance', 'nav.resources': 'Resources',
    heroTitle: 'One cemetery, stories from elsewhere.',
    heroSub: '89 graves. Resistance fighters. Different nationalities. Click a grave to discover their story.',
    heroTag1: 'They died', heroTag2: 'in France', heroTag3: 'for freedom.',
    filterTitle: 'Filter by nationality', all: 'All',
    infoBox: 'Among the 89 graves, several nationalities are represented: Spanish, Polish, Italian, Russian and North African.',
    clickHint: 'Click a grave to learn more.',
    aerial: 'Aerial view', illustrated: 'Illustrated view', situation: 'See location', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
    grave: 'Grave no.', back: 'Back to the plan', born: 'Born', died: 'Died', at: 'in',
    tabStory: 'His story', tabDocs: 'Documents', tabPhotos: 'Photos', tabSources: 'Sources',
    before: 'Before the war', inFrance: 'In France', resistance: 'The Resistance', end: 'The end',
    seeRoute: 'See the journey →', noItems: 'Nothing to show yet.', sample: 'Sample record',
    introTitle: 'Pick a grave', introText: 'Select a pin on the plan to discover the person who rests here.',
    tlNote: 'A story that begins long before the grave…', tlNote2: 'Shall we discover their story?',
    route: 'The journey', docsMenu: 'Archive documents', photosMenu: 'Photos', sourcesMenu: 'Sources', brief: 'In brief',
    download: 'Download the full record', play: '▶ Autoplay', pause: '❚❚ Pause', overview: 'Overview',
    legendTitle: 'Legend', mainRoute: 'Main route', escapeRoute: 'Escape route', chooseStory: 'Choose a story',
    noRouteTitle: 'Journey being written', noRouteText: 'This person’s detailed journey has not been entered yet. Add the steps in js/data.js.',
    spain: 'SPAIN', france: 'FRANCE', swiss: 'SWITZERLAND', foot: 'Digital memorial – “sample record” data must be replaced with verified historical data.',
    noResult: 'No result'
  }
};
let lang = safeGet('lang') === 'en' ? 'en' : 'fr';   // site français par défaut, anglais via le drapeau
const t = k => (I18N[lang] && I18N[lang][k]) || I18N.fr[k] || k;
const natName = n => n[lang] || n.fr;
const stepTypeName = k => STEP_TYPES[k][lang] || STEP_TYPES[k].fr;

/* ---------- État ---------- */
const state = { filter: 'all', selected: 'jose-martinez', tab: 'story', hlBlock: null, hlTl: null, aerial: false, routeTab: 'route' };

/* ---------- Bords « papier déchiré » ---------- */
function tornPolygon(seed, n = 34, amp = 0.9) {
  const r = rng(seed), pts = [];
  for (let i = 0; i <= n; i++) pts.push(`${(i / n * 100).toFixed(2)}% ${(r() * amp).toFixed(2)}%`);
  for (let i = 1; i < n / 2; i++) pts.push(`${(100 - r() * amp * 0.5).toFixed(2)}% ${(i / (n / 2) * 100).toFixed(2)}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n * 100).toFixed(2)}% ${(100 - r() * amp).toFixed(2)}%`);
  for (let i = n / 2 - 1; i > 0; i--) pts.push(`${(r() * amp * 0.5).toFixed(2)}% ${(i / (n / 2) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(',')})`;
}
function applyTorn(root = document) {
  $$('.paper[data-torn]', root).forEach((el, i) => { el.style.clipPath = tornPolygon(7 + i * 13 + (el.dataset.torn | 0)); });
}

/* ---------- Pictogrammes / placeholders ---------- */
const silhouette = `<svg viewBox="0 0 100 110" aria-hidden="true"><circle cx="50" cy="36" r="20" fill="#e9dcc0"/><path d="M12 108c2-30 18-44 38-44s36 14 38 44z" fill="#e9dcc0"/></svg>`;
const phHTML = (label = '') => `<div class="ph" role="img" aria-label="${esc(label)}">${silhouette}</div>`;
/* <img> avec repli automatique sur le placeholder si le fichier n'existe pas */
const imgHTML = (src, alt) => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
/* repli automatique : une image introuvable est remplacée par la silhouette */
document.addEventListener('error', e => { const el = e.target; if (el && el.tagName === 'IMG' && el.closest('#app')) el.outerHTML = phHTML(el.alt); }, true);

/* ---------- Scène illustrée (bandeau du haut) ---------- */
function heroScene(h = 210) {
  const r = rng(11);
  let cypress = '';
  for (let i = 0; i < 46; i++) {
    const x = r() * 1536, hh = 40 + r() * 70, w = 10 + r() * 12, y = h - 30 - r() * 22;
    if (x > 560 && x < 1040) continue;
    cypress += `<path d="M${x} ${y} q${-w} ${-hh * .5} 0 ${-hh} q${w} ${hh * .5} 0 ${hh}z" fill="${i % 3 ? '#16301f' : '#1f3d26'}"/>`;
  }
  let rows = '';
  for (let i = 0; i < 7; i++) {
    const y = h - 62 + i * 9, spread = 10 + i * 40;
    rows += `<rect x="${430 - spread}" y="${y}" width="${676 + spread * 2}" height="5" fill="#cfc9b4" opacity="${.35 + i * .08}"/>`;
  }
  return `<svg class="scene" viewBox="0 0 1536 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2b52"/><stop offset=".45" stop-color="#7b5b7d"/><stop offset=".78" stop-color="#e98d55"/><stop offset="1" stop-color="#f6c76f"/></linearGradient>
    <radialGradient id="sun" cx=".6" cy=".7" r=".55"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></radialGradient>
    <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#0b1626" stop-opacity=".78"/><stop offset=".42" stop-color="#0b1626" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1536" height="${h}" fill="url(#sky)"/><rect width="1536" height="${h}" fill="url(#sun)"/>
  <path d="M0 ${h - 70} L120 ${h - 118} 230 ${h - 90} 360 ${h - 135} 520 ${h - 95} 650 ${h - 125} 820 ${h - 100} 980 ${h - 140} 1120 ${h - 105} 1290 ${h - 130} 1536 ${h - 90} V${h}H0z" fill="#5b5c86"/>
  <path d="M0 ${h - 50} Q200 ${h - 92} 420 ${h - 58} T820 ${h - 62} T1250 ${h - 56} T1536 ${h - 66} V${h}H0z" fill="#3d5b44"/>
  ${cypress}
  <path d="M0 ${h - 26} Q400 ${h - 44} 800 ${h - 30} T1536 ${h - 28} V${h}H0z" fill="#1a3322"/>
  <g>
    <rect x="690" y="${h - 112}" width="156" height="34" fill="#d9cfb6"/><rect x="710" y="${h - 78}" width="116" height="26" fill="#c8bda2"/>
    <rect x="752" y="${h - 190}" width="32" height="82" fill="#e6dcc3"/><rect x="730" y="${h - 176}" width="76" height="16" fill="#e6dcc3"/>
    <rect x="766" y="${h - 76}" width="4" height="0" fill="#000"/><rect x="755" y="${h - 70}" width="26" height="18" fill="#2a3042"/>
    ${rows}
  </g>
  <rect width="1536" height="${h}" fill="url(#shade)"/>
  <g transform="translate(1410 ${h - 128})"><circle cx="30" cy="14" r="13" fill="#162036"/><path d="M12 8q18-18 36 0z" fill="#162036"/><path d="M2 128q4-82 28-84t30 84z" fill="#162036"/></g>
  <g transform="translate(1496 ${h - 150})"><rect width="5" height="150" fill="#222"/><rect x="5" y="6" width="22" height="38" fill="#2d4ca8"/><rect x="27" y="6" width="22" height="38" fill="#f3f3f3"/><rect x="49" y="6" width="22" height="38" fill="#d3202f"/></g>
  </svg>`;
}

/* ---------- Plan illustré du cimetière ---------- */
function planSVG() {
  const r = rng(5);
  let trees = '';
  for (let i = 0; i < 130; i++) {
    const x = r() * 800, y = r() * 560, rad = 10 + r() * 15;
    if (x > 78 && x < 722 && y > 82 && y < 532) continue;
    trees += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="var(--tree)"/><circle cx="${(x - 3).toFixed(0)}" cy="${(y - 4).toFixed(0)}" r="${(rad * .6).toFixed(0)}" fill="var(--tree2)"/>`;
  }
  let bushes = '';
  for (let i = 0; i < 18; i++) bushes += `<circle cx="${(100 + r() * 600).toFixed(0)}" cy="${(r() > .5 ? 100 : 512) + r() * 8}" r="${(5 + r() * 4).toFixed(0)}" fill="var(--tree2)"/>`;
  const block = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#graves)" stroke="#00000033"/>`;
  return `<svg viewBox="0 0 800 560" preserveAspectRatio="none" role="img" aria-label="Plan illustré du cimetière de Cerdon">
  <defs>
    <pattern id="graves" width="13" height="22" patternUnits="userSpaceOnUse"><rect width="13" height="22" fill="var(--grass2)"/><rect x="3" y="2" width="7" height="17" rx="1.5" fill="var(--stone)"/><rect x="3" y="2" width="7" height="3" fill="#fff" opacity=".55"/><rect x="5.5" y="5" width="2" height="12" fill="#0002"/></pattern>
    <filter id="grain"><feTurbulence baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .08 0"/></filter>
  </defs>
  <rect width="800" height="560" fill="var(--ground)"/>
  ${trees}
  <rect x="78" y="80" width="644" height="452" rx="10" fill="var(--path)"/>
  <rect x="92" y="94" width="616" height="424" rx="6" fill="var(--grass)"/>
  <rect x="384" y="40" width="32" height="480" fill="var(--path)"/>
  <rect x="92" y="283" width="616" height="26" fill="var(--path)"/>
  ${block(104, 108, 262, 164)}${block(434, 108, 262, 164)}${block(104, 320, 262, 186)}${block(434, 320, 262, 186)}
  ${bushes}
  <g><rect x="330" y="236" width="140" height="56" rx="4" fill="#3d5a34"/><rect x="384" y="226" width="32" height="70" fill="#cfc7b0" stroke="#00000044"/><rect x="392" y="206" width="16" height="30" fill="#e2dac4" stroke="#00000044"/></g>
  <g fill="var(--path)"><rect x="330" y="36" width="140" height="10"/><rect x="340" y="46" width="120" height="8"/><rect x="350" y="54" width="100" height="8"/><rect x="360" y="62" width="80" height="8"/><rect x="370" y="70" width="60" height="8"/></g>
  <g><rect x="398" y="20" width="3" height="58" fill="#e6e0d0"/><rect x="401" y="22" width="16" height="9" fill="#2d4ca8"/><rect x="401" y="31" width="16" height="9" fill="#f3f3f3"/><rect x="401" y="40" width="16" height="9" fill="#d3202f" opacity="0"/></g>
  <g><rect x="396" y="466" width="8" height="40" fill="#e6e0d0"/></g>
  <rect width="800" height="560" filter="url(#grain)" opacity=".7"/>
  </svg>`;
}

const franceMini = `<svg viewBox="0 0 150 120" aria-hidden="true"><rect width="150" height="120" fill="#cbd8d4"/>
  <path d="M42 16l26-8 24 6 22 10-4 18 10 14-6 22-18 12-8 22-26 4-24-12-12-24 6-20-10-14z" fill="#d9cfa8" stroke="#8a7b57" stroke-width="1.5"/>
  <path d="M96 56l14-4 4 10-10 8z" fill="#bfae7c" opacity=".7"/>
  <g transform="translate(96 60)"><path d="M0 0c-6-8-9-12-9-17a9 9 0 1 1 18 0c0 5-3 9-9 17z" fill="#111"/><circle cy="-17" r="3.2" fill="#fff"/></g>
  <text x="76" y="84" font-family="Caveat, cursive" font-size="17" font-weight="700" fill="#222">Cerdon</text></svg>`;
const compassSVG = `<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M15 3l7 24-7-6-7 6z" fill="#e6e0d0" stroke="#e6e0d0"/><text x="15" y="35" text-anchor="middle" font-size="9" fill="#e6e0d0" font-family="Lora">N</text></svg>`;

/* =====================================================================
   PAGE : LE CIMETIÈRE
   ===================================================================== */
function renderCimetiere(id) {
  if (id && personById(id)) { state.selected = id; state.tab = 'story'; }
  const natButtons = [{ id: 'all', color: '#101820', fr: 'Tous', en: 'All' }, ...NATIONALITIES].map(n => {
    const count = n.id === 'all' ? PEOPLE.length : PEOPLE.filter(p => p.nationality === n.id).length;
    return `<li><button class="nat" type="button" data-nat="${n.id}" aria-pressed="${state.filter === n.id}">
      <span class="dot" style="background:${n.color}${n.id === 'all' ? ';box-shadow:inset 0 0 0 5px #0b1524,0 0 0 2px #fff' : ''}"></span><span>${n.id === 'all' ? t('all') : esc(natName(n))}</span><span class="count">${count}</span></button></li>`;
  }).join('');

  const pins = PEOPLE.map(p => `<button class="pin" type="button" data-id="${p.id}" style="left:${p.mapPosition.x}%;top:${p.mapPosition.y}%;--c:${natOf(p.nationality).color}" aria-label="${esc(p.name)} – ${t('grave')} ${p.graveNumber}">
      <span class="head"></span><span class="tip">${t('grave')} ${p.graveNumber}</span></button>`).join('');

  const tl = TIMELINE.map(i => `<li style="list-style:none"><button class="tl" type="button" data-tl="${i.id}" aria-pressed="false">
      <span class="thumb" aria-hidden="true">${i.icon}</span><span class="node"></span><b>${lang === 'en' ? i.en : i.fr}</b><small>${lang === 'en' ? i.enSub : i.frSub}</small></button></li>`).join('');

  $('#app').innerHTML = `<div class="page-enter">
    <section class="hero" aria-label="${t('heroTitle')}">
      ${heroScene(236)}
      <div class="hero-text"><h1>${t('heroTitle')}</h1><p>${t('heroSub')} <span class="arrow" aria-hidden="true">↙</span></p></div>
      <div class="hero-tag" aria-hidden="true">${t('heroTag1')}<b>${t('heroTag2')}</b>${t('heroTag3')} 🌿</div>
    </section>

    <div class="cim-grid">
      <aside class="panel dark filter" aria-label="${t('filterTitle')}">
        <h2>${t('filterTitle')}</h2>
        <ul>${natButtons}</ul>
        <div class="info-box"><i aria-hidden="true">i</i><p style="margin:0">${t('infoBox')}</p></div>
        <p class="hint"><span>${t('clickHint')}</span><span class="hand" aria-hidden="true">☝</span></p>
      </aside>

      <section class="plan" aria-label="Plan du cimetière">
        <div class="plan-viewport" id="plan-vp">
          <div class="plan-stage ${state.aerial ? 'aerial' : ''}" id="plan-stage">${planSVG()}${pins}</div>
        </div>
        <div class="plan-ctl"><button type="button" id="zin" aria-label="${t('zoomIn')}">+</button><button type="button" id="zout" aria-label="${t('zoomOut')}">−</button></div>
        <button class="aerial-btn" type="button" id="aerial" aria-pressed="${state.aerial}">📍 <span>${state.aerial ? t('illustrated') : t('aerial')}</span></button>
        <div class="compass" aria-label="Nord">${compassSVG}</div>
        <div class="minimap">${franceMini}<a href="https://www.openstreetmap.org/#map=14/46.0937/5.4082" target="_blank" rel="noopener">${t('situation')} ↗</a></div>
      </section>

      <aside class="person" id="person" aria-live="polite"></aside>
    </div>

    <section class="timeline-wrap" aria-label="Chronologie">
      <div class="timeline-grid">
        <p class="tl-note l">${t('tlNote')}</p>
        <ol class="timeline">${tl}</ol>
        <p class="tl-note r">${t('tlNote2')}</p>
      </div>
    </section>
    <footer class="site-footer">${t('foot')}</footer>
  </div>`;
  applyTorn();
  initPlan();
  renderPerson();
  updatePins();

  /* filtre */
  $('.filter ul').addEventListener('click', e => {
    const b = e.target.closest('[data-nat]'); if (!b) return;
    state.filter = b.dataset.nat;
    $$('.filter .nat').forEach(x => x.setAttribute('aria-pressed', x === b));
    updatePins();
  });
  /* épingles */
  $('#plan-stage').addEventListener('click', e => {
    const pin = e.target.closest('.pin'); if (!pin) return;
    state.selected = pin.dataset.id; state.tab = 'story'; state.hlBlock = null; state.hlTl = null;
    updatePins(); renderPerson(); updateTimeline();
    if (matchMedia('(max-width:1060px)').matches) $('#person').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  /* vue aérienne */
  $('#aerial').addEventListener('click', e => {
    state.aerial = !state.aerial;
    $('#plan-stage').classList.toggle('aerial', state.aerial);
    e.currentTarget.setAttribute('aria-pressed', state.aerial);
    $('span', e.currentTarget).textContent = state.aerial ? t('illustrated') : t('aerial');
  });
  /* frise */
  $('.timeline').addEventListener('click', e => {
    const b = e.target.closest('[data-tl]'); if (!b) return;
    const item = TIMELINE.find(x => x.id === b.dataset.tl);
    if (!state.selected) state.selected = 'jose-martinez';
    const same = state.hlTl === item.id;
    state.hlTl = same ? null : item.id; state.hlBlock = same ? null : item.block; state.tab = 'story';
    renderPerson(); updateTimeline();
    const blk = $(`.story-block[data-block="${state.hlBlock}"]`);
    if (blk) blk.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  });
}

function updatePins() {
  $$('#plan-stage .pin').forEach(pin => {
    const p = personById(pin.dataset.id);
    pin.classList.toggle('dim', state.filter !== 'all' && p.nationality !== state.filter);
    pin.classList.toggle('sel', pin.dataset.id === state.selected);
  });
}
function updateTimeline() { $$('.tl').forEach(b => b.setAttribute('aria-pressed', b.dataset.tl === state.hlTl)); }

/* Zoom + déplacement du plan */
function initPlan() {
  const vp = $('#plan-vp'), st = $('#plan-stage'); if (!vp) return;
  let s = 1, x = 0, y = 0;
  const clamp = () => {
    const sw = st.offsetWidth * s, sh = st.offsetHeight * s;
    x = Math.min(0, Math.max(vp.clientWidth - sw, x));
    y = Math.min(0, Math.max(vp.clientHeight - sh, y));
  };
  const apply = () => { clamp(); st.style.transform = `translate(${x}px,${y}px) scale(${s})`; st.style.setProperty('--inv', (1 / s).toFixed(3)); };
  let first = true;
  const fit = () => {
    const w = vp.clientWidth, h = vp.clientHeight;
    st.style.width = Math.max(w, h * 800 / 560) + 'px';
    if (first && s === 1) { x = (w - st.offsetWidth) / 2; first = false; }
    apply();
  };
  const zoomAt = (cx, cy, ns) => {
    ns = Math.min(3.5, Math.max(1, ns));
    x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; apply();
  };
  fit();
  new ResizeObserver(fit).observe(vp);
  $('#zin').onclick = () => zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, s * 1.35);
  $('#zout').onclick = () => zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, s / 1.35);
  vp.addEventListener('wheel', e => {
    e.preventDefault();
    const b = vp.getBoundingClientRect();
    zoomAt(e.clientX - b.left, e.clientY - b.top, s * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
  }, { passive: false });
  let drag = null;
  vp.addEventListener('pointerdown', e => {
    if (e.target.closest('.pin')) return;
    drag = { px: e.clientX, py: e.clientY, x, y }; vp.classList.add('dragging'); vp.setPointerCapture(e.pointerId);
  });
  vp.addEventListener('pointermove', e => { if (!drag) return; x = drag.x + e.clientX - drag.px; y = drag.y + e.clientY - drag.py; apply(); });
  const end = () => { drag = null; vp.classList.remove('dragging'); };
  vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
  vp.addEventListener('keydown', e => { if (e.key === '+') $('#zin').click(); if (e.key === '-') $('#zout').click(); });
}

/* Fiche personne */
function renderPerson() {
  const box = $('#person'); if (!box) return;
  const p = personById(state.selected);
  if (!p) {
    box.innerHTML = `<div class="intro"><h2>${t('introTitle')}</h2><p>${t('introText')}</p></div>`;
    return;
  }
  const nat = natOf(p.nationality);
  const blocks = [['before', '🏠'], ['inFrance', '✈'], ['resistance', '👥'], ['end', '✝']];
  const tabs = [['story', 'tabStory'], ['docs', 'tabDocs'], ['photos', 'tabPhotos'], ['sources', 'tabSources']];
  let body = '';
  if (state.tab === 'story') {
    body = blocks.map(([k, ic]) => `<div class="story-block ${state.hlBlock === k ? 'hl' : ''}" data-block="${k}"><div class="ic" aria-hidden="true">${ic}</div><div><h3>${t(k)}</h3><p>${esc(p.story[k])}</p></div></div>`).join('')
      + `<div class="brush">« ${esc(p.quote)} »</div>`
      + (p.steps.length ? `<div class="actions"><a class="btn light" href="#parcours/${p.id}">${t('seeRoute')}</a></div>` : '');
  } else if (state.tab === 'docs') {
    body = p.documents.length ? `<ul class="plain">${p.documents.map(d => `<li><b>${esc(d.title)}</b><br><small>${esc(d.ref || '')}</small></li>`).join('')}</ul>` : `<p class="empty">${t('noItems')}</p>`;
  } else if (state.tab === 'photos') {
    body = p.photos.length ? `<div class="photo-grid">${p.photos.map(src => `<div class="stamp">${imgHTML(src, p.name)}</div>`).join('')}</div>` : `<p class="empty">${t('noItems')}</p>`;
  } else {
    body = p.sources.length ? `<ul class="plain">${p.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a></li>`).join('')}</ul>` : `<p class="empty">${t('noItems')}</p>`;
  }
  box.innerHTML = `
    <div class="person-head">
      <button class="back" type="button" id="back">← ${t('back')}</button>
      <h2>${esc(p.name)}</h2>
      <ul class="meta">
        <li><span class="flag-sq" style="background:${nat.flag}"></span><b>${esc(natName(nat).replace(/s$/, ''))}</b></li>
        <li><span class="ic" aria-hidden="true">📅</span><span>${t('born')} ${esc(p.birth.date)}<br>${t('at')} ${esc(p.birth.place)}</span></li>
        <li><span class="ic" aria-hidden="true">✝</span><span>${t('died')} ${esc(p.death.date)}<br>${t('at')} ${esc(p.death.place)}</span></li>
        <li><span class="ic" aria-hidden="true">🪦</span><span>${t('grave')} ${p.graveNumber}</span></li>
      </ul>
      ${p.sample ? `<span class="sample-badge">${t('sample')}</span>` : ''}
      <figure class="polaroid" style="margin:0"><span class="tape"></span>${imgHTML(p.portrait, p.name)}<figcaption>${esc(p.name)}<br>(${esc(p.years)})</figcaption></figure>
    </div>
    <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab" role="tab" type="button" data-tab="${k}" aria-selected="${state.tab === k}">${t(l)}</button>`).join('')}</div>
    <div class="tabpanel paper" data-torn="3" role="tabpanel">${body}</div>`;
  applyTorn(box);
  $('#back').onclick = () => { state.selected = null; state.hlBlock = null; state.hlTl = null; updatePins(); renderPerson(); updateTimeline(); };
  $$('.tab', box).forEach(b => b.onclick = () => { state.tab = b.dataset.tab; renderPerson(); });
}

/* =====================================================================
   PAGE : LES HISTOIRES / PARCOURS
   ===================================================================== */
const R = { i: -1, revealed: -1, playing: false, timer: null, lock: false, vb: [0, 0, 800, 760], raf: 0, person: null, io: null };

function curve(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dy) >= Math.abs(dx) * .6) return `M${a.x} ${a.y} C${a.x} ${a.y + dy * .55} ${b.x} ${b.y - dy * .55} ${b.x} ${b.y}`;
  return `M${a.x} ${a.y} C${a.x + dx * .55} ${a.y} ${b.x - dx * .55} ${b.y} ${b.x} ${b.y}`;
}

function routeBase() {
  return `
  <defs>
    <linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fb06a"/><stop offset=".5" stop-color="#6f9a55"/><stop offset="1" stop-color="#3f7040"/></linearGradient>
    <linearGradient id="spain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8c18d"/><stop offset="1" stop-color="#b9b27a"/></linearGradient>
    <radialGradient id="ainglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c9e29a" stop-opacity=".75"/><stop offset="1" stop-color="#c9e29a" stop-opacity="0"/></radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="noise"><feTurbulence baseFrequency=".8" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .1 0"/></filter>
  </defs>
  <rect x="-300" y="-100" width="1400" height="1200" fill="url(#land)"/>
  <path d="M0 0H330C300 60 270 120 250 190 220 260 180 300 150 360 110 410 60 400 0 420Z" fill="url(#spain)"/>
  <path d="M520 0H800V300C740 280 700 330 660 380 620 330 640 250 600 190 570 130 540 60 520 0Z" fill="#9fb9a6" opacity=".55"/>
  <g filter="url(#soft)" opacity=".85"><ellipse cx="610" cy="470" rx="170" ry="130" fill="#2f5e3a"/><ellipse cx="690" cy="610" rx="120" ry="130" fill="#315f4c"/><ellipse cx="420" cy="360" rx="90" ry="60" fill="#a8c47a"/></g>
  <ellipse cx="560" cy="600" rx="230" ry="190" fill="url(#ainglow)"/>
  <g fill="#2b5a38" opacity=".75"><path d="M640 330l30-60 30 60zM600 380l36-70 36 70zM690 400l28-56 28 56zM650 470l34-66 34 66zM700 520l30-60 30 60zM620 560l30-60 30 60zM680 640l34-64 34 64z"/></g>
  <path d="M800 396C740 400 700 420 640 440 600 456 560 470 520 520" fill="none" stroke="#5aa0c9" stroke-width="7" stroke-linecap="round" opacity=".9"/>
  <path d="M250 560C300 540 330 600 380 640S470 700 520 740" fill="none" stroke="#5aa0c9" stroke-width="5" stroke-linecap="round" opacity=".75"/>
  <path d="M760 250c20-6 36 6 28 24-8 16-30 8-40-4-4-10 4-16 12-20z" fill="#5aa0c9" opacity=".85"/>
  <path d="M215 150C300 150 380 190 470 180 560 170 640 190 700 160" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5" opacity=".35"/>
  <rect x="-300" y="-100" width="1400" height="1200" filter="url(#noise)"/>
  <g font-family="Lora,serif" fill="#1c2a1a" letter-spacing="2">
    <text x="214" y="72" font-size="22" font-weight="700" fill="#2b2418" opacity=".85">${t('spain')}</text>
    <text x="205" y="300" font-size="17" opacity="0"></text>
    <text x="690" y="180" text-anchor="end" font-size="22" font-weight="700" fill="#1f3a52" opacity=".75">${t('swiss')}</text>
    <text x="230" y="238" font-size="0"></text>
    <text x="215" y="535" font-size="46" font-weight="700" fill="#16301d" opacity=".72" letter-spacing="6">AIN</text>
    <text x="395" y="62" font-size="22" font-weight="700" fill="#1f3a22" opacity=".0">${t('france')}</text>
  </g>
  <g font-family="Lora,serif" font-size="14" fill="#fff" stroke="#00000070" stroke-width=".4"><circle cx="150" cy="640" r="4" fill="#111"/><text x="160" y="645" font-weight="700" fill="#0b1b0e" stroke="none">Lyon</text><path d="M168 656l24 10" stroke="#0b1b0e" stroke-width="1.5"/><circle cx="560" cy="548" r="3.5" fill="#fff"/><text x="568" y="552" stroke="none">Nantua</text></g>
  <g transform="translate(152 64)"><circle r="38" fill="#f1e6d0" opacity=".9" stroke="#2a2118"/><path d="M0-34L6 0 0 34-6 0z" fill="#2a2118"/><path d="M-34 0L0-6 34 0 0 6z" fill="#7a1620"/><text y="-42" text-anchor="middle" font-size="12" font-weight="700" fill="#f1e6d0" font-family="Lora">N</text><text y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#f1e6d0" font-family="Lora">S</text><text x="-50" y="4" font-size="12" font-weight="700" fill="#f1e6d0" font-family="Lora">O</text><text x="44" y="4" font-size="12" font-weight="700" fill="#f1e6d0" font-family="Lora">E</text></g>
  <g transform="translate(112 352)"><text x="0" y="-8" font-size="18" font-weight="700" fill="#fff" font-family="Lora" stroke="#0007" stroke-width=".6" letter-spacing="3">${t('france')}</text>
    <path d="M18 22l32-14 34 10 22 22-8 32-30 24-18 36-34-4-26-34 6-34-12-24z" fill="#e6dcc3" stroke="#2a2118" stroke-width="1.2" opacity=".95"/><circle cx="92" cy="74" r="4" fill="#b3202e"/><text x="64" y="64" font-size="12" font-family="Lora" fill="#2a2118">Ain</text></g>`;
}

function renderParcours(id) {
  clearRoute();
  const p = personById(id) || personById('joaquim-uroz');
  R.person = p; R.i = -1; R.revealed = -1; R.vb = [0, 0, 800, 760];
  const nat = natOf(p.nationality);
  const steps = p.steps;
  const pts = steps.map(s => PLACES[s.place]);

  /* tracés */
  let segs = '';
  for (let k = 0; k < steps.length - 1; k++) {
    const col = STEP_TYPES[steps[k].type].color, dashed = steps[k].type === 'evasion';
    segs += `<path class="route-seg ${dashed ? 'dashed' : ''}" data-k="${k}" d="${curve(pts[k], pts[k + 1])}" stroke="${col}"/>`;
  }
  /* marqueurs */
  const marks = steps.map((s, i) => {
    const ty = STEP_TYPES[s.type], pt = pts[i];
    const w = Math.max(s.title.length * 7, s.dates.length * 6.5) + 20, left = pt.x + 24 + w > 790;
    const lx = left ? -24 - w : 24;
    return `<g class="mk hidden" data-i="${i}" transform="translate(${pt.x} ${pt.y})" tabindex="0" role="button" aria-label="${i + 1}. ${esc(s.title)}">
      <circle class="halo" r="30" fill="#ffd96a" opacity=".5"/>
      <circle class="body" r="18" fill="${ty.color}" stroke="#f1e6d0" stroke-width="3"/>
      <text class="ico" y="1">${ty.icon}</text>
      <g class="lab" transform="translate(${lx} -20)"><rect width="${w}" height="40" rx="6"/><text class="t" x="9" y="17">${esc(s.title)}</text><text class="d" x="9" y="33">${esc(s.dates)}</text></g>
    </g>`;
  }).join('');

  const used = [...new Set(steps.map(s => s.type))];
  const legendTypes = Object.keys(STEP_TYPES);
  const legend = `<div class="legend" aria-label="${t('legendTitle')}"><ul>
    ${legendTypes.map(k => `<li><span class="sw" style="background:${STEP_TYPES[k].color}"></span>${esc(stepTypeName(k))}</li>`).join('')}
    <li><span class="ln"></span>${t('mainRoute')}</li><li><span class="ln d"></span>${t('escapeRoute')}</li></ul></div>`;

  const stories = PEOPLE.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('');

  $('#app').innerHTML = `<div class="route-grid page-enter">
    <aside class="route-left" aria-label="${esc(p.name)}">
      <label style="font-size:12px;opacity:.8">${t('chooseStory')}
        <select id="who" style="width:100%;margin-top:4px;background:#0b1524;color:#f1e6d0;border:1px solid var(--line);border-radius:8px;padding:7px;font-family:var(--serif)">${stories}</select></label>
      <a class="back" href="#cimetiere/${p.id}" style="text-decoration:none">← ${t('back')}</a>
      <div class="portrait">
        <figure class="stamp" style="margin:0">${imgHTML(p.portrait, p.name)}</figure>
        <div><h2>${esc(p.name)}</h2>
          <div class="nat"><span class="flag-sq" style="background:${nat.flag}"></span><span>${esc(natName(nat).replace(/s$/, ''))}</span></div>
          <div class="small"><b>${esc(p.years)}</b><br>${t('grave')} ${p.graveNumber}<br>${esc(p.death.place)}</div>
          ${p.sample ? `<span class="sample-badge">${t('sample')}</span>` : ''}</div>
      </div>
      <p class="quote-hand">« ${esc(p.quote)} »<small>${esc(p.name)}</small></p>
      <div class="side-menu" role="tablist">
        ${[['route', '🧭', 'route'], ['docs', '🗂', 'docsMenu'], ['photos', '📷', 'photosMenu'], ['sources', '❓', 'sourcesMenu']].map(([k, ic, l]) => `<button type="button" role="tab" data-rt="${k}" aria-selected="${state.routeTab === k}"><i aria-hidden="true">${ic}</i>${t(l)}</button>`).join('')}
      </div>
      <div class="brief"><h3>${t('brief')}</h3><p>${esc(p.brief)}</p></div>
      <button class="dl-btn" type="button" id="pdf"><span aria-hidden="true">⬇</span> ${t('download')}</button>
    </aside>

    <section class="route-map" aria-label="Carte du parcours">
      <svg class="map" id="map" viewBox="0 0 800 760" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Carte illustrée du parcours de ${esc(p.name)}">
        ${routeBase()}<g id="segs">${segs}</g><g id="marks">${marks}</g>
      </svg>
      <div class="map-ctl">
        ${steps.length ? `<button type="button" id="play" aria-pressed="false">${t('play')}</button><button type="button" id="overview">${t('overview')}</button>` : ''}
      </div>
      ${legend}
      <div class="scale" aria-hidden="true">0&nbsp;&nbsp;10&nbsp;&nbsp;20&nbsp;&nbsp;30 km ▬▬▬</div>
      ${steps.length ? '' : `<div class="no-route"><h3>${t('noRouteTitle')}</h3><p>${t('noRouteText')}</p></div>`}
    </section>

    <aside class="route-right paper" data-torn="9" id="route-right"></aside>
  </div>`;
  applyTorn();
  R.vb = overviewVB(); $('#map').setAttribute('viewBox', R.vb.map(n => n.toFixed(1)).join(' '));
  renderRightPanel();

  /* préparer les tracés (dessin progressif) */
  $$('#segs .route-seg:not(.dashed)').forEach(sp => { const L = sp.getTotalLength(); sp.dataset.len = L; sp.style.strokeDasharray = L; sp.style.strokeDashoffset = L; sp.style.transition = 'stroke-dashoffset .8s ease'; });
  $$('#segs .dashed').forEach(sp => { sp.style.opacity = 0; sp.style.transition = 'opacity .8s'; });

  $('#who').onchange = e => { location.hash = '#parcours/' + e.target.value; };
  $$('.side-menu [data-rt]').forEach(b => b.onclick = () => { state.routeTab = b.dataset.rt; $$('.side-menu [data-rt]').forEach(x => x.setAttribute('aria-selected', x === b)); renderRightPanel(); });
  $('#pdf').onclick = () => downloadPDF(p);
  $('#marks').addEventListener('click', e => { const g = e.target.closest('.mk'); if (g) markerClick(+g.dataset.i); });
  $('#marks').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('.mk'); if (g) { e.preventDefault(); markerClick(+g.dataset.i); } } });
  if ($('#play')) { $('#play').onclick = () => (R.playing ? stopPlay() : startPlay()); $('#overview').onclick = () => { stopPlay(); activate(-1); }; }

  if (steps.length) setTimeout(() => startPlay(), reduceMotion ? 0 : 500);
}

function renderRightPanel() {
  const p = R.person, box = $('#route-right'); if (!box) return;
  if (R.io) { R.io.disconnect(); R.io = null; }
  const title = { route: t('route'), docs: t('docsMenu'), photos: t('photosMenu'), sources: t('sourcesMenu') }[state.routeTab];
  let body = '';
  if (state.routeTab === 'route') {
    body = p.steps.length ? `<ol class="steps" id="steps">${p.steps.map((s, i) => {
      const ty = STEP_TYPES[s.type];
      const src = `assets/people/${p.id}/etape-${i + 1}.jpg`;
      return `<li class="step" data-i="${i}" style="--c:${ty.color}" tabindex="0">
        <span class="num">${i + 1}</span>
        <div><h3>${esc(s.title)}</h3><div class="dates">${esc(s.dates)}</div><p>${esc(s.text)}</p></div>
        <div class="img">${imgHTML(src, s.title)}</div></li>`;
    }).join('')}</ol>
    <div class="brush">${esc(lang === 'en' ? 'His story is not only that of a refugee, but of a man who chose to fight for freedom.' : 'Son histoire n’est pas seulement celle d’un réfugié, mais celle d’un homme qui a choisi de se battre pour la liberté.')}</div>` : `<p class="empty" style="font-style:italic">${t('noRouteTitle')}</p>`;
  } else if (state.routeTab === 'docs') {
    body = p.documents.length ? `<ul class="route-panel-list">${p.documents.map(d => `<li><b>${esc(d.title)}</b><br><small>${esc(d.ref || '')}</small></li>`).join('')}</ul>` : `<p class="empty">${t('noItems')}</p>`;
  } else if (state.routeTab === 'photos') {
    body = p.photos.length ? `<div class="photo-grid">${p.photos.map(src => `<div class="stamp" style="background:#fff;padding:5px">${imgHTML(src, p.name)}</div>`).join('')}</div>` : `<p class="empty">${t('noItems')}</p>`;
  } else {
    body = p.sources.length ? `<ul class="route-panel-list">${p.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a></li>`).join('')}</ul>` : `<p class="empty">${t('noItems')}</p>`;
  }
  box.innerHTML = `<h2>${title}</h2>${body}`;
  const list = $('#steps');
  if (list) {
    list.addEventListener('click', e => { const li = e.target.closest('.step'); if (li) { stopPlay(); activate(+li.dataset.i); } });
    list.addEventListener('keydown', e => { if (e.key === 'Enter') { const li = e.target.closest('.step'); if (li) { stopPlay(); activate(+li.dataset.i); } } });
    /* ScrollSpy : la carte suit la liste */
    R.io = new IntersectionObserver(entries => {
      if (R.playing || R.lock) return;
      entries.forEach(en => { if (en.isIntersecting) { const i = +en.target.dataset.i; if (i !== R.i) activate(i, { fromScroll: true }); } });
    }, { root: list, rootMargin: '-10% 0px -75% 0px', threshold: 0 });
    $$('.step', list).forEach(li => R.io.observe(li));
    if (R.i >= 0) markActiveStep();
  }
}

function markerClick(i) { stopPlay(); activate(i, { scrollList: true }); }

function markActiveStep() {
  $$('#steps .step').forEach(li => li.classList.toggle('active', +li.dataset.i === R.i));
  $$('#marks .mk').forEach(g => g.classList.toggle('active', +g.dataset.i === R.i));
}

function reveal(n) {
  R.revealed = Math.max(R.revealed, n);
  $$('#marks .mk').forEach(g => g.classList.toggle('hidden', +g.dataset.i > R.revealed));
  $$('#segs .route-seg').forEach(sp => {
    const show = +sp.dataset.k < R.revealed;
    if (sp.classList.contains('dashed')) sp.style.opacity = show ? 1 : 0;
    else sp.style.strokeDashoffset = show ? 0 : sp.dataset.len;
  });
}

function activate(i, { fromScroll = false, scrollList = false } = {}) {
  const steps = R.person.steps;
  if (i >= steps.length) i = steps.length - 1;
  R.i = i;
  if (i >= 0) reveal(R.playing ? i : steps.length - 1);   // en navigation manuelle, tout le tracé est visible
  else reveal(steps.length - 1);
  markActiveStep();
  if (i >= 0) {
    const pt = PLACES[steps[i].place], svg = $('#map');
    const asp = svg && svg.clientWidth ? svg.clientHeight / svg.clientWidth : 0.95;
    const w = 480, h = Math.min(760, w * asp);
    tweenVB([Math.min(800 - w, Math.max(0, pt.x + 40 - w / 2)), Math.min(760 - h, Math.max(0, pt.y - h / 2)), w, h]);
    if ((scrollList || R.playing) && !fromScroll) {
      const li = $(`#steps .step[data-i="${i}"]`), list = $('#steps');
      if (li && list) { R.lock = true; list.scrollTo({ top: li.offsetTop - list.offsetTop - 8, behavior: reduceMotion ? 'auto' : 'smooth' }); setTimeout(() => (R.lock = false), 900); }
    }
  } else tweenVB(overviewVB());
}

function overviewVB() {
  const svg = $('#map'), asp = svg && svg.clientWidth ? svg.clientHeight / svg.clientWidth : 0.95;
  const w = Math.max(730, 720 / asp), h = w * asp;
  return [Math.max(0, Math.min(800 - w, 430 - w / 2)) , Math.max(0, 380 - h / 2), w, h];
}
function tweenVB(to) {
  const svg = $('#map'); if (!svg) return;
  cancelAnimationFrame(R.raf);
  const from = R.vb.slice(), t0 = performance.now(), dur = reduceMotion ? 1 : 650;
  const ease = x => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const tick = now => {
    const k = Math.min(1, (now - t0) / dur), e = ease(k);
    R.vb = from.map((v, j) => v + (to[j] - v) * e);
    svg.setAttribute('viewBox', R.vb.map(n => n.toFixed(1)).join(' '));
    if (k < 1) R.raf = requestAnimationFrame(tick);
  };
  R.raf = requestAnimationFrame(tick);
}

function startPlay() {
  const steps = R.person.steps; if (!steps.length) return;
  stopPlay(true);
  R.playing = true; R.revealed = -1; R.i = -1;
  const btn = $('#play'); if (btn) { btn.textContent = t('pause'); btn.setAttribute('aria-pressed', 'true'); }
  reveal(-1);
  let n = 0;
  const step = () => {
    activate(n);
    n++;
    if (n >= steps.length) { R.timer = setTimeout(() => { stopPlay(); tweenVB(overviewVB()); }, 2200); return; }
    R.timer = setTimeout(step, reduceMotion ? 300 : 1900);
  };
  step();
}
function stopPlay(silent) {
  clearTimeout(R.timer); R.timer = null;
  if (R.playing && !silent) { R.playing = false; reveal(R.person ? R.person.steps.length - 1 : 0); }
  R.playing = false;
  const btn = $('#play'); if (btn) { btn.textContent = t('play'); btn.setAttribute('aria-pressed', 'false'); }
}
function clearRoute() { clearTimeout(R.timer); cancelAnimationFrame(R.raf); R.playing = false; if (R.io) { R.io.disconnect(); R.io = null; } }

/* Export PDF (jsPDF ; repli sur l'impression du navigateur) */
function downloadPDF(p) {
  const J = window.jspdf && window.jspdf.jsPDF;
  if (!J) { window.print(); return; }
  const doc = new J({ unit: 'mm', format: 'a4' });
  let y = 20; const W = 170;
  const line = (txt, size = 11, bold = false, gap = 5) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size);
    doc.splitTextToSize(String(txt), W).forEach(l => { if (y > 280) { doc.addPage(); y = 20; } doc.text(l, 20, y); y += gap + (size > 14 ? 2 : 0); });
  };
  line('Cerdon - Les tombes qui racontent', 10, false, 5);
  line(p.name, 24, true, 9);
  line(`${natName(natOf(p.nationality))} | ${p.years} | ${t('grave')} ${p.graveNumber}`, 11); y += 3;
  line(`${t('born')} ${p.birth.date} ${t('at')} ${p.birth.place}`);
  line(`${t('died')} ${p.death.date} ${t('at')} ${p.death.place}`); y += 4;
  line(`"${p.quote}"`, 12, false, 6); y += 4;
  [['before'], ['inFrance'], ['resistance'], ['end']].forEach(([k]) => { line(t(k), 13, true, 6); line(p.story[k]); y += 3; });
  if (p.steps.length) { y += 2; line(t('route'), 14, true, 7); p.steps.forEach((s, i) => { line(`${i + 1}. ${s.title} (${s.dates})`, 11, true); line(s.text, 10); y += 1; }); }
  if (p.sample) { y += 4; line(t('sample') + ' - ' + t('foot'), 9); }
  doc.save(`${p.id}.pdf`);
}

/* =====================================================================
   PAGES SIMPLES
   ===================================================================== */
const FOOT = () => `<footer class="site-footer">${t('foot')}</footer>`;
function renderAccueil() {
  const fr = lang === 'fr';
  $('#app').innerHTML = `<div class="page-enter">
    <section class="home-hero">${heroScene(430)}
      <div class="simple"><h1>${t('heroTitle')}</h1><p class="lead">${t('heroSub')}</p>
        <a class="btn" href="#cimetiere">📍 ${t('nav.cemetery')}</a></div></section>
    <div class="simple" style="padding-top:34px">
      <div class="stats"><div><strong>89</strong>${fr ? 'tombes' : 'graves'}</div><div><strong>${NATIONALITIES.length - 1}</strong>${fr ? 'nationalités' : 'nationalities'}</div><div><strong>1944</strong>${fr ? 'la Libération' : 'the Liberation'}</div></div>
      <div class="cards">
        <article class="card paper" data-torn="1"><h3>${t('nav.cemetery')}</h3><p>${fr ? 'Explorez le plan, filtrez par nationalité et ouvrez la fiche de chaque personne.' : 'Explore the plan, filter by nationality and open each person’s record.'}</p><a href="#cimetiere">${fr ? 'Ouvrir le plan' : 'Open the plan'} →</a></article>
        <article class="card paper" data-torn="2"><h3>${t('nav.stories')}</h3><p>${fr ? 'Suivez le parcours d’un résistant, de son pays d’origine jusqu’à Cerdon.' : 'Follow a resistance fighter’s journey from his homeland to Cerdon.'}</p><a href="#parcours">${fr ? 'Voir un parcours' : 'See a journey'} →</a></article>
        <article class="card paper" data-torn="3"><h3>${t('nav.memory')}</h3><p>${fr ? 'Pourquoi se souvenir, et comment transmettre.' : 'Why we remember, and how we pass it on.'}</p><a href="#memoire">${fr ? 'Lire' : 'Read'} →</a></article>
      </div></div>${FOOT()}</div>`;
  applyTorn();
}
function renderMemoire() {
  const fr = lang === 'fr';
  $('#app').innerHTML = `<div class="page-enter"><div class="simple"><h1>${t('nav.memory')}</h1>
    <p class="lead">${fr ? 'Venus d’Espagne, d’Italie, de Pologne, de Russie ou d’Afrique du Nord, ils ont combattu en France aux côtés des Français. Ce site donne un nom, un visage et une histoire à chaque tombe.' : 'Coming from Spain, Italy, Poland, Russia or North Africa, they fought in France alongside the French. This site gives each grave a name, a face and a story.'}</p>
    <div class="brush" style="max-width:640px;margin:30px 0">${fr ? 'Ils sont morts en France pour la liberté.' : 'They died in France for freedom.'}</div>
    <div class="cards"><article class="card paper" data-torn="4"><h3>${fr ? 'Transmettre' : 'Passing on'}</h3><p>${fr ? 'Chaque fiche peut être téléchargée en PDF pour les classes, les familles et les associations.' : 'Each record can be downloaded as a PDF for classrooms, families and associations.'}</p></article>
    <article class="card paper" data-torn="5"><h3>${fr ? 'Contribuer' : 'Contribute'}</h3><p>${fr ? 'Photos, documents, témoignages : ajoutez-les dans le dépôt GitHub (voir README).' : 'Photos, documents, testimonies: add them to the GitHub repository (see README).'}</p></article></div></div>${FOOT()}</div>`;
  applyTorn();
}
function renderRessources() {
  const fr = lang === 'fr';
  const items = [
    ['Mémoire des hommes', fr ? 'Base du ministère des Armées : fiches « Mort pour la France », archives militaires.' : 'French Ministry of the Armed Forces database: “Mort pour la France” records, military archives.', 'https://www.memoiredeshommes.sga.defense.gouv.fr/'],
    ['Archives départementales de l’Ain', fr ? 'Documents d’état civil, registres, fonds de la Résistance dans l’Ain.' : 'Civil records, registers and Resistance collections for the Ain département.', 'https://archives.ain.fr/'],
    ['OpenStreetMap – Cerdon', fr ? 'Situer le cimetière sur une carte.' : 'Locate the cemetery on a map.', 'https://www.openstreetmap.org/#map=14/46.0937/5.4082']
  ];
  $('#app').innerHTML = `<div class="page-enter"><div class="simple"><h1>${t('nav.resources')}</h1>
    <p class="lead">${fr ? 'Pour aller plus loin et vérifier les informations des fiches.' : 'To go further and check the information in the records.'}</p>
    <div class="cards">${items.map(([h, p, u], i) => `<article class="card paper" data-torn="${i + 6}"><h3>${h}</h3><p>${p}</p><a href="${u}" target="_blank" rel="noopener">${fr ? 'Visiter' : 'Visit'} ↗</a></article>`).join('')}</div></div>${FOOT()}</div>`;
  applyTorn();
}

/* =====================================================================
   ROUTEUR, TRADUCTION, RECHERCHE
   ===================================================================== */
function route() {
  const [name = 'accueil', id] = (location.hash.replace(/^#\/?/, '') || 'accueil').split('/');
  const page = ['accueil', 'cimetiere', 'parcours', 'memoire', 'ressources'].includes(name) ? name : 'accueil';
  clearRoute();
  $$('.main-nav a').forEach(a => { const on = a.dataset.route === page; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  ({ accueil: renderAccueil, cimetiere: () => renderCimetiere(id), parcours: () => renderParcours(id), memoire: renderMemoire, ressources: renderRessources })[page]();
  window.scrollTo({ top: 0 });
  document.title = 'Cerdon – ' + t('tagline');
}

function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  $('#lang-fr').setAttribute('aria-pressed', lang === 'fr'); $('#lang-en').setAttribute('aria-pressed', lang === 'en');
}
function setLang(l) { lang = l; safeSet('lang', l); applyLang(); route(); }

function initSearch() {
  const input = $('#search'), list = $('#search-results'); let idx = -1, results = [];
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); idx = -1; };
  const go = p => { close(); input.value = ''; location.hash = '#cimetiere/' + p.id; };
  const draw = () => {
    list.innerHTML = results.length ? results.map((p, i) => `<li role="option" data-id="${p.id}" aria-selected="${i === idx}"><span class="dot" style="width:14px;height:14px;background:${natOf(p.nationality).color}"></span>${esc(p.name)}<small>${t('grave')} ${p.graveNumber}</small></li>`).join('') : `<li>${t('noResult')}</li>`;
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
  };
  input.addEventListener('input', () => {
    const q = norm(input.value.trim());
    if (!q) return close();
    results = PEOPLE.filter(p => norm(p.name).includes(q)).slice(0, 6); idx = results.length ? 0 : -1; draw();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(results.length - 1, idx + 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(0, idx - 1); draw(); }
    else if (e.key === 'Enter' && results[idx]) go(results[idx]);
    else if (e.key === 'Escape') close();
  });
  list.addEventListener('mousedown', e => { const li = e.target.closest('[data-id]'); if (li) go(personById(li.dataset.id)); });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) close(); });
  $('#search-btn').onclick = () => { if (results[0]) go(results[0]); else input.focus(); };
}

addEventListener('resize', () => { if ($('#map') && R.person && R.i < 0) tweenVB(overviewVB()); });

document.addEventListener('DOMContentLoaded', () => {
  $('#lang-fr').onclick = () => setLang('fr');
  $('#lang-en').onclick = () => setLang('en');
  initSearch(); applyLang();
  addEventListener('hashchange', route);
  route();
});
