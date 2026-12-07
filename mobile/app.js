const THEMES = [
  { id: 'crimson', name: 'Crimson Noir', a: '#ff3b6b', b: '#7c1d3d' },
  { id: 'ocean', name: 'Ocean Focus', a: '#38bdf8', b: '#1d4ed8' },
  { id: 'gold', name: 'Obsidian Gold', a: '#eab308', b: '#92400e' },
  { id: 'rain', name: 'Tokyo Rain', a: '#60a5fa', b: '#312e81' },
  { id: 'matcha', name: 'Matcha Mist', a: '#84cc16', b: '#166534' },
  { id: 'synth', name: 'Synthwave 84', a: '#e879f9', b: '#4c1d95' },
];

const ICONS = [
  'luma-cassette', 'luma-prism', 'luma-headphones',
  'luma-eq', 'luma-eclipse', 'luma-cat', 'luma-red',
];

const TRACKS = [
  {
    id: 'luma-01', title: 'Luma Midnight Beat', artist: 'Luma Studio', mood: 'night',
    grad: 'linear-gradient(135deg,#ff3b6b,#6366f1)', dur: '0:25', src: 'assets/audio/luma-demo.mp3',
    lyrics: [
      { t: 0, text: 'Bật giai điệu đêm trên Luma Mobile' },
      { t: 4, text: 'Âm thanh mượt mà trên mọi thiết bị' },
      { t: 9, text: 'Đổi chủ đề và biểu tượng chỉ một chạm' },
      { t: 14, text: 'Nghe nhạc tập trung không quảng cáo' },
      { t: 19, text: 'Luma — Mang âm nhạc đi khắp mọi nơi' },
    ],
  },
  {
    id: 'luma-02', title: 'Soft Rain Session', artist: 'Luma Chill Mix', mood: 'chill',
    grad: 'linear-gradient(135deg,#38bdf8,#1e3a8a)', dur: '0:25', src: 'assets/audio/luma-demo.mp3',
    lyrics: [
      { t: 0, text: 'Không gian thư giãn nhẹ nhàng' },
      { t: 6, text: 'Lời bài hát đồng bộ theo từng nhịp' },
      { t: 13, text: 'Chế độ đĩa than xoay đậm chất studio' },
      { t: 19, text: 'Chạm nhẹ để chuyển bài tức thì' },
    ],
  },
  {
    id: 'luma-03', title: 'Deep Focus Pulse', artist: 'Luma Work Radio', mood: 'focus',
    grad: 'linear-gradient(135deg,#eab308,#9a3412)', dur: '0:25', src: 'assets/audio/luma-demo.mp3',
    lyrics: [
      { t: 0, text: 'Nhịp điệu tối giản cho giờ làm việc' },
      { t: 8, text: 'Gọn nhẹ và mượt mà trên iOS & Android' },
      { t: 16, text: 'Cài ra màn hình chính như ứng dụng thật' },
    ],
  },
  {
    id: 'luma-04', title: 'Neon Drive Loop', artist: 'Luma Energy', mood: 'energy',
    grad: 'linear-gradient(135deg,#e879f9,#4c1d95)', dur: '0:25', src: 'assets/audio/luma-demo.mp3',
    lyrics: [
      { t: 0, text: 'Năng lượng bùng nổ cho buổi tối' },
      { t: 8, text: 'Dán link YouTube để phát ngay trong app' },
      { t: 16, text: '44 giao diện đồng bộ giữa máy tính & di động' },
    ],
  },
];

const audio = document.getElementById('audio');
const state = {
  idx: 0,
  playing: false,
  vinyl: false,
  mode: 'art',
  ytId: null,
  liked: new Set(JSON.parse(localStorage.getItem('luma_liked') || '["luma-01"]')),
  theme: localStorage.getItem('luma_theme') || 'crimson',
  icon: localStorage.getItem('luma_icon') || 'luma-cassette',
};

const PLAY_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
const PAUSE_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';

