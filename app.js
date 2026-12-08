// ============================================================================
// Cấu hình link tải công khai (khi deploy lên GitHub Releases / Vercel / R2,
// chỉ cần thay 2 URL dưới đây — mặc định trỏ thẳng tới file trong ../release/).
// ============================================================================
const DOWNLOAD_URLS = {
  installer: 'https://github.com/bn1280716-ai/luma-music/releases/latest/download/Luma-Setup.exe',
};

const THEMES = [
  { id: 'now-playing', name: 'Ocean Focus', tag: 'Now Playing mặc định', accent: '#38bdf8', accent2: '#1d4ed8', img: 'assets/screenshots/now-playing-1600.webp' },
  { id: 'spinning-record', name: 'Vinyl Lounge', tag: 'Đĩa than xoay', accent: '#f59e0b', accent2: '#b45309', img: 'assets/screenshots/spinning-record-1600.webp' },
  { id: 'apple-music-v3', name: 'Glass Capsule', tag: 'Thanh phát nổi', accent: '#eab308', accent2: '#15803d', img: 'assets/screenshots/apple-music-v3-1600.webp' },
  { id: 'burn', name: 'Crimson Burn', tag: 'Chữ cháy rực', accent: '#ff4d6d', accent2: '#f97316', img: 'assets/screenshots/burn-1600.webp' },
  { id: 'colorful-vocals', name: 'Velvet Glow', tag: 'Phát sáng đa ngôn ngữ', accent: '#ef4444', accent2: '#991b1b', img: 'assets/screenshots/colorful-vocals-1600.webp' },
  { id: 'spotlight', name: 'Cinema Spotlight', tag: 'Ánh đèn sân khấu', accent: '#fb923c', accent2: '#7c2d12', img: 'assets/screenshots/spotlight-1600.webp' },
  { id: 'expressive', name: 'Expressive', tag: 'Tương phản hiện đại', accent: '#a855f7', accent2: '#6366f1', img: 'assets/screenshots/expressive-1600.webp' },
  { id: 'material3', name: 'Material Tonal', tag: 'Phối màu mềm mại', accent: '#22d3ee', accent2: '#0284c7', img: 'assets/screenshots/material3-1600.webp' },
  { id: 'recover', name: 'Midnight Glass', tag: 'Tối giản sâu lắng', accent: '#94a3b8', accent2: '#475569', img: 'assets/screenshots/recover-1600.webp' },
];

const APP_ICONS = [
  { id: 'luma-cassette', name: 'Retro Cassette', src: 'assets/icons/luma-cassette.png' },
  { id: 'luma-prism', name: 'Glass Prism', src: 'assets/icons/luma-prism.png' },
  { id: 'luma-headphones', name: 'Studio Headphones', src: 'assets/icons/luma-headphones.png' },
  { id: 'luma-eq', name: 'Pulse EQ', src: 'assets/icons/luma-eq.png' },
  { id: 'luma-eclipse', name: 'Eclipse Vinyl', src: 'assets/icons/luma-eclipse.png' },
  { id: 'luma-cat', name: 'Night Cat', src: 'assets/icons/luma-cat.png' },
  { id: 'luma-red', name: 'Classic Luma Red', src: 'assets/icons/luma-red.png' },
];

const DEMO_LINES = [
  ['I', 'want', 'you', 'to', 'stay,', "'til", "I'm", 'in', 'the', 'grave'],
  ['Till', 'I', 'rot', 'away,', 'dead', 'and', 'buried'],
  ['Till', 'I', 'am', 'in', 'the', 'casket', 'you', 'carry'],
  ['Birds', 'of', 'a', 'feather,', 'we', 'should', 'stick', 'together'],
];

// Spring-physics SVG path morpher (Morphicons-style, zero dependencies)
function springMorph(el, fromPts, toPts, onUpdate) {
  let pos = 0;
  let vel = 0;
  const stiffness = 240;
  const damping = 22;
  let last = performance.now();
  let rafId = 0;
  if (el.__morphRaf) cancelAnimationFrame(el.__morphRaf);

  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 0.033);
    last = now;
    const force = (1 - pos) * stiffness;
    vel = (vel + force * dt) * Math.exp(-damping * dt * 0.5);
    pos += vel * dt;
    const t = Math.max(0, Math.min(1.15, pos));
    const lerpPts = fromPts.map((p, i) => [
      p[0] + (toPts[i][0] - p[0]) * t,
      p[1] + (toPts[i][1] - p[1]) * t,
    ]);
    onUpdate(lerpPts);
    if (Math.abs(1 - pos) < 0.002 && Math.abs(vel) < 0.01) {
      onUpdate(toPts);
      return;
    }
    rafId = requestAnimationFrame(step);
    el.__morphRaf = rafId;
  };
  rafId = requestAnimationFrame(step);
  el.__morphRaf = rafId;
}

const ptsToD = (pts, close = true) =>
  `M${pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' L')}${close ? ' Z' : ''}`;

// Wire download links + Morphicons spring Download -> Check transition + toast feedback
function initDownloads() {
  const heroBtn = document.getElementById('hero-download-btn');
  const installerCard = document.getElementById('card-installer-btn');
  if (heroBtn) heroBtn.href = DOWNLOAD_URLS.installer;
  if (installerCard) installerCard.href = DOWNLOAD_URLS.installer;

  const toast = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  };

  // Morphicons Download -> Checkmark spring transition on card download button
  const dlPath = [[4, 15], [12, 15], [12, 4], [12, 15], [17, 10], [12, 15], [7, 10]];
  const okPath = [[4, 13], [9.5, 18.5], [20, 6.5], [9.5, 18.5], [20, 6.5], [9.5, 18.5], [4, 13]];

  [heroBtn, installerCard].forEach((btn) => {
    btn?.addEventListener('click', () => {
      showToast('Đang bắt đầu tải Luma-Setup.exe...');
      const svg = btn.querySelector('svg');
      if (svg && btn === installerCard) {
        svg.innerHTML = `<path d="${ptsToD(dlPath, false)}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
        const p = svg.querySelector('path');
        springMorph(svg, dlPath, okPath, (pts) => p.setAttribute('d', ptsToD(pts, false)));
        setTimeout(() => {
          springMorph(svg, okPath, dlPath, (pts) => p.setAttribute('d', ptsToD(pts, false)));
        }, 2400);
      }
    });
  });

  // Auto-point Android APK & iOS IPA links to the newest luma-app GitHub Release
  fetch('https://api.github.com/repos/bn1280716-ai/luma-app/releases?per_page=1')
    .then((r) => (r.ok ? r.json() : null))
    .then((list) => {
      const assets = list?.[0]?.assets;
      if (!Array.isArray(assets)) return;
      const byName = Object.fromEntries(assets.map((a) => [a.name, a.browser_download_url]));
      document.querySelectorAll('a[href*="/luma-app/releases/download/"]').forEach((a) => {
        const name = a.href.split('/').pop();
        if (name && byName[name]) a.href = byName[name];
      });
    })
    .catch(() => {});
}

// Theme Switcher (Hero Dock + Gallery Grid)
function initThemes() {
  const dock = document.getElementById('hero-theme-dock');
  const gallery = document.getElementById('theme-gallery');
  const stageImg = document.getElementById('stage-img');
  if (!dock || !gallery || !stageImg) return;

  const applyTheme = (theme) => {
    document.documentElement.style.setProperty('--accent', theme.accent);
    document.documentElement.style.setProperty('--accent-2', theme.accent2);
    if (window.__setShaderTheme) window.__setShaderTheme(theme.accent, theme.accent2);

    stageImg.style.opacity = '0.35';
    setTimeout(() => {
      stageImg.src = theme.img;
      stageImg.alt = `Giao diện Luma — ${theme.name}`;
      stageImg.style.opacity = '1';
    }, 130);

    dock.querySelectorAll('.theme-chip').forEach((el) => {
      el.classList.toggle('active', el.dataset.id === theme.id);
    });
  };

  // Hero quick dock (first 6 themes)
  THEMES.slice(0, 6).forEach((t, idx) => {
    const btn = document.createElement('button');
    btn.className = `theme-chip${idx === 0 ? ' active' : ''}`;
    btn.dataset.id = t.id;
    btn.innerHTML = `<span class="theme-swatch" style="background:${t.accent}"></span>${t.name}`;
    btn.addEventListener('click', () => applyTheme(t));
    dock.appendChild(btn);
  });

  // Full HD Theme Gallery
  THEMES.forEach((t) => {
    const card = document.createElement('div');
    card.className = 'theme-card reveal';
    card.innerHTML = `
      <img src="${t.img}" alt="Giao diện ${t.name}" loading="lazy" />
      <div class="theme-card-meta">
        <div>
          <strong>${t.name}</strong>
          <span> · ${t.tag}</span>
        </div>
        <span class="theme-swatch" style="background:${t.accent}"></span>
      </div>
    `;
    card.addEventListener('click', () => {
      applyTheme(t);
      document.getElementById('hero-stage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    gallery.appendChild(card);
  });

  applyTheme(THEMES[0]);
}

// 3D Mouse Tilt + Specular Glare on Hero Stage
function init3DStage() {
  const wrap = document.getElementById('hero-stage');
  const stage = document.getElementById('stage-3d');
  const glare = document.getElementById('window-glare');
  if (!wrap || !stage) return;

  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = (nx - 0.5) * 9;
    const rx = (0.5 - ny) * 7;
    stage.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    if (glare) {
      glare.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`);
      glare.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`);
    }
  });

  wrap.addEventListener('mouseleave', () => {
    stage.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}

// 60fps Interactive Mini Player + Live Discord RPC Lyrics Sync
function initLivePlayer() {
  const lineEl = document.getElementById('mini-lyrics-line');
  const dcLyric = document.getElementById('dc-lyric');
  const dcFill = document.getElementById('dc-bar-fill');
  const playBtn = document.getElementById('mini-play');
  const likeBtn = document.getElementById('mini-like');
  const prevBtn = document.getElementById('mini-prev');
  const nextBtn = document.getElementById('mini-next');
  if (!lineEl) return;

  let playing = true;
  let lineIdx = 0;
  let wordIdx = 0;
  let pct = 38;

  const renderLine = () => {
    const words = DEMO_LINES[lineIdx];
    lineEl.innerHTML = words
      .map((w, i) => `<span class="w${i <= wordIdx ? ' lit' : ''}">${w}</span>`)
      .join('');
    if (dcLyric) dcLyric.textContent = `♪ ${words.join(' ')} ♪`;
  };

  renderLine();

  setInterval(() => {
    if (!playing) return;
    wordIdx++;
    if (wordIdx >= DEMO_LINES[lineIdx].length) {
      wordIdx = 0;
      lineIdx = (lineIdx + 1) % DEMO_LINES.length;
    }
    pct = pct >= 96 ? 12 : pct + 1.2;
    if (dcFill) dcFill.style.width = `${pct.toFixed(1)}%`;
    renderLine();
  }, 460);

  // Morphicons-style spring Play <-> Pause morphing paths (2 synchronized polygons)
  const PAUSE_L = [[6, 4], [10, 4], [10, 20], [6, 20]];
  const PAUSE_R = [[14, 4], [18, 4], [18, 20], [14, 20]];
  const PLAY_L  = [[7, 4], [13.5, 8], [13.5, 16], [7, 20]];
  const PLAY_R  = [[13.5, 8], [20, 12], [20, 12], [13.5, 16]];

  if (playBtn) {
    playBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path class="mp-l" d="${ptsToD(PAUSE_L)}"/><path class="mp-r" d="${ptsToD(PAUSE_R)}"/></svg>`;
  }

  playBtn?.addEventListener('click', () => {
    playing = !playing;
    const pl = playBtn.querySelector('.mp-l');
    const pr = playBtn.querySelector('.mp-r');
    if (pl && pr) {
      springMorph(pl, playing ? PLAY_L : PAUSE_L, playing ? PAUSE_L : PLAY_L, (pts) => pl.setAttribute('d', ptsToD(pts)));
      springMorph(pr, playing ? PLAY_R : PAUSE_R, playing ? PAUSE_R : PLAY_R, (pts) => pr.setAttribute('d', ptsToD(pts)));
    }
  });
  likeBtn?.addEventListener('click', () => likeBtn.classList.toggle('active'));
  prevBtn?.addEventListener('click', () => {
    lineIdx = (lineIdx - 1 + DEMO_LINES.length) % DEMO_LINES.length;
    wordIdx = 0;
    renderLine();
  });
  nextBtn?.addEventListener('click', () => {
    lineIdx = (lineIdx + 1) % DEMO_LINES.length;
    wordIdx = 0;
    renderLine();
  });
}

// Interactive 7-Icon Dock -> Live updates Nav Icon & Discord RPC Badge
function initIconDock() {
  const dock = document.getElementById('icon-dock');
  const dcBadge = document.getElementById('dc-badge');
  const navIcon = document.getElementById('nav-icon');
  const iconName = document.getElementById('selected-icon-name');
  if (!dock) return;

  APP_ICONS.forEach((ic, idx) => {
    const btn = document.createElement('button');
    btn.className = `icon-pick${idx === 0 ? ' active' : ''}`;
    btn.title = ic.name;
    btn.setAttribute('aria-label', ic.name);
    btn.innerHTML = `<img src="${ic.src}" alt="${ic.name}" />`;
    btn.addEventListener('click', () => {
      dock.querySelectorAll('.icon-pick').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (dcBadge) {
        dcBadge.src = ic.src;
        dcBadge.classList.remove('pop');
        void dcBadge.offsetWidth;
        dcBadge.classList.add('pop');
        setTimeout(() => dcBadge.classList.remove('pop'), 320);
      }
      if (navIcon) navIcon.src = ic.src;
      if (iconName) iconName.textContent = ic.name;
    });
    dock.appendChild(btn);
  });
}

// Bento Card Cursor Spotlight + Scroll Reveal
function initMicroInteractions() {
  document.querySelectorAll('.bento-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

// ThreeUI-inspired Real-Time WebGL Domain-Warped Aurora & Silk Wave Shader
function initWebGLAurora() {
  const canvas = document.getElementById('shader-bg');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return;

  const vsSrc = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
  `;
  const fsSrc = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform vec3 uColA;
    uniform vec3 uColB;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
      vec2 m = (uMouse - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);

      // Gentle cursor magnetic pull in shader space
      float mDist = length(p - m * 0.55);
      p += (p - m * 0.55) * exp(-mDist * 2.6) * 0.14;

      float t = uTime * 0.22;
      vec2 q = vec2(fbm(p * 1.45 + vec2(t, -t * 0.6)), fbm(p * 1.45 + vec2(-t * 0.7, t * 0.9) + 3.1));
      vec2 r = vec2(fbm(p * 1.65 + 2.4 * q + vec2(1.4, 6.3) + t * 0.35), fbm(p * 1.65 + 2.4 * q + vec2(8.3, 2.8) - t * 0.3));
      float f = fbm(p * 1.3 + 2.1 * r);

      // Flowing silk aurora ribbons concentrated in upper-mid hero stage
      float ribbon = smoothstep(0.32, 0.88, f);
      float silk = pow(max(0.0, sin((p.x * 2.2 + r.x * 3.1 - t * 1.6)) * 0.5 + 0.5), 3.0) * smoothstep(0.25, 0.8, f);
      float topMask = smoothstep(-0.85, 0.55, uv.y) * (1.0 - smoothstep(0.65, 1.35, length(p * vec2(0.75, 1.05))));
      float cursorGlow = exp(-mDist * 2.9) * 0.22;

      vec3 base = vec3(0.024, 0.024, 0.036);
      vec3 blend = mix(uColB, uColA, smoothstep(0.15, 0.85, q.x + 0.25 * r.y));
      vec3 col = base;
      col += blend * (ribbon * 0.34 + silk * 0.22) * topMask;
      col += mix(uColA, vec3(1.0), 0.35) * cursorGlow;

      // Subtle dither to eliminate 8-bit gradient banding
      col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.012;
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uColA = gl.getUniformLocation(prog, 'uColA');
  const uColB = gl.getUniformLocation(prog, 'uColB');

  const hexToRgb = (hex) => {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  };

  let curA = hexToRgb(THEMES[0].accent);
  let curB = hexToRgb(THEMES[0].accent2);
  let tgtA = [...curA];
  let tgtB = [...curB];
  window.__setShaderTheme = (a, b) => {
    tgtA = hexToRgb(a);
    tgtB = hexToRgb(b);
  };

  let mx = 0.5, my = 0.55, tx = 0.5, ty = 0.55;
  window.addEventListener('mousemove', (e) => {
    tx = e.clientX / Math.max(window.innerWidth, 1);
    ty = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
  }, { passive: true });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });
  canvas.parentElement?.classList.add('webgl-on');

  const t0 = performance.now();
  const render = (now) => {
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;
    for (let i = 0; i < 3; i++) {
      curA[i] += (tgtA[i] - curA[i]) * 0.045;
      curB[i] += (tgtB[i] - curB[i]) * 0.045;
    }
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - t0) * 0.001);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform3f(uColA, curA[0], curA[1], curA[2]);
    gl.uniform3f(uColB, curB[0], curB[1], curB[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}

// Cinematic Showcase Video Controls
function initShowcaseVideo() {
  const video = document.getElementById('showcase-video');
  const playBtn = document.getElementById('reel-play');
  const muteBtn = document.getElementById('reel-mute');
  const muteLbl = document.getElementById('reel-mute-label');
  const fsBtn = document.getElementById('reel-fs');
  if (!video) return;

  const ICON_PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  const ICON_PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const ICON_MUTED = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';
  const ICON_SOUND = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';

  const syncPlay = () => {
    if (playBtn) playBtn.innerHTML = video.paused ? ICON_PLAY : ICON_PAUSE;
  };
  playBtn?.addEventListener('click', () => {
    if (video.paused) video.play(); else video.pause();
    syncPlay();
  });
  video.addEventListener('click', () => {
    if (video.paused) video.play(); else video.pause();
    syncPlay();
  });
  muteBtn?.addEventListener('click', () => {
    video.muted = !video.muted;
    muteBtn.innerHTML = `${video.muted ? ICON_MUTED : ICON_SOUND}<span>${video.muted ? 'Bật tiếng' : 'Tắt tiếng'}</span>`;
  });
  fsBtn?.addEventListener('click', () => {
    if (video.requestFullscreen) video.requestFullscreen();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initWebGLAurora();
  initDownloads();
  initThemes();
  init3DStage();
  initShowcaseVideo();
  initLivePlayer();
  initIconDock();
  initMicroInteractions();
});