const fmt = (s) => {
  if (!isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
};

function applyTheme(id) {
  const th = THEMES.find((x) => x.id === id) || THEMES[0];
  state.theme = th.id;
  localStorage.setItem('luma_theme', th.id);
  document.documentElement.style.setProperty('--accent', th.a);
  document.documentElement.style.setProperty('--accent2', th.b);
  document.querySelectorAll('.theme-tile').forEach((el) => el.classList.toggle('active', el.dataset.id === th.id));
}

function applyIcon(id) {
  state.icon = id;
  localStorage.setItem('luma_icon', id);
  document.getElementById('app-icon-img').src = `assets/icons/${id}.png`;
  document.querySelectorAll('.ic-cell').forEach((el) => el.classList.toggle('active', el.dataset.id === id));
}

function extractYouTubeId(str) {
  const m = str.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function loadTrack(idx, autoPlay = true) {
  state.idx = (idx + TRACKS.length) % TRACKS.length;
  state.ytId = null;
  document.getElementById('np-yt-wrap').hidden = true;
  document.getElementById('np-yt-wrap').innerHTML = '';
  const tr = TRACKS[state.idx];
  audio.src = tr.src;
  audio.loop = true;
  syncTrackUI(tr);
  if (autoPlay) audio.play().catch(() => {});
  renderLists();
}

function playYouTubeLink(id) {
  audio.pause();
  state.ytId = id;
  state.playing = true;
  const wrap = document.getElementById('np-yt-wrap');
  wrap.hidden = false;
  wrap.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  document.getElementById('np-cover-wrap').hidden = true;
  document.getElementById('np-lyrics').hidden = true;
  syncTrackUI({ id, title: 'YouTube Music Stream', artist: `ID: ${id}`, grad: 'linear-gradient(135deg,#ff3b6b,#111)', lyrics: [] });
  document.getElementById('np-sheet').classList.add('open');
}

function syncTrackUI(tr) {
  ['mini-title', 'np-title'].forEach((id) => (document.getElementById(id).textContent = tr.title));
  ['mini-artist', 'np-artist'].forEach((id) => (document.getElementById(id).textContent = tr.artist));
  document.getElementById('mini-thumb').style.background = tr.grad;
  document.getElementById('mini-thumb').textContent = tr.title[0];
  const cov = document.getElementById('np-cover');
  cov.style.background = tr.grad;
  cov.textContent = tr.title[0];

  const isLiked = state.liked.has(tr.id);
  document.getElementById('mini-like').classList.toggle('liked', isLiked);
  document.getElementById('np-like').classList.toggle('liked', isLiked);

  const lyrEl = document.getElementById('np-lyrics');
  lyrEl.innerHTML = (tr.lyrics || []).map((l, i) => `<div class="l-line" data-i="${i}">${l.text}</div>`).join('');
  updateModeUI();
}

function updatePlayIcons() {
  const icon = audio.paused ? PLAY_SVG : PAUSE_SVG;
  document.getElementById('mini-play').innerHTML = icon;
  document.getElementById('btn-play').innerHTML = icon;
  document.getElementById('np-cover').classList.toggle('paused', audio.paused);
}

function updateModeUI() {
  if (state.ytId) return;
  const artOn = state.mode === 'art';
  document.getElementById('np-cover-wrap').hidden = !artOn;
  document.getElementById('np-lyrics').hidden = artOn;
  document.getElementById('mode-art').classList.toggle('active', artOn);
  document.getElementById('mode-lyrics').classList.toggle('active', !artOn);
}

function renderTrackList(containerId, list) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!list.length) {
    el.innerHTML = '<p style="color:var(--dim);font-size:.86rem;padding:8px 2px">Chưa có bài hát nào.</p>';
    return;
  }
  el.innerHTML = list.map((tr) => {
    const i = TRACKS.findIndex((x) => x.id === tr.id);
    const active = i === state.idx && !state.ytId;
    return `
      <div class="track-row${active ? ' playing' : ''}" data-idx="${i}">
        <div class="tr-art" style="background:${tr.grad}">${tr.title[0]}</div>
        <div class="tr-meta"><strong>${tr.title}</strong><span>${tr.artist}</span></div>
        <span class="tr-dur">${tr.dur}</span>
      </div>`;
  }).join('');
  el.querySelectorAll('.track-row').forEach((row) =>
    row.addEventListener('click', () => loadTrack(+row.dataset.idx, true))
  );
}

function renderLists(mood = 'all') {
  const filtered = mood === 'all' ? TRACKS : TRACKS.filter((t) => t.mood === mood);
  renderTrackList('quick-list', filtered);
  renderTrackList('liked-list', TRACKS.filter((t) => state.liked.has(t.id)));
  renderTrackList('search-results', TRACKS);
}

function renderPickers() {
  const buildThemes = (id) => {
    const el = document.getElementById(id);
    el.innerHTML = THEMES.map((t) => `
      <div class="theme-tile${t.id === state.theme ? ' active' : ''}" data-id="${t.id}">
        <div class="swatch" style="background:linear-gradient(135deg,${t.a},${t.b})"></div>
        <strong>${t.name}</strong>
      </div>`).join('');
    el.querySelectorAll('.theme-tile').forEach((card) => card.addEventListener('click', () => applyTheme(card.dataset.id)));
  };
  buildThemes('home-themes');
  buildThemes('settings-themes');

  const icEl = document.getElementById('settings-icons');
  icEl.innerHTML = ICONS.map((ic) => `
    <button class="ic-cell${ic === state.icon ? ' active' : ''}" data-id="${ic}">
      <img src="assets/icons/${ic}.png" alt="${ic}" />
    </button>`).join('');
  icEl.querySelectorAll('.ic-cell').forEach((btn) => btn.addEventListener('click', () => applyIcon(btn.dataset.id)));
}

// Tabs + Liquid Glass sliding lens
const tabLens = document.getElementById('tab-lens');
document.querySelectorAll('.tab').forEach((tab, idx) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`view-${tab.dataset.tab}`).classList.add('active');
    if (tabLens) tabLens.style.transform = `translateX(${idx * 100}%)`;
  });
});

document.getElementById('mood-row').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  chip.classList.add('active');
  renderLists(chip.dataset.mood);
});

// Search & YouTube Link
const searchInput = document.getElementById('search-input');
const playLinkBtn = document.getElementById('play-link-btn');
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim();
  const yt = extractYouTubeId(q);
  playLinkBtn.hidden = !yt;
  playLinkBtn.dataset.yt = yt || '';
  renderTrackList('search-results', TRACKS.filter((t) => `${t.title} ${t.artist}`.toLowerCase().includes(q.toLowerCase())));
});
playLinkBtn.addEventListener('click', () => {
  if (playLinkBtn.dataset.yt) playYouTubeLink(playLinkBtn.dataset.yt);
});
document.getElementById('open-yt-btn').addEventListener('click', () => {
  document.querySelector('.tab[data-tab="search"]').click();
  searchInput.focus();
});

// Player Controls
const togglePlay = () => {
  if (audio.paused) audio.play().catch(() => {}); else audio.pause();
};
document.getElementById('mini-play').addEventListener('click', togglePlay);
document.getElementById('btn-play').addEventListener('click', togglePlay);
document.getElementById('btn-prev').addEventListener('click', () => loadTrack(state.idx - 1, true));
document.getElementById('btn-next').addEventListener('click', () => loadTrack(state.idx + 1, true));

const toggleLike = () => {
  const id = state.ytId || TRACKS[state.idx].id;
  if (state.liked.has(id)) state.liked.delete(id); else state.liked.add(id);
  localStorage.setItem('luma_liked', JSON.stringify([...state.liked]));
  syncTrackUI(TRACKS[state.idx]);
  renderLists();
};
document.getElementById('mini-like').addEventListener('click', toggleLike);
document.getElementById('np-like').addEventListener('click', toggleLike);

// Now Playing Sheet
document.getElementById('mini-open').addEventListener('click', () => document.getElementById('np-sheet').classList.add('open'));
document.getElementById('np-close').addEventListener('click', () => document.getElementById('np-sheet').classList.remove('open'));
document.getElementById('mode-art').addEventListener('click', () => { state.mode = 'art'; updateModeUI(); });
document.getElementById('mode-lyrics').addEventListener('click', () => { state.mode = 'lyrics'; updateModeUI(); });
document.getElementById('np-vinyl-toggle').addEventListener('click', () => {
  state.vinyl = !state.vinyl;
  document.getElementById('np-cover').classList.toggle('vinyl', state.vinyl);
});

// Audio progress & synced karaoke lines
const slider = document.getElementById('seek-slider');
audio.addEventListener('play', updatePlayIcons);
audio.addEventListener('pause', updatePlayIcons);
audio.addEventListener('timeupdate', () => {
  const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  slider.value = pct;
  document.getElementById('mini-prog-fill').style.width = `${pct}%`;
  document.getElementById('t-cur').textContent = fmt(audio.currentTime);
  document.getElementById('t-dur').textContent = fmt(audio.duration);
  const tr = TRACKS[state.idx];
  if (tr && tr.lyrics) {
    let active = 0;
    tr.lyrics.forEach((l, i) => { if (audio.currentTime >= l.t) active = i; });
    document.querySelectorAll('#np-lyrics .l-line').forEach((el, i) => el.classList.toggle('active', i === active));
  }
});
slider.addEventListener('input', () => {
  if (audio.duration) audio.currentTime = (slider.value / 100) * audio.duration;
});

// PWA Install Prompt + Service Worker
let deferredPrompt = null;
const installBtn = document.getElementById('install-btn');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Init
applyTheme(state.theme);
applyIcon(state.icon);
renderPickers();
loadTrack(0, false);
