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

const DEMO_TRACKS = [
  {
    id: 'yt-T0sHaz4H9MQ', ytId: 'T0sHaz4H9MQ', title: 'Vùng Ký Ức', artist: 'Chillies', mood: 'night',
    dur: '5:29', thumb: 'https://i.ytimg.com/vi/T0sHaz4H9MQ/hqdefault.jpg', lyrics: null,
  },
  {
    id: 'yt-F5tS5m86bOI', ytId: 'F5tS5m86bOI', title: 'Lạ Lùng', artist: 'Vũ.', mood: 'chill',
    dur: '4:22', thumb: 'https://i.ytimg.com/vi/F5tS5m86bOI/hqdefault.jpg', lyrics: null,
  },
  {
    id: 'yt-_UYa_kYIQxs', ytId: '_UYa_kYIQxs', title: 'Những em bé Mặt Trời', artist: 'Đen', mood: 'focus',
    dur: '5:51', thumb: 'https://i.ytimg.com/vi/_UYa_kYIQxs/hqdefault.jpg', lyrics: null,
  },
  {
    id: 'yt-KIvToUOc2Tc', ytId: 'KIvToUOc2Tc', title: 'SUPERCAR', artist: 'Sơn Tùng M-TP', mood: 'energy',
    dur: '2:53', thumb: 'https://i.ytimg.com/vi/KIvToUOc2Tc/hqdefault.jpg', lyrics: null,
  },
  {
    id: 'yt-xypzmu5mMPY', ytId: 'xypzmu5mMPY', title: 'Muộn Rồi Mà Sao Còn', artist: 'Sơn Tùng M-TP', mood: 'vpop',
    dur: '4:48', thumb: 'https://i.ytimg.com/vi/xypzmu5mMPY/hqdefault.jpg', lyrics: null,
  },
  {
    id: 'yt-6t-Mj Bazs3o'.replace(' ', ''), ytId: '6t-MjBazs3o', title: 'Có Chàng Trai Viết Lên Cây', artist: 'Phan Mạnh Quỳnh', mood: 'chill',
    dur: '5:08', thumb: 'https://i.ytimg.com/vi/6t-MjBazs3o/hqdefault.jpg', lyrics: null,
  },
];

const MOOD_QUERIES = {
  vpop: { label: 'V-Pop Thịnh Hành', q: 'nhạc vpop thịnh hành official mv' },
  chill: { label: 'Thư giãn & Lofi', q: 'nhạc chill lofi việt nam' },
  focus: { label: 'Tập trung học & làm việc', q: 'lofi hip hop study beats' },
  night: { label: 'Đêm khuya', q: 'nhạc ballad buồn đêm khuya việt nam' },
  energy: { label: 'Năng lượng', q: 'nhạc remix sôi động workout' },
  usuk: { label: 'US-UK Hits', q: 'us uk pop hits official music video' },
};

const HOME_GENRES = [
  { id: 'vpop', name: 'V-Pop Thịnh Hành', sub: 'Sơn Tùng, Wren, tlinh…', color: '#ff3b6b', q: 'nhạc vpop hot nhất official mv' },
  { id: 'chill', name: 'Lofi & Thư Giãn', sub: 'Nhẹ nhàng, dễ ngủ', color: '#38bdf8', q: 'nhạc lofi chill việt nam' },
  { id: 'night', name: 'Ballad Đêm Khuya', sub: 'Vũ., Chillies, Hà Anh Tuấn', color: '#a855f7', q: 'nhạc ballad việt nam hay nhất' },
  { id: 'rap', name: 'Rap Việt', sub: 'Đen, Binz, HIEUTHUHAI', color: '#f59e0b', q: 'rap việt official mv' },
  { id: 'indie', name: 'Indie Việt', sub: 'Ngọt, Cá Hồi Hoang, Da LAB', color: '#10b981', q: 'indie việt nam hay nhất' },
  { id: 'usuk', name: 'US-UK Hits', sub: 'Top bảng xếp hạng quốc tế', color: '#ec4899', q: 'top pop songs official video' },
];
const moodCache = new Map();
let recentTracks = readSaved('luma_recent_tracks', []);

const audio = document.getElementById('audio');
let ytPlayer = null;
let ytReady = Boolean(window.YT && window.YT.Player);
let pendingYtId = null, ytFailed = false;

window.onYouTubeIframeAPIReady = () => {
  ytReady = true;
  if (pendingYtId) {
    const id = pendingYtId;
    pendingYtId = null;
    ensureYtPlayer(id);
  }
};

// Load YouTube IFrame API AFTER callback is registered so it never races!
if (!ytReady) {
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = () => {
    ytFailed=true;
    if(pendingYtId){pendingYtId=null;musicNotice('Không tải được YouTube. Kiểm tra kết nối rồi thử lại.');}
  };
  document.head.appendChild(s);
}

const videoDock=document.getElementById('video-dock');
let videoRequested=false;
function closeVideo(){
  pendingYtId=null;
  videoRequested=false;
  videoDock.hidden=true;
  ytPlayer?.pauseVideo?.();
  state.ytPlaying=false;
  updatePlayIcons();
}
document.getElementById('close-video').addEventListener('click',closeVideo);
function ensureYtPlayer(videoId) {
  if(document.hidden)return;
  videoRequested=true;
  videoDock.hidden=!(window.YT && window.YT.Player);
  if (ytPlayer && typeof ytPlayer.loadVideoById === 'function') {
    ytPlayer.loadVideoById(videoId);
    ytPlayer.playVideo();
    return;
  }
  if (!window.YT || !window.YT.Player) {
    if(ytFailed){
      ytFailed=false;
      const retry=document.createElement('script');
      retry.src='https://www.youtube.com/iframe_api';
      retry.onerror=()=>{ytFailed=true;pendingYtId=null;musicNotice('Không thể tải YouTube. Kiểm tra kết nối mạng.');};
      document.head.appendChild(retry);
    }
    pendingYtId = videoId;
    return;
  }
  ytPlayer = new window.YT.Player('yt-player-host', {
    videoId,
    width: '280',
    height: '280',
    playerVars: { autoplay: 1, playsinline: 1, controls: 1, rel: 0, modestbranding: 1, origin: location.origin },
    events: {
      onReady: (e) => {
        if (typeof e.target.setVolume === 'function') e.target.setVolume(state.prefs.volume);
        if(!videoRequested || document.hidden || !currentTrack().ytId){e.target.pauseVideo();return;}
        e.target.playVideo();
        updatePlayIcons();
      },
      onStateChange: (e) => {
        if(!videoRequested || !currentTrack().ytId || document.hidden){
          if(e.data===window.YT.PlayerState.PLAYING)e.target.pauseVideo();
          state.ytPlaying=false;updatePlayIcons();return;
        }
        state.ytPlaying = e.data === window.YT.PlayerState.PLAYING;
        updatePlayIcons();
        if (e.data === window.YT.PlayerState.ENDED) {
          if (state.prefs.repeat) { e.target.seekTo(0); e.target.playVideo(); }
          else if (state.prefs.autoplay) playNext();
        }
      },
      onAutoplayBlocked:()=>{state.ytPlaying=false;updatePlayIcons();musicNotice('Nhấn Phát để tiếp tục.');},
      onError: (e) => {
        if(!currentTrack().ytId)return;
        musicNotice('Không phát được video này. Hãy chọn bài khác.');
        state.ytPlaying = false;
        updatePlayIcons();
        if (e.data === 101 || e.data === 150) tryEmbedFallback(currentTrack());
      },
    },
  });
}

const savedLikedTracks = readSaved('luma_liked_tracks', []);
const savedPrefs = readSaved('luma_prefs', {});
const state = {
  queue: [...DEMO_TRACKS],
  idx: 0,
  vinyl: Boolean(savedPrefs.vinyl),
  mode: savedPrefs.npMode || 'art',
  ytPlaying: false,
  searchResults: [...DEMO_TRACKS],
  likedMap: new Map(savedLikedTracks.map((t) => [t.id, t])),
  theme: localStorage.getItem('luma_theme') || 'crimson',
  icon: localStorage.getItem('luma_icon') || 'luma-cassette',
  prefs: {
    uiStyle: ['dark','light','pop'].includes(savedPrefs.uiStyle)?savedPrefs.uiStyle:'dark',
    playerStyle: ['main','vinyl','poster','ipod','bedside'].includes(savedPrefs.playerStyle)?savedPrefs.playerStyle:'vinyl',
    autoplay: savedPrefs.autoplay !== false,
    repeat: Boolean(savedPrefs.repeat),
    vinyl: Boolean(savedPrefs.vinyl),
    autoLyrics: savedPrefs.autoLyrics !== false,
    lyricSize: ['sm','md','lg'].includes(savedPrefs.lyricSize)?savedPrefs.lyricSize:'md',
    bgMode: savedPrefs.bgMode || 'gray',
    volume: Number.isFinite(savedPrefs.volume) ? Math.max(0, Math.min(100,savedPrefs.volume)) : 100,
    eq: savedPrefs.eq || 'flat',
    npMode: savedPrefs.npMode || 'art',
    miniProg: savedPrefs.miniProg !== false,
    miniLike: savedPrefs.miniLike !== false,
    startTab: ['home','settings','library','search'].includes(savedPrefs.startTab)?savedPrefs.startTab:'home',
  },
};
const savePrefs = () => {
  localStorage.setItem('luma_prefs', JSON.stringify(state.prefs));
  if (typeof window.pushCloudSync === 'function') window.pushCloudSync();
};

function readSaved(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(fallback)) {
      if (!Array.isArray(value)) return fallback;
      return value.filter(x => key === 'luma_search_hist' ? typeof x === 'string' : x && typeof x.id === 'string' && typeof x.title === 'string');
    }
    return value && typeof value === 'object' && !Array.isArray(value) ? value : fallback;
  } catch { return fallback; }
}
let noticeTimer;
function musicNotice(text) {
  const el = document.getElementById('music-notice');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.hidden = true, 4500);
}

const localSongs = [];
let localDB, resumeAt = 0, lastSave = 0;
const session = navigator.mediaSession;
function rememberPosition() {
  if (!currentTrack().local || !audio.src) return;
  try {
    localStorage.setItem('luma_position', JSON.stringify({id:currentTrack().id, seconds:audio.currentTime || resumeAt}));
  } catch {}
}
function mediaPosition(){
  if (!session || !currentTrack().local || !Number.isFinite(audio.duration) || audio.duration<=0) return;
  try { session.setPositionState?.({duration:audio.duration,playbackRate:audio.playbackRate,position:Math.min(audio.duration,audio.currentTime)}); } catch {}
}
function configureMedia(track){
  if(!session)return;
  const seek = n => { if (Number.isFinite(audio.duration)) audio.currentTime=Math.max(0,Math.min(n,audio.duration)); };
  const actions = {
    play: playAudio, pause:()=>audio.pause(), nexttrack:playNext, previoustrack:playPrev,
    seekto:e=>seek(e.seekTime), seekbackward:e=>seek(audio.currentTime-(e.seekOffset||10)),
    seekforward:e=>seek(audio.currentTime+(e.seekOffset||10))
  };
  for (const [action,fn] of Object.entries(actions)) {
    try {session.setActionHandler(action, track.local ? fn : null);} catch {}
  }
  try {
    session.playbackState='none';
    session.setPositionState?.();
    session.metadata=track.local ? new MediaMetadata({title:track.title,artist:track.artist,album:'Luma',
      artwork:[{src:new URL('assets/icons/luma-cassette.png',location.href).href,type:'image/png'}]}) : null;
  } catch {}
}
function playAudio(){
  try { if (navigator.audioSession) navigator.audioSession.type='playback'; } catch {}
  audio.loop=state.prefs.repeat;
  audio.play().catch(e=>{if(e.name!=='AbortError')musicNotice('Không phát được tệp. Kiểm tra định dạng hoặc nhấn phát lại.');});
}
function setRepeat(enabled) {
  state.prefs.repeat=enabled;
  audio.loop=enabled;
  for (const id of ['btn-repeat','zv-btn-repeat']) document.getElementById(id)?.classList.toggle('active',enabled);
  document.getElementById('set-repeat').checked=enabled;
  savePrefs();
}
function mountLocalAudio(){
  audio.addEventListener('loadedmetadata',()=>{
    if(!currentTrack().local)return;
    if(resumeAt>0 && resumeAt<audio.duration-1)audio.currentTime=resumeAt;
    resumeAt=0;mediaPosition();
  });
  audio.addEventListener('timeupdate',()=>{
    if(Date.now()-lastSave>4000){lastSave=Date.now();rememberPosition();mediaPosition();}
  });
  for(const event of ['playing','pause','seeked']){
    audio.addEventListener(event,()=>{
      if(!currentTrack().local)return;
      if(session)session.playbackState=audio.paused?'paused':'playing';
      rememberPosition();mediaPosition();updatePlayIcons();
    });
  }
  audio.addEventListener('ended',()=>{
    if(!currentTrack().local)return;
    if(state.prefs.repeat){audio.currentTime=0;playAudio();}
    else if(state.prefs.autoplay && state.queue.length)playNext();
    else updatePlayIcons();
  });
  window.addEventListener('pagehide',rememberPosition);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      rememberPosition();
      if(currentTrack().ytId)closeVideo();
    }else{updatePlayIcons();mediaPosition();}
  });
}
function localRequest(method, value) {
  return new Promise((resolve,reject)=>{
    const tx=localDB.transaction('songs',method==='getAll'?'readonly':'readwrite');
    const store=tx.objectStore('songs');
    const req=method==='getAll'?store.getAll():store[method](value);
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error);
  });
}
function showLocalSongs(){
  const box=document.getElementById('device-songs');
  box.replaceChildren();
  localSongs.forEach((track,index)=>{
    const line=document.createElement('div'),play=document.createElement('button'),remove=document.createElement('button');
    play.textContent='▶  '+track.title;
    play.onclick=()=>playFromQueue(localSongs.slice(),index);
    remove.textContent='Xóa';
    remove.setAttribute('aria-label','Xóa khỏi Luma: '+track.title);
    remove.onclick=async()=>{
      if(!confirm('Xóa bản sao trong Luma? Tệp gốc vẫn còn trên máy.'))return;
      try{if(localDB)await localRequest('delete',track.id);}catch{musicNotice('Chưa xóa được bản sao.');return;}
      const i=localSongs.indexOf(track);
      if(i<0)return;
      localSongs.splice(i,1);
      if(state.queue.includes(track)){
        const cur=currentTrack();
        resetShuffle();
        state.queue=state.queue.filter(t=>t!==track);
        if(cur===track){
          audio.pause();audio.removeAttribute('src');audio.load();
          state.queue=[...DEMO_TRACKS];state.idx=0;configureMedia(currentTrack());
        } else state.idx=state.queue.indexOf(cur);
        syncTrackUI(currentTrack());updatePlayIcons();renderAllLists();
      }
      if(readSaved('luma_position',{}).id===track.id)localStorage.removeItem('luma_position');
      URL.revokeObjectURL(track.src);showLocalSongs();
    };
    line.append(play,remove);box.append(line);
  });
}
function addLocalSong(row){
  localSongs.push({id:row.id,local:true,title:row.title,artist:'Nhạc trên máy',src:URL.createObjectURL(row.file),
    thumb:'assets/icons/luma-cassette.png',lyrics:[{t:0,text:'Tệp nhạc trên thiết bị'}]});
}
async function initDeviceSongs(){
  const input=document.getElementById('device-files');
  mountLocalAudio();
  try{
    localDB=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('luma-local-audio',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('songs',{keyPath:'id'});
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
    for(const row of await localRequest('getAll'))addLocalSong(row);
    showLocalSongs();
    const last=readSaved('luma_position',{});
    const idx=localSongs.findIndex(t=>t.id===last.id);
    if(idx>=0 && !videoRequested && !pendingYtId && !ytPlayer && !state.ytPlaying && state.idx===0){
      state.queue=localSongs.slice();state.idx=idx;
      resumeAt=Math.max(0,Number(last.seconds)||0);
      audio.src=currentTrack().src;audio.loop=state.prefs.repeat;
      configureMedia(currentTrack());syncTrackUI(currentTrack());updatePlayIcons();renderAllLists();
    }
  }catch{localDB=null;musicNotice('Không có bộ nhớ cục bộ. Tệp chỉ dùng được trong phiên này.');}
  input.disabled=false;
  input.onchange=async()=>{
    const files=[...input.files];input.value='';
    for(const file of files){
      if(!file.type.startsWith('audio/')&&!/\.(mp3|aac|m4a|wav|flac|ogg)$/i.test(file.name))continue;
      const row={id:'local:'+file.name+':'+file.size+':'+file.lastModified,title:file.name.replace(/\.[^.]+$/,'')||file.name,file};
      if(localSongs.some(t=>t.id===row.id))continue;
      if(localDB)try{await localRequest('put',row);}catch{musicNotice('Không đủ dung lượng. Tệp mới chỉ dùng trong phiên này.');}
      addLocalSong(row);
    }
    showLocalSongs();
  };
}

const PLAY_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
const PAUSE_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';

const fmt = (s) => {
  if (!isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
};

const currentTrack = () => state.queue[state.idx] || DEMO_TRACKS[0];
const isPlayingNow = () => (currentTrack().ytId ? state.ytPlaying : !audio.paused);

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
  const src = `assets/icons/${id}.png`;
  const topIc = document.getElementById('app-icon-img');
  const railIc = document.getElementById('rail-icon-img');
  if (topIc) topIc.src = src;
  if (railIc) railIc.src = src;
  document.querySelectorAll('.ic-cell').forEach((el) => el.classList.toggle('active', el.dataset.id === id));
}

function extractYouTubeId(str) {
  const m = str.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function parseLrc(lrc) {
  const lines = [];
  for (const raw of lrc.split('\n')) {
    const m = raw.match(/\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)/);
    if (m && m[3].trim()) {
      lines.push({ t: parseInt(m[1], 10) * 60 + parseFloat(m[2]), text: m[3].trim() });
    }
  }
  return lines;
}

async function fetchSyncedLyrics(track) {
  if (track.local || !state.prefs.autoLyrics) return;
  if (track.lyrics && track.lyrics.length) return;
  const lyrEl = document.getElementById('np-lyrics');
  lyrEl.innerHTML = '<div class="l-line">Đang tải lời bài hát...</div>';
  try {
    const q = encodeURIComponent(`${track.title} ${track.artist}`.replace(/ - Topic$/i, '').trim());
    const res = await fetch(`https://lrclib.net/api/search?q=${q}`);
    if (!res.ok) throw new Error('lrclib');
    const items = await res.json();
    const hit = items.find((x) => x.syncedLyrics) || items.find((x) => x.plainLyrics);
    if (hit?.syncedLyrics) {
      track.lyrics = parseLrc(hit.syncedLyrics);
    } else if (hit?.plainLyrics) {
      track.lyrics = hit.plainLyrics.split('\n').filter((l) => l.trim()).map((text, i) => ({ t: i * 4, text }));
    } else {
      track.lyrics = [{ t: 0, text: 'Chưa có lời đồng bộ cho bài hát này.' }];
    }
  } catch {
    track.lyrics = [{ t: 0, text: 'Không thể tải lời bài hát lúc này.' }];
  }
  if (currentTrack().id === track.id) renderLyricsList(track);
}

function renderLyricsList(tr) {
  const html = (tr.lyrics || []).map((l, i) => `<div class="l-line" data-i="${i}" data-t="${l.t}">${l.text}</div>`).join('');
  ['np-lyrics', 'zv-lyrics-inline'].forEach((id) => {
    const lyrEl = document.getElementById(id);
    if (!lyrEl) return;
    lyrEl.innerHTML = html;
    lyrEl.querySelectorAll('.l-line').forEach((line) => {
      line.addEventListener('click', () => {
        const t = parseFloat(line.dataset.t);
        if (!isFinite(t)) return;
        if (tr.ytId && ytPlayer && typeof ytPlayer.seekTo === 'function') ytPlayer.seekTo(t, true);
        else if (audio.duration) audio.currentTime = t;
      });
    });
  });
}

function playFromQueue(queue, idx, openSheet = false) {
  if(!queue.length)return;
  if(queue!==state.queue)resetShuffle();
  state.queue = queue;
  state.idx = (idx + queue.length) % queue.length;
  const tr = currentTrack();
  resumeAt=0;
  if(!tr.local)recordRecent(tr);
  configureMedia(tr);

  if (tr.ytId) {
    audio.pause();
    audio.removeAttribute('src');audio.load();
    localStorage.removeItem('luma_position');
    state.ytPlaying = false;
    ensureYtPlayer(tr.ytId);
    fetchSyncedLyrics(tr);
  } else {
    if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') ytPlayer.pauseVideo();
    state.ytPlaying = false;
    videoDock.hidden=true;videoRequested=false;
    pendingYtId=null;
    audio.src = tr.src;
    playAudio();
  }

  syncTrackUI(tr);
  updatePlayIcons();
  renderAllLists();
  if (openSheet) showPlayer(true);
}

function playNext() { playFromQueue(state.queue, state.idx + 1, false); }
function playPrev() { playFromQueue(state.queue, state.idx - 1, false); }

function syncTrackUI(tr) {
  ['mini-title', 'np-title'].forEach((id) => (document.getElementById(id).textContent = tr.title));
  ['mini-artist', 'np-artist'].forEach((id) => (document.getElementById(id).textContent = tr.artist));

  const mThumb = document.getElementById('mini-thumb');
  const nCov = document.getElementById('np-cover');
  const npBg = document.getElementById('np-bg');
  const heroBg = document.getElementById('mochy-hero-bg');
  const heroTitle = document.getElementById('hero-title');
  const heroArtist = document.getElementById('hero-artist');
  const ipodArt = document.getElementById('ipod-art');
  const bedArt = document.getElementById('bed-art');
  if (heroTitle) heroTitle.textContent = tr.title;
  if (heroArtist) heroArtist.textContent = tr.artist;
  ['ipod-title', 'bed-title', 'zv-title'].forEach((id) => { const e = document.getElementById(id); if (e) e.textContent = tr.title; });
  ['ipod-artist', 'bed-artist', 'zv-artist'].forEach((id) => { const e = document.getElementById(id); if (e) e.textContent = tr.artist; });
  const zvLbl = document.getElementById('zv-label');
  const zpBanner = document.getElementById('zp-banner');

  if (tr.thumb) {
    mThumb.style.background = '#111';
    mThumb.innerHTML = `<img src="${tr.thumb}" alt="" />`;
    nCov.style.background = '#111';
    nCov.innerHTML = `<img src="${tr.thumb}" alt="" />`;
    if (npBg) npBg.style.backgroundImage = `url('${tr.thumb}')`;
    if (heroBg) heroBg.style.backgroundImage = `url('${tr.thumb}')`;
    if (ipodArt) ipodArt.innerHTML = `<img src="${tr.thumb}" alt="" />`;
    if (bedArt) bedArt.innerHTML = `<img src="${tr.thumb}" alt="" />`;
    if (zvLbl) zvLbl.innerHTML = `<img src="${tr.thumb}" alt="" />`;
    if (zpBanner) zpBanner.style.backgroundImage = `url('${tr.thumb}')`;
  } else {
    mThumb.style.background = tr.grad || 'linear-gradient(135deg,#ff3b6b,#6366f1)';
    mThumb.textContent = tr.title[0] || 'L';
    nCov.style.background = tr.grad || 'linear-gradient(135deg,#ff3b6b,#6366f1)';
    nCov.textContent = tr.title[0] || 'L';
    if (npBg) npBg.style.backgroundImage = 'none';
  }

  const isLiked = state.likedMap.has(tr.id);
  document.getElementById('mini-like').classList.toggle('liked', isLiked);
  document.getElementById('np-like').classList.toggle('liked', isLiked);
  document.getElementById('zv-like')?.classList.toggle('liked', isLiked);

  renderLyricsList(tr);
  renderTrackList('np-queue', state.queue);
  updateModeUI();
}

function updatePlayIcons() {
  const playing = isPlayingNow();
  const icon = playing ? PAUSE_SVG : PLAY_SVG;
  document.getElementById('mini-play').innerHTML = icon;
  document.getElementById('btn-play').innerHTML = icon;
  const zvPlay = document.getElementById('zv-play');
  if (zvPlay) zvPlay.innerHTML = icon;
  const bedPlay = document.getElementById('bed-play');
  if (bedPlay) bedPlay.textContent = playing ? '❚❚' : '▶';
  document.getElementById('np-cover').classList.toggle('paused', !playing);
  document.getElementById('zv-record')?.classList.toggle('paused', !playing);
}

function updateModeUI() {
  const sheet = document.getElementById('np-sheet');
  const isQueue = state.mode === 'queue';
  const isLyrics = state.mode === 'lyrics';
  const isArt = state.mode === 'art';
  sheet.classList.toggle('mode-side', !isArt);
  document.getElementById('np-lyrics').hidden = isQueue;
  document.getElementById('np-queue').hidden = !isQueue;
  const mArt = document.getElementById('mode-art');
  const mLyr = document.getElementById('mode-lyrics');
  const mQue = document.getElementById('mode-queue');
  const mQuePill = document.getElementById('mode-queue-pill');
  if (mArt) mArt.classList.toggle('active', isArt);
  if (mLyr) mLyr.classList.toggle('active', isLyrics || (isArt && window.innerWidth >= 560));
  if (mQue) mQue.classList.toggle('active', isQueue);
  if (mQuePill) mQuePill.classList.toggle('active', isQueue);
}

function renderTrackList(containerId, list) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!list.length) {
    el.innerHTML = '<p style="color:var(--dim);font-size:.86rem;padding:8px 2px">Chưa có bài hát nào.</p>';
    return;
  }
  const curId = currentTrack().id;
  const ranked = containerId === 'quick-list';
  el.innerHTML = list.map((tr, i) => `
    <div class="track-row${tr.id === curId ? ' playing' : ''}" data-i="${i}">
      ${ranked ? `<span class="tr-rank">${i + 1}</span>` : ''}
      <div class="tr-art" style="background:${tr.grad || '#1a1b22'}">${tr.thumb ? `<img src="${tr.thumb}" alt="" loading="lazy" />` : (tr.title[0] || 'L')}</div>
      <div class="tr-meta"><strong>${String(tr.title).replaceAll('&','&amp;').replaceAll('<','&lt;')}</strong><span>${tr.artist}</span></div>
      <span class="tr-dur">${tr.dur || ''}</span>
    </div>`).join('');
  el.querySelectorAll('.track-row').forEach((row) =>
    row.addEventListener('click', () => playFromQueue(list, +row.dataset.i, Boolean(list[+row.dataset.i]?.ytId)))
  );
}

function renderAllLists(mood = 'all') {
  const filtered = mood === 'all' ? DEMO_TRACKS : DEMO_TRACKS.filter((t) => t.mood === mood);
  renderTrackList('quick-list', filtered);
  renderLibraryView();
  renderTrackList('search-results', state.searchResults);
}

let activeLibFilter = 'all';
function renderLibraryView() {
  const q = (document.getElementById('lib-search')?.value || '').trim().toLowerCase();
  const likedArr = [...state.likedMap.values()];
  let list = likedArr;
  if (activeLibFilter === 'recent') list = recentTracks;
  else if (activeLibFilter === 'all') {
    const seen = new Set();
    list = [...likedArr, ...recentTracks].filter((t) => { if (!t?.id || seen.has(t.id)) return false; seen.add(t.id); return true; });
  }
  if (q) list = list.filter((t) => (t.title || '').toLowerCase().includes(q) || (t.artist || '').toLowerCase().includes(q));
  renderTrackList('liked-list', list);

  const lc = document.getElementById('liked-card-count');
  const sl = document.getElementById('stat-liked');
  const sr = document.getElementById('stat-recent');
  const sc = document.getElementById('stat-cloud');
  const sq = document.getElementById('stat-queue');
  if (lc) lc.textContent = `${likedArr.length} bài hát`;
  if (sl) sl.textContent = likedArr.length;
  if (sr) sr.textContent = recentTracks.length;
  if (sc) sc.textContent = localStorage.getItem('luma_auth') ? likedArr.length + recentTracks.length : 0;
  if (sq) sq.textContent = state.queue.length;
}

async function tryEmbedFallback(tr) {
  if (!tr || tr._retried) return;
  tr._retried = true;
  try {
    const q = encodeURIComponent(`${tr.title} ${tr.artist} lyrics`);
    const res = await fetch(`https://api.piped.private.coffee/search?q=${q}&filter=videos`);
    if (!res.ok) return;
    const data = await res.json();
    const alt = (data.items || []).find((it) => it.url && it.url.includes('v=') && !it.url.includes(tr.ytId));
    if (videoRequested && alt && currentTrack()===tr && !document.hidden) {
      const altId = alt.url.split('v=')[1].split('&')[0];
      tr.ytId = altId;
      ensureYtPlayer(altId);
    }
  } catch {}
}

// Live YouTube Search (filter=videos first so tracks allow embedding!)
async function searchYouTubeMusic(query) {
  const status = document.getElementById('search-status');
  status.hidden = false;
  status.textContent = `Đang tìm “${query}”...`;
  const endpoints = [
    `https://api.piped.private.coffee/search?q=${encodeURIComponent(query)}&filter=videos`,
    `https://api.piped.private.coffee/search?q=${encodeURIComponent(query)}&filter=music_songs`,
  ];
  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const items = (data.items || [])
        .filter((it) => it.url && it.url.includes('v='))
        .slice(0, 15)
        .map((it) => {
          const ytId = it.url.split('v=')[1].split('&')[0];
          return {
            id: `yt-${ytId}`,
            ytId,
            title: it.title || 'YouTube Track',
            artist: (it.uploaderName || 'YouTube Music').replace(/ - Topic$/i, ''),
            dur: it.duration > 0 ? fmt(it.duration) : '',
            thumb: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
            lyrics: null,
          };
        });
      if (items.length) {
        state.searchResults = items;
        status.textContent = `Tìm thấy ${items.length} bài hát — chạm vào bài để phát ngay`;
        renderTrackList('search-results', items);
        return;
      }
    } catch {}
  }
  status.textContent = 'Không tìm thấy kết quả — thử từ khóa khác hoặc dán link YouTube.';
}

function renderPickers() {
  const buildThemes = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = THEMES.map((t) => `
      <div class="theme-tile${t.id === state.theme ? ' active' : ''}" data-id="${t.id}">
        <div class="swatch" style="background:linear-gradient(135deg,${t.a},${t.b})"></div>
        <strong>${t.name}</strong>
      </div>`).join('');
    el.querySelectorAll('.theme-tile').forEach((card) => card.addEventListener('click', () => applyTheme(card.dataset.id)));
  };
  buildThemes('settings-themes');

  const icEl = document.getElementById('settings-icons');
  icEl.innerHTML = ICONS.map((ic) => `
    <button class="ic-cell${ic === state.icon ? ' active' : ''}" data-id="${ic}">
      <img src="assets/icons/${ic}.png" alt="${ic}" />
    </button>`).join('');
  icEl.querySelectorAll('.ic-cell').forEach((btn) => btn.addEventListener('click', () => applyIcon(btn.dataset.id)));
}

// Tabs + ZYX/Apple Music 3-Tab Pill sliding lens + Detached Search FAB
const viewScroll = new Map();
const views = document.querySelector('.views');
const tabLens = document.getElementById('tab-lens');
document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const previous = document.querySelector('.tab.active')?.dataset.tab;
    if (previous) viewScroll.set(previous, views.scrollTop);
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`view-${tab.dataset.tab}`).classList.add('active');
    const idx = Number(tab.dataset.idx);
    if (tabLens) {
      tabLens.style.opacity = idx < 3 ? '1' : '0';
      if (idx < 3) tabLens.style.transform = `translateX(${idx * 100}%)`;
    }
    if (tab.dataset.tab === 'settings' && typeof window.closeSettingsCat === 'function') window.closeSettingsCat();
    views.scrollTop = previous === tab.dataset.tab ? 0 : (viewScroll.get(tab.dataset.tab) || 0);
  });
});

// Dynamic Time Greeting + ZYX Quick Grid + Chart Period Switcher
(function initZyxHome() {
  const h = new Date().getHours();
  const g = h < 12 ? 'Chào buổi sáng' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const el = document.getElementById('zyx-greet');
  if (el) el.textContent = g;

  const box = document.getElementById('zyx-genre-cards');
  if (box) {
    const thumbs = DEMO_TRACKS.map((t) => t.thumb);
    box.innerHTML = HOME_GENRES.slice(0, 5).map((item, i) => `
      <button type="button" class="zq-card" data-gid="${item.id}">
        <div class="zq-art"><img src="${thumbs[i % thumbs.length]}" alt="" /></div>
        <div class="zq-txt"><strong>${item.name}</strong><span>${item.sub}</span></div>
      </button>`).join('');
    box.querySelectorAll('.zq-card').forEach((c) => {
      c.addEventListener('click', () => {
        const gObj = HOME_GENRES.find((x) => x.id === c.dataset.gid);
        if (gObj) loadHomeCategory(gObj.id, gObj.name, gObj.q);
      });
    });
  }

  document.getElementById('open-fx-btn')?.addEventListener('click', () => {
    setLiveFx(LIVE_MODES[(LIVE_MODES.indexOf(liveMode) + 1) % LIVE_MODES.length]);
  });
  document.querySelectorAll('#zyx-home-seg button').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#zyx-home-seg button').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      if (b.dataset.hseg === 'trending') loadHomeCategory('vpop', 'Thịnh hành', 'top vpop hits official mv');
      else loadHomeCategory('all', 'Thịnh hành', '');
    });
  });
  const periodQ = { week: 'nhạc trẻ việt nam mới nhất tuần này official mv', month: 'top vpop hot nhất tháng này official mv', year: 'top bài hát việt nam hay nhất official mv' };
  document.querySelectorAll('#zyx-period-row button').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#zyx-period-row button').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      loadHomeCategory(`chart-${b.dataset.p}`, 'Thịnh hành', periodQ[b.dataset.p]);
    });
  });
})();

function recordRecent(tr) {
  if (!tr || !tr.id) return;
  const slim = { id: tr.id, ytId: tr.ytId || '', title: tr.title, artist: tr.artist, dur: tr.dur || '', thumb: tr.thumb || '' };
  recentTracks = [slim, ...recentTracks.filter((x) => x.id !== tr.id)].slice(0, 15);
  localStorage.setItem('luma_recent_tracks', JSON.stringify(recentTracks));
  renderRecentShelf();
  if (typeof window.pushCloudSync === 'function') window.pushCloudSync();
}

function renderSquareShelf(containerId, list) {
  const box = document.getElementById(containerId);
  if (!box) return;
  box.innerHTML = list.map((tr, i) => `
    <button type="button" class="recent-card" data-i="${i}">
      <div class="recent-art"><img src="${tr.thumb || ''}" alt="" loading="lazy" /></div>
      <strong>${String(tr.title).replaceAll('&','&amp;').replaceAll('<','&lt;')}</strong>
      <span>${tr.artist}</span>
    </button>`).join('');
  box.querySelectorAll('.recent-card').forEach((c) =>
    c.addEventListener('click', () => playFromQueue(list, +c.dataset.i, true))
  );
}

function renderRecentShelf() {
  const list = recentTracks.length ? recentTracks : DEMO_TRACKS;
  renderSquareShelf('recent-cards', list);
}

async function fetchLiveTracks(query, limit = 10) {
  try {
    const res = await fetch(`https://api.piped.private.coffee/search?q=${encodeURIComponent(query)}&filter=videos`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items || [])
      .filter((it) => it.url && it.url.includes('v='))
      .slice(0, limit)
      .map((it) => {
        const ytId = it.url.split('v=')[1].split('&')[0];
        return {
          id: `yt-${ytId}`,
          ytId,
          title: it.title || 'YouTube Track',
          artist: (it.uploaderName || 'YouTube Music').replace(/ - Topic$/i, ''),
          dur: it.duration > 0 ? fmt(it.duration) : '',
          thumb: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
          lyrics: null,
        };
      });
  } catch {
    return [];
  }
}

let homeQuickTracks = [...DEMO_TRACKS];
function hydrateHomeFeed() {
  renderSquareShelf('trending-cards', DEMO_TRACKS);
  renderSquareShelf('chill-cards', [...DEMO_TRACKS].reverse());
  fetchLiveTracks('nhạc trẻ vpop official mv', 9).then((quickLive) => {
    if (!quickLive.length) return;
    const seen = new Set(DEMO_TRACKS.map((t) => t.id));
    homeQuickTracks = [...DEMO_TRACKS, ...quickLive.filter((t) => !seen.has(t.id))].slice(0, 9);
    const activeChip = document.querySelector('.chip.active')?.dataset.mood || 'all';
    if (activeChip === 'all') renderTrackList('quick-list', homeQuickTracks);
  });
  fetchLiveTracks('top hits vpop us uk official video', 10).then((trending) => {
    if (trending.length) renderSquareShelf('trending-cards', trending);
  });
  fetchLiveTracks('nhạc chill ballad việt nam', 10).then((chill) => {
    if (chill.length) renderSquareShelf('chill-cards', chill);
  });
}

async function loadHomeCategory(key, label, query) {
  const titleEl = document.getElementById('quick-title');
  const statusEl = document.getElementById('quick-status');
  if (key === 'all') {
    titleEl.textContent = 'Phát nhanh';
    statusEl.textContent = '';
    renderTrackList('quick-list', homeQuickTracks);
    return;
  }
  titleEl.textContent = label;
  if (moodCache.has(key)) {
    statusEl.textContent = `${moodCache.get(key).length} bài`;
    renderTrackList('quick-list', moodCache.get(key));
    return;
  }
  statusEl.textContent = 'Đang tải...';
  try {
    const items = await fetchLiveTracks(query, 9);
    if (items.length) {
      moodCache.set(key, items);
      statusEl.textContent = `${items.length} bài`;
      renderTrackList('quick-list', items);
      return;
    }
  } catch {}
  statusEl.textContent = 'Gợi ý cục bộ';
  const fallback = DEMO_TRACKS.filter((t) => t.mood === key);
  renderTrackList('quick-list', fallback.length ? fallback : homeQuickTracks);
}

function renderGenreGrid() {
  const el = document.getElementById('genre-grid');
  if (!el) return;
  el.innerHTML = HOME_GENRES.map((g) => `
    <button type="button" class="genre-card" data-id="${g.id}" style="--gc:${g.color}">
      <strong>${g.name}</strong>
      <span>${g.sub}</span>
    </button>`).join('');
  el.querySelectorAll('.genre-card').forEach((card) => {
    card.addEventListener('click', () => {
      const g = HOME_GENRES.find((x) => x.id === card.dataset.id);
      if (!g) return;
      document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c.dataset.mood === g.id));
      loadHomeCategory(g.id, g.name, g.q);
      document.querySelector('.views').scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

document.getElementById('mood-row').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  chip.classList.add('active');
  const m = chip.dataset.mood;
  if (m === 'all') {
    loadHomeCategory('all', 'Phát nhanh', '');
  } else {
    const info = MOOD_QUERIES[m] || { label: chip.textContent, q: chip.textContent };
    loadHomeCategory(m, info.label, info.q);
  }
});

// Search Form, Live Autocomplete Suggestions, History & Trending Chips
const TRENDING_SEARCHES = ['Sơn Tùng M-TP', 'Chillies', 'Vũ.', 'Đen', 'HIEUTHUHAI', 'tlinh', 'Wren Evans', 'Billie Eilish', 'Lofi Chill'];
let searchHist = readSaved('luma_search_hist', []);
const searchInput = document.getElementById('search-input');
const playLinkBtn = document.getElementById('play-link-btn');
const suggestBox = document.getElementById('search-suggest');
const searchDiscover = document.getElementById('search-discover');
let sugTimer = 0;

function renderSearchDiscover() {
  const histWrap = document.getElementById('search-hist-wrap');
  const histEl = document.getElementById('search-history');
  const trendEl = document.getElementById('search-trending');
  if (histWrap && histEl) {
    histWrap.hidden = searchHist.length === 0;
    histEl.innerHTML = searchHist.map((q) => `<button type="button" class="s-chip" data-q="${q.replace(/"/g, '&quot;')}">${q}</button>`).join('');
    histEl.querySelectorAll('.s-chip').forEach((b) => b.addEventListener('click', () => runSearchQuery(b.dataset.q)));
  }
  if (trendEl) {
    trendEl.innerHTML = TRENDING_SEARCHES.map((q) => `<button type="button" class="s-chip" data-q="${q.replace(/"/g, '&quot;')}">${q}</button>`).join('');
    trendEl.querySelectorAll('.s-chip').forEach((b) => b.addEventListener('click', () => runSearchQuery(b.dataset.q)));
  }
}

function addSearchHistory(q) {
  searchHist = [q, ...searchHist.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 8);
  localStorage.setItem('luma_search_hist', JSON.stringify(searchHist));
  renderSearchDiscover();
}

function runSearchQuery(q) {
  searchInput.value = q;
  suggestBox.hidden = true;
  if (searchDiscover) searchDiscover.hidden = true;
  addSearchHistory(q);
  searchYouTubeMusic(q);
}

async function fetchSuggestions(q) {
  try {
    const [sugRes, songs] = await Promise.all([
      fetch(`https://api.piped.private.coffee/suggestions?query=${encodeURIComponent(q)}`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      fetchLiveTracks(q, 4),
    ]);
    if (searchInput.value.trim() !== q) return;
    const kw = Array.isArray(sugRes) ? sugRes.slice(0, 4) : [];
    if (!kw.length && !songs.length) { suggestBox.hidden = true; return; }
    let html = '';
    if (kw.length) {
      html += kw.map((s) => `
        <button type="button" class="sug-row" data-q="${String(s).replace(/"/g, '&quot;')}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <span>${s}</span>
        </button>`).join('');
    }
    if (songs.length) {
      html += '<div class="sug-sec">BÀI HÁT GỢI Ý</div>';
      html += songs.map((tr, i) => `
        <button type="button" class="sug-song" data-i="${i}">
          <div class="sug-art"><img src="${tr.thumb}" alt="" /></div>
          <div class="sug-meta"><strong>${String(tr.title).replaceAll('&','&amp;').replaceAll('<','&lt;')}</strong><span>${tr.artist}</span></div>
          <span class="sug-dur">${tr.dur || ''}</span>
        </button>`).join('');
    }
    suggestBox.innerHTML = html;
    suggestBox.hidden = false;
    suggestBox.querySelectorAll('.sug-row').forEach((row) =>
      row.addEventListener('click', () => runSearchQuery(row.dataset.q))
    );
    suggestBox.querySelectorAll('.sug-song').forEach((row) =>
      row.addEventListener('click', () => {
        suggestBox.hidden = true;
        addSearchHistory(q);
        playFromQueue(songs, +row.dataset.i, true);
      })
    );
  } catch {
    suggestBox.hidden = true;
  }
}

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim();
  const yt = extractYouTubeId(q);
  playLinkBtn.hidden = !yt;
  playLinkBtn.dataset.yt = yt || '';
  clearTimeout(sugTimer);
  if (!q) {
    suggestBox.hidden = true;
    if (searchDiscover) searchDiscover.hidden = false;
    return;
  }
  if (!yt && q.length >= 2) {
    sugTimer = setTimeout(() => fetchSuggestions(q), 220);
  } else {
    suggestBox.hidden = true;
  }
});
document.getElementById('clear-search-hist').addEventListener('click', () => {
  searchHist = [];
  localStorage.setItem('luma_search_hist', '[]');
  renderSearchDiscover();
});
document.getElementById('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = searchInput.value.trim();
  if (!q) return;
  suggestBox.hidden = true;
  const yt = extractYouTubeId(q);
  if (yt) {
    const tr = { id: `yt-${yt}`, ytId: yt, title: 'YouTube Music', artist: `ID: ${yt}`, thumb: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, lyrics: null };
    playFromQueue([tr], 0, true);
  } else {
    runSearchQuery(q);
  }
});
renderSearchDiscover();

// Desktop keyboard navigation (1-4 tabs, / focus search, Space play/pause)
window.addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea')) return;
  if (e.key === '/') {
    e.preventDefault();
    document.querySelector('.tab[data-tab="search"]').click();
    searchInput.focus();
  } else if (e.key === ' ') {
    e.preventDefault();
    togglePlay();
  } else if (['1', '2', '3', '4'].includes(e.key)) {
    const tabs = document.querySelectorAll('.tab');
    tabs[Number(e.key) - 1]?.click();
  }
});
playLinkBtn.addEventListener('click', () => {
  const yt = playLinkBtn.dataset.yt;
  if (!yt) return;
  const tr = { id: `yt-${yt}`, ytId: yt, title: 'YouTube Music', artist: `ID: ${yt}`, thumb: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, lyrics: null };
  playFromQueue([tr], 0, true);
});
document.getElementById('open-yt-btn').addEventListener('click', () => {
  document.querySelector('.tab[data-tab="search"]').click();
  searchInput.focus();
});

// Controls
const togglePlay = () => {
  const tr = currentTrack();
  if (tr.ytId) {
    if (!ytPlayer || typeof ytPlayer.playVideo !== 'function') {
      ensureYtPlayer(tr.ytId);
      fetchSyncedLyrics(tr);
      return;
    }
    if (state.ytPlaying) ytPlayer.pauseVideo(); else { videoRequested=true;videoDock.hidden=false;ytPlayer.playVideo(); }
  } else if (audio.paused) {
    playAudio();
  } else {
    audio.pause();
  }
};
document.getElementById('mini-play').addEventListener('click', togglePlay);
document.getElementById('mini-next')?.addEventListener('click', playNext);
document.getElementById('btn-play').addEventListener('click', togglePlay);
document.getElementById('btn-prev').addEventListener('click', playPrev);
document.getElementById('btn-next').addEventListener('click', playNext);

// Mochy Hero, Library, & 4-Style Player bindings
document.getElementById('hero-play-btn')?.addEventListener('click', () => {
  playFromQueue(state.queue, state.idx, true);
});
document.getElementById('hero-styles-btn')?.addEventListener('click', () => {
  showPlayer(true);
  applyPlayerStyle('vinyl');
});
document.getElementById('open-liked-card')?.addEventListener('click', () => {
  document.querySelector('.tab[data-tab="library"]')?.click();
});
document.getElementById('lib-search')?.addEventListener('input', renderLibraryView);
document.getElementById('lib-filters')?.addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  document.querySelectorAll('#lib-filters .chip').forEach((x) => x.classList.remove('active'));
  b.classList.add('active');
  activeLibFilter = b.dataset.lib || 'all';
  renderLibraryView();
});
document.getElementById('lib-import-banner')?.addEventListener('click', () => {
  document.querySelector('.tab[data-tab="settings"]')?.click();
  setTimeout(() => document.querySelector('.set-cat[data-cat="connections"]')?.click(), 60);
});

function applyPlayerStyle(style) {
  const sheet = document.getElementById('np-sheet');
  const vinyl = document.getElementById('zyx-vinyl-view');
  const layout = document.getElementById('np-layout');
  const ipod = document.getElementById('ipod-view');
  const bed = document.getElementById('bedside-view');
  if (!sheet) return;
  sheet.classList.remove('style-vinyl', 'style-main', 'style-poster', 'style-ipod', 'style-bedside');
  sheet.classList.add(`style-${style}`);
  if (vinyl) vinyl.hidden = style !== 'vinyl';
  if (layout) layout.hidden = style !== 'main' && style !== 'poster';
  if (ipod) ipod.hidden = style !== 'ipod';
  if (bed) bed.hidden = style !== 'bedside';
  document.querySelectorAll('#np-style-tabs .mode-pill').forEach((b) => b.classList.toggle('active', b.dataset.style === style));
  state.prefs.playerStyle = style;
  savePrefs();
}
document.getElementById('zv-play')?.addEventListener('click', togglePlay);
document.getElementById('zv-prev')?.addEventListener('click', playPrev);
document.getElementById('zv-next')?.addEventListener('click', playNext);
document.getElementById('zv-like')?.addEventListener('click', () => toggleLike());
document.getElementById('zv-btn-shuffle')?.addEventListener('click', () => document.getElementById('btn-shuffle')?.click());
document.getElementById('zv-btn-repeat')?.addEventListener('click', () => {
  document.getElementById('btn-repeat')?.click();
  document.getElementById('zv-btn-repeat')?.classList.toggle('active', state.prefs.repeat);
});
document.getElementById('zv-btn-lyrics')?.addEventListener('click', (e) => {
  const box = document.getElementById('zv-lyrics-inline');
  if (box) { box.classList.toggle('open'); e.currentTarget.classList.toggle('active', box.classList.contains('open')); }
});
document.getElementById('zv-btn-queue')?.addEventListener('click', () => {
  applyPlayerStyle('main');
  state.mode = 'queue';
  renderTrackList('np-queue', state.queue);
  updateModeUI();
});
document.getElementById('zv-vol')?.addEventListener('input', (e) => {
  const v = +e.target.value;
  state.prefs.volume = v;
  audio.volume = v / 100;
  if (ytPlayer && typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(v);
  savePrefs();
});
document.getElementById('zv-arc-svg')?.addEventListener('click', (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  const tr = currentTrack();
  if (tr.ytId && ytPlayer && typeof ytPlayer.getDuration === 'function') {
    const d = ytPlayer.getDuration();
    if (d > 0) ytPlayer.seekTo(frac * d, true);
  } else if (audio.duration) {
    audio.currentTime = frac * audio.duration;
  }
});

// ZYX Live Ambient Canvas (Smoke, Sakura, Snow, Aurora, Rain, Starry)
const LIVE_MODES = ['smoke', 'sakura', 'snow', 'aurora', 'rain', 'starry', 'off'];
const LIVE_NAMES = { smoke: 'Khói', sakura: 'Hoa anh đào', snow: 'Tuyết rơi', aurora: 'Cực quang', rain: 'Mưa đêm', starry: 'Sao đêm', off: 'Tắt' };
let liveMode = localStorage.getItem('luma_live_fx') || 'aurora';
function setLiveFx(m) {
  liveMode = LIVE_MODES.includes(m) ? m : 'smoke';
  localStorage.setItem('luma_live_fx', liveMode);
  const st = document.getElementById('fx-status');
  if (st) st.textContent = `Đang bật: ${LIVE_NAMES[liveMode] || liveMode}`;
  document.querySelectorAll('#set-live-fx .s-chip').forEach((b) => b.classList.toggle('active', b.dataset.fx === liveMode));
}
document.getElementById('zv-live-theme')?.addEventListener('click', () => {
  setLiveFx(LIVE_MODES[(LIVE_MODES.indexOf(liveMode) + 1) % LIVE_MODES.length]);
});
document.querySelectorAll('#set-live-fx .s-chip').forEach((b) =>
  b.addEventListener('click', () => setLiveFx(b.dataset.fx))
);
setLiveFx(liveMode);

// ZYX UI Style (Dark / ZYX Pop / Light) + Profile Name + Sleep Timer
function applyUiStyle(v) {
  document.body.classList.remove('ui-pop', 'ui-light');
  if (v === 'pop') document.body.classList.add('ui-pop');
  else if (v === 'light') document.body.classList.add('ui-light');
  state.prefs.uiStyle = v;
  savePrefs();
}
applyUiStyle(state.prefs.uiStyle || 'dark');
document.querySelectorAll('#set-ui-style button').forEach((b) => {
  b.classList.toggle('active', b.dataset.val === (state.prefs.uiStyle || 'dark'));
  b.addEventListener('click', () => {
    document.querySelectorAll('#set-ui-style button').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    applyUiStyle(b.dataset.val);
  });
});

const zpNameEl = document.getElementById('zp-display-name');
if (zpNameEl) zpNameEl.textContent = localStorage.getItem('luma_profile_name') || 'Luma Listener';
document.getElementById('zp-edit-name')?.addEventListener('click', () => {
  const cur = localStorage.getItem('luma_profile_name') || 'Luma Listener';
  const next = prompt('Nhập tên hiển thị của bạn:', cur);
  if (next && next.trim()) {
    localStorage.setItem('luma_profile_name', next.trim());
    if (zpNameEl) zpNameEl.textContent = next.trim();
  }
});

let sleepTimerId = 0, sleepEndAt = 0;
function setSleepTimer(mins) {
  clearInterval(sleepTimerId);
  const st = document.getElementById('sleep-status');
  if (!mins) { sleepEndAt = 0; if (st) st.textContent = 'Đang tắt'; return; }
  sleepEndAt = Date.now() + mins * 60000;
  const upd = () => {
    const rem = Math.max(0, Math.ceil((sleepEndAt - Date.now()) / 60000));
    if (st) st.textContent = rem > 0 ? `Tự tắt sau ${rem} phút` : 'Đã dừng nhạc theo hẹn giờ';
    if (Date.now() >= sleepEndAt) {
      clearInterval(sleepTimerId);
      if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') ytPlayer.pauseVideo();
      audio.pause();
    }
  };
  upd();
  sleepTimerId = setInterval(upd, 15000);
}
document.querySelectorAll('#set-sleep button').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#set-sleep button').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    setSleepTimer(+b.dataset.val);
  });
});
(function initAmbientCanvas() {
  const cv = document.getElementById('ambient-canvas');
  if (!cv || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = cv.getContext('2d');
  let W = 0, H = 0;
  const resize = () => { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);
  const pts = Array.from({ length: 36 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.4,
    vx: (Math.random() - 0.5) * 0.0012, vy: 0.0008 + Math.random() * 0.0022, a: Math.random() * 6.28,
  }));
  let t = 0;
  const draw = () => {
    requestAnimationFrame(draw);
    if (document.hidden) return;
    ctx.clearRect(0, 0, W, H);
    if (liveMode === 'off') return;
    t += 0.008;
    if (liveMode === 'smoke' || liveMode === 'aurora') {
      const cols = liveMode === 'aurora'
        ? ['rgba(56,189,248,0.14)', 'rgba(168,85,247,0.13)', 'rgba(16,185,129,0.12)']
        : ['rgba(229,179,163,0.11)', 'rgba(140,88,78,0.10)', 'rgba(255,59,107,0.08)'];
      cols.forEach((c, i) => {
        const cx = W * (0.25 + 0.5 * Math.sin(t * (0.5 + i * 0.2) + i * 2));
        const cy = H * (0.28 + 0.32 * Math.cos(t * (0.4 + i * 0.15) + i));
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * 0.52);
        g.addColorStop(0, c); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      });
      return;
    }
    pts.forEach((p) => {
      p.a += 0.02;
      if (liveMode === 'starry') {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.55 * Math.abs(Math.sin(p.a))})`;
        ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r * 1.4, 0, 6.28); ctx.fill();
        return;
      }
      p.y += liveMode === 'rain' ? p.vy * 4.5 : p.vy;
      p.x += liveMode === 'rain' ? -0.0018 : Math.sin(p.a) * 0.0008 + p.vx;
      if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;
      if (liveMode === 'rain') {
        ctx.strokeStyle = 'rgba(147,197,253,0.28)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(p.x * W, p.y * H); ctx.lineTo(p.x * W - 4, p.y * H + 16); ctx.stroke();
      } else if (liveMode === 'sakura') {
        ctx.fillStyle = 'rgba(251,182,206,0.58)';
        ctx.beginPath(); ctx.ellipse(p.x * W, p.y * H, p.r * 3.5, p.r * 1.9, p.a, 0, 6.28); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.52)';
        ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r * 2, 0, 6.28); ctx.fill();
      }
    });
  };
  draw();
})();
document.querySelectorAll('#np-style-tabs .mode-pill').forEach((btn) =>
  btn.addEventListener('click', () => applyPlayerStyle(btn.dataset.style))
);
document.getElementById('mode-queue-pill')?.addEventListener('click', () => {
  state.mode = state.mode === 'queue' ? 'art' : 'queue';
  renderTrackList('np-queue', state.queue);
  updateModeUI();
});
document.getElementById('np-volume')?.addEventListener('input', (e) => {
  const v = +e.target.value;
  state.prefs.volume = v;
  audio.volume = v / 100;
  if (ytPlayer && typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(v);
  const sv = document.getElementById('set-volume');
  if (sv) sv.value = v;
  savePrefs();
});
document.getElementById('ipod-play')?.addEventListener('click', togglePlay);
document.getElementById('ipod-center')?.addEventListener('click', togglePlay);
document.getElementById('ipod-prev')?.addEventListener('click', playPrev);
document.getElementById('ipod-next')?.addEventListener('click', playNext);
document.getElementById('ipod-menu')?.addEventListener('click', () => applyPlayerStyle('main'));
document.getElementById('bed-play')?.addEventListener('click', togglePlay);
document.getElementById('bed-prev')?.addEventListener('click', playPrev);
document.getElementById('bed-next')?.addEventListener('click', playNext);

// Live Mochy Bedside Analog Clock
(function initBedsideClock() {
  const ticks = document.getElementById('bed-ticks');
  if (ticks) {
    let lines = '';
    for (let i = 0; i < 60; i++) {
      const a = (i * 6) * Math.PI / 180;
      const major = i % 5 === 0;
      const r1 = major ? 76 : 82, r2 = 90;
      lines += `<line x1="${(100 + r1 * Math.sin(a)).toFixed(1)}" y1="${(100 - r1 * Math.cos(a)).toFixed(1)}" x2="${(100 + r2 * Math.sin(a)).toFixed(1)}" y2="${(100 - r2 * Math.cos(a)).toFixed(1)}" stroke-width="${major ? 2.6 : 1.2}" />`;
    }
    ticks.innerHTML = lines;
  }
  const tick = () => {
    const d = new Date();
    const h = d.getHours() % 12, m = d.getMinutes(), s = d.getSeconds();
    const hh = document.getElementById('hand-h'), hm = document.getElementById('hand-m'), hs = document.getElementById('hand-s'), dig = document.getElementById('bed-digital');
    if (hh) hh.setAttribute('transform', `rotate(${h * 30 + m * 0.5} 100 100)`);
    if (hm) hm.setAttribute('transform', `rotate(${m * 6 + s * 0.1} 100 100)`);
    if (hs) hs.setAttribute('transform', `rotate(${s * 6} 100 100)`);
    if (dig) dig.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };
  tick();
  setInterval(tick, 1000);
})();

const toggleLike = () => {
  const tr = currentTrack();
  if(tr.local){musicNotice('Bài này đã lưu trong Nhạc trên máy.');return;}
  if (state.likedMap.has(tr.id)) state.likedMap.delete(tr.id);
  else state.likedMap.set(tr.id, { id: tr.id, ytId: tr.ytId || '', title: tr.title, artist: tr.artist, dur: tr.dur || '', thumb: tr.thumb || '' });
  localStorage.setItem('luma_liked_tracks', JSON.stringify([...state.likedMap.values()]));
  syncTrackUI(tr);
  renderAllLists();
  if (typeof window.pushCloudSync === 'function') window.pushCloudSync();
};
document.getElementById('mini-like').addEventListener('click', toggleLike);
document.getElementById('np-like').addEventListener('click', toggleLike);

// Only the header handles vertical drags. Lyrics and sliders retain native gestures.
function showPlayer(open) {
  const sheet = document.getElementById('np-sheet');
  sheet.classList.toggle('open', open);
  sheet.setAttribute('aria-hidden', String(!open));
}
const playerHeader = document.querySelector('.np-top');
let dragStart = null;
playerHeader.addEventListener('touchstart', e => {
  dragStart = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
playerHeader.addEventListener('touchcancel', () => dragStart = null);
playerHeader.addEventListener('touchend', e => {
  if (!dragStart) return;
  const end = e.changedTouches[0];
  const dy = end.clientY - dragStart.clientY;
  const dx = Math.abs(end.clientX - dragStart.clientX);
  dragStart = null;
  if (dy > 60 && dy > dx * 1.4) {
    if (e.cancelable) e.preventDefault();
    showPlayer(false);
  }
}, {passive:false});
// Now Playing Sheet
document.getElementById('mini-open').addEventListener('click', () => showPlayer(true));
document.getElementById('np-close').addEventListener('click', () => showPlayer(false));
document.getElementById('mode-art')?.addEventListener('click', () => { state.mode = 'art'; updateModeUI(); });
document.getElementById('mode-lyrics')?.addEventListener('click', () => { state.mode = state.mode === 'lyrics' ? 'art' : 'lyrics'; updateModeUI(); });
document.getElementById('mode-queue')?.addEventListener('click', () => { state.mode = state.mode === 'queue' ? 'art' : 'queue'; renderTrackList('np-queue', state.queue); updateModeUI(); });
document.getElementById('np-vinyl-toggle').addEventListener('click', () => {
  state.vinyl = !state.vinyl;
  document.getElementById('np-cover').classList.toggle('vinyl', state.vinyl);
  updateModeUI();
});
let originalQueue=null;
function resetShuffle(){
  originalQueue=null;
  for(const id of ['btn-shuffle','zv-btn-shuffle'])document.getElementById(id)?.classList.remove('active');
}
document.getElementById('btn-shuffle').addEventListener('click',()=>{
  const cur=currentTrack();
  if(originalQueue){
    state.queue=originalQueue;state.idx=state.queue.indexOf(cur);resetShuffle();
  }else{
    if(state.queue.length<2)return;
    originalQueue=state.queue.slice();
    const rest=state.queue.filter((_,i)=>i!==state.idx);
    for(let i=rest.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [rest[i],rest[j]]=[rest[j],rest[i]];
    }
    state.queue=[cur,...rest];state.idx=0;
    for(const id of ['btn-shuffle','zv-btn-shuffle'])document.getElementById(id)?.classList.add('active');
  }
  renderTrackList('np-queue',state.queue);
});
const btnRepeat=document.getElementById('btn-repeat');
btnRepeat.addEventListener('click',()=>setRepeat(!state.prefs.repeat));
window.addEventListener('resize', updateModeUI);

// Unified progress & synced lyrics ticker (works for both <audio> and YouTube Player!)
const slider = document.getElementById('seek-slider');
audio.addEventListener('play', updatePlayIcons);
audio.addEventListener('pause', updatePlayIcons);

setInterval(() => {
  const tr = currentTrack();
  if(document.hidden)return;
  let cur = 0, dur = 0;
  if (tr.ytId && ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
    cur = ytPlayer.getCurrentTime() || 0;
    dur = ytPlayer.getDuration() || 0;
  } else {
    cur = audio.currentTime || 0;
    dur = audio.duration || 0;
  }
  const pct = dur > 0 ? (cur / dur) * 100 : 0;
  slider.value = pct;
  document.getElementById('mini-prog-fill').style.width = `${pct}%`;
  document.getElementById('t-cur').textContent = fmt(cur);
  document.getElementById('t-dur').textContent = fmt(dur);
  const zvCur = document.getElementById('zv-t-cur');
  const zvDur = document.getElementById('zv-t-dur');
  const zvFill = document.getElementById('zv-arc-fill');
  const zvDot = document.getElementById('zv-arc-dot');
  if (zvCur) zvCur.textContent = fmt(cur);
  if (zvDur) zvDur.textContent = fmt(dur);
  if (zvFill && zvDot) {
    const f = Math.max(0, Math.min(1, pct / 100));
    const len = zvFill.getTotalLength ? zvFill.getTotalLength() : 320;
    zvFill.style.strokeDasharray = `${len}`;
    zvFill.style.strokeDashoffset = `${len * (1 - f)}`;
    const x = (1 - f) * (1 - f) * 28 + 2 * (1 - f) * f * 180 + f * f * 332;
    const y = (1 - f) * (1 - f) * 18 + 2 * (1 - f) * f * 112 + f * f * 18;
    zvDot.setAttribute('cx', x.toFixed(1));
    zvDot.setAttribute('cy', y.toFixed(1));
  }

  if (tr.lyrics && tr.lyrics.length) {
    let active = 0;
    tr.lyrics.forEach((l, i) => { if (cur >= l.t) active = i; });
    ['np-lyrics', 'zv-lyrics-inline'].forEach((id) => {
      const box = document.getElementById(id);
      if (!box) return;
      box.querySelectorAll('.l-line').forEach((el, i) => {
        const wasActive = el.classList.contains('active');
        el.classList.toggle('active', i === active);
        if (i === active && !wasActive && !box.hidden) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }
}, 250);

slider.addEventListener('input', () => {
  const tr = currentTrack();
  if (tr.ytId && ytPlayer && typeof ytPlayer.getDuration === 'function') {
    const d = ytPlayer.getDuration();
    if (d > 0) ytPlayer.seekTo((slider.value / 100) * d, true);
  } else if (audio.duration) {
    audio.currentTime = (slider.value / 100) * audio.duration;
  }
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
  const updating=!!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updating && !reloaded) { reloaded = true; musicNotice('Có bản mới. Mở lại ứng dụng để cập nhật.'); }
  });
  navigator.serviceWorker.register('./sw.js').then((reg) => reg.update()).catch(() => {});
}

// Desktop-style Settings 4-group category drill-down & bindings
function updateSettingsSummaries() {
  const szMap = { sm: 'Nhỏ', md: 'Vừa', lg: 'Lớn' };
  const sSound = document.getElementById('sum-sound');
  const sLyrics = document.getElementById('sum-lyrics');
  const sBg = document.getElementById('sum-bg');
  const sLikes = document.getElementById('sum-likes');
  const accLikes = document.getElementById('acc-likes-info');
  if (sSound) sSound.textContent = `Âm lượng ${state.prefs.volume}%`;
  if (sLyrics) sLyrics.textContent = `${state.prefs.autoLyrics ? 'Đồng bộ' : 'Tắt'} · Cỡ ${szMap[state.prefs.lyricSize] || 'Vừa'}`;
  if (sBg) sBg.textContent = state.prefs.bgMode === 'black' ? 'Đen tuyền' : 'Đen xám';
  const n = state.likedMap.size;
  const r = recentTracks.length;
  const auth = readSaved('luma_auth', null);
  if (sLikes) sLikes.textContent = auth ? `${auth.user} (${auth.provider}) · ${n} thích` : `${n} thích · ${r} đã nghe`;
  if (accLikes) accLikes.textContent = `${n} bài yêu thích · ${r} bài nghe gần đây`;
}

function initSettings() {
  const setIndex = document.getElementById('set-index');
  const setDetail = document.getElementById('set-detail');
  const subTitle = document.getElementById('set-sub-title');
  const panels = document.querySelectorAll('.set-panel');

  const closeCat = () => {
    setIndex.hidden = false;
    setDetail.hidden = true;
    panels.forEach((p) => { p.hidden = true; });
    updateSettingsSummaries();
  };
  window.closeSettingsCat = closeCat;

  document.querySelectorAll('.set-cat').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      subTitle.textContent = btn.querySelector('strong').textContent;
      setIndex.hidden = true;
      setDetail.hidden = false;
      panels.forEach((p) => { p.hidden = p.dataset.panel !== cat; });
      document.querySelector('.views').scrollTop = 0;
    });
  });
  document.getElementById('set-back').addEventListener('click', closeCat);

  const ap = document.getElementById('set-autoplay');
  const rp = document.getElementById('set-repeat');
  const vn = document.getElementById('set-vinyl');
  const ly = document.getElementById('set-lyrics');
  const vol = document.getElementById('set-volume');
  const volVal = document.getElementById('vol-val');
  const mp = document.getElementById('set-mini-prog');
  const ml = document.getElementById('set-mini-like');
  const lyrBox = document.getElementById('np-lyrics');
  const shell = document.querySelector('.app-shell');

  const applyMiniVis = () => {
    document.querySelector('.mini-prog').hidden = !state.prefs.miniProg;
    document.getElementById('mini-like').hidden = !state.prefs.miniLike;
  };
  const applyVol = (v) => {
    state.prefs.volume = v;
    volVal.textContent = `${v}%`;
    audio.volume = v / 100;
    if (ytPlayer && typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(v);
  };

  ap.checked = state.prefs.autoplay;
  rp.checked = state.prefs.repeat;
  vn.checked = state.prefs.vinyl;
  ly.checked = state.prefs.autoLyrics;
  vol.value = state.prefs.volume;
  mp.checked = state.prefs.miniProg;
  ml.checked = state.prefs.miniLike;
  applyVol(state.prefs.volume);
  applyMiniVis();
  document.getElementById('np-cover').classList.toggle('vinyl', state.vinyl);
  lyrBox.classList.add(`sz-${state.prefs.lyricSize}`);
  shell.classList.toggle('bg-black', state.prefs.bgMode === 'black');
  updateModeUI();
  updateSettingsSummaries();

  ap.addEventListener('change', () => { state.prefs.autoplay = ap.checked; savePrefs(); });
  rp.addEventListener('change', () => setRepeat(rp.checked));
  vn.addEventListener('change', () => {
    state.prefs.vinyl = vn.checked;
    state.vinyl = vn.checked;
    document.getElementById('np-cover').classList.toggle('vinyl', state.vinyl);
    savePrefs();
  });
  ly.addEventListener('change', () => { state.prefs.autoLyrics = ly.checked; savePrefs(); updateSettingsSummaries(); });
  vol.addEventListener('input', () => { applyVol(+vol.value); savePrefs(); updateSettingsSummaries(); });
  mp.addEventListener('change', () => { state.prefs.miniProg = mp.checked; applyMiniVis(); savePrefs(); });
  ml.addEventListener('change', () => { state.prefs.miniLike = ml.checked; applyMiniVis(); savePrefs(); });

  const bindSeg = (id, cur, onPick) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.val === cur);
      b.addEventListener('click', () => {
        el.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        onPick(b.dataset.val);
        savePrefs();
        updateSettingsSummaries();
      });
    });
  };
  bindSeg('set-eq', state.prefs.eq, (v) => { state.prefs.eq = v; });
  bindSeg('set-lyric-size', state.prefs.lyricSize, (v) => {
    state.prefs.lyricSize = v;
    lyrBox.classList.remove('sz-sm', 'sz-md', 'sz-lg');
    lyrBox.classList.add(`sz-${v}`);
  });
  bindSeg('set-np-mode', state.prefs.npMode, (v) => {
    state.prefs.npMode = v;
    state.mode = v;
    updateModeUI();
  });
  bindSeg('set-bg-mode', state.prefs.bgMode, (v) => {
    state.prefs.bgMode = v;
    shell.classList.toggle('bg-black', v === 'black');
  });
  bindSeg('set-start-tab', state.prefs.startTab, (v) => { state.prefs.startTab = v; });

  document.getElementById('set-clear-likes').addEventListener('click', () => {
    state.likedMap.clear();
    localStorage.setItem('luma_liked_tracks', '[]');
    syncLikeUI();
    renderAllLists();
    updateSettingsSummaries();
  });
  document.getElementById('set-go-search').addEventListener('click', () => {
    document.querySelector('.tab[data-tab="search"]').click();
  });
  document.getElementById('set-reset-all').addEventListener('click', () => {
    localStorage.removeItem('luma_prefs');
    location.reload();
  });
  document.getElementById('set-check-upd').addEventListener('click', async () => {
    const st = document.getElementById('set-upd-status');
    st.textContent = 'Đang kiểm tra bản mới...';
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if(!reg){st.textContent='Thiết bị chưa đăng ký cập nhật ngoại tuyến.';return;}
      await reg.update();
      st.textContent=reg.installing||reg.waiting?'Có bản cập nhật. Mở lại ứng dụng để áp dụng.':'Chưa có bản cập nhật mới.';
    }catch{st.textContent='Không thể kiểm tra cập nhật. Hãy thử lại khi có mạng.';}
  });
  document.getElementById('set-clear-cache').addEventListener('click', async () => {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k=>/^luma-mobile-v\d+$/.test(k)).map((k) => caches.delete(k)));
    }
    location.reload();
  });

  if (state.prefs.startTab && state.prefs.startTab !== 'home') {
    const t = document.querySelector(`.tab[data-tab="${state.prefs.startTab}"]`);
    if (t) t.click();
  }

  // Real 1-tap Firebase Google Sign-In + Real-Time Firestore Cloud Sync
  const authCard = document.getElementById('u066-auth');
  if (authCard) {
    const its = [...authCard.querySelectorAll('.u066-it')];
    const bs = its.map((it) => it.querySelector('.u066-b'));
    const msg = authCard.querySelector('.u066-msg');
    const back = authCard.querySelector('.u066-back');
    const syncActions = document.getElementById('auth-sync-actions');
    const btnSyncNow = document.getElementById('btn-sync-now');
    const btnSyncYt = document.getElementById('btn-sync-yt');
    const gBtn = bs[0];
    let fbAuth = null, fbDb = null, currentUser = null, unsubSnap = null, applyingRemote = false;
    let ytAccessToken = sessionStorage.getItem('luma_yt_token') || '';

    const pullYouTubeLiked = async (token) => {
      if (!token) {
        msg.textContent = 'Bấm Đăng xuất rồi đăng nhập lại Google để cấp quyền đọc YouTube Music.';
        return;
      }
      msg.textContent = 'Đang kéo nhạc đã thích từ YouTube Music…';
      try {
        const res = await fetch('https://www.googleapis.com/youtube/v3/videos?part=snippet&myRating=like&maxResults=25', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          const reason = err?.error?.message || `HTTP ${res.status}`;
          msg.textContent = reason.includes('YouTube Data API')
            ? 'Cần bật YouTube Data API v3 trên Google Cloud cho dự án gay323.'
            : `Không kéo được từ YouTube: ${reason}`;
          return;
        }
        const data = await res.json();
        const items = (data.items || []).map((it) => ({
          id: `yt-${it.id}`,
          ytId: it.id,
          title: it.snippet?.title || 'YouTube Track',
          artist: (it.snippet?.channelTitle || 'YouTube Music').replace(/ - Topic$/i, ''),
          dur: '',
          thumb: `https://i.ytimg.com/vi/${it.id}/hqdefault.jpg`,
        }));
        if (items.length) {
          mergeSyncPayload({ liked: items });
          await pushCloudSync();
          msg.textContent = `Đã kéo ${items.length} bài từ YouTube Music & đồng bộ lên đám mây!`;
        } else {
          msg.textContent = 'Không thấy video/nhạc đã thích trên tài khoản YouTube này.';
        }
      } catch {
        msg.textContent = 'Lỗi kết nối YouTube API';
      }
    };

    bs.forEach((b) => { b.dataset.l = b.querySelector('.u066-tx').innerHTML; });

    const mergeSyncPayload = (remote) => {
      if (!remote || typeof remote !== 'object') return;
      applyingRemote = true;
      try {
        if (Array.isArray(remote.liked)) {
          remote.liked.forEach((t) => { if (t?.id) state.likedMap.set(t.id, t); });
          localStorage.setItem('luma_liked_tracks', JSON.stringify([...state.likedMap.values()]));
        }
        if (Array.isArray(remote.recent)) {
          const seen = new Set();
          recentTracks = [...recentTracks, ...remote.recent].filter((t) => {
            if (!t?.id || seen.has(t.id)) return false;
            seen.add(t.id); return true;
          }).slice(0, 15);
          localStorage.setItem('luma_recent_tracks', JSON.stringify(recentTracks));
        }
        syncTrackUI(currentTrack());
        renderAllLists();
        renderRecentShelf();
        updateSettingsSummaries();
      } finally {
        applyingRemote = false;
      }
    };

    const pushCloudSync = async () => {
      if (!fbDb || !currentUser || applyingRemote) return;
      try {
        await fbDb.collection('users').doc(currentUser.uid).set({
          updatedAt: Date.now(),
          liked: [...state.likedMap.values()].map((t) => ({ id: t.id, ytId: t.ytId || '', title: t.title, artist: t.artist, dur: t.dur || '', thumb: t.thumb || '' })),
          recent: recentTracks.map((t) => ({ id: t.id, ytId: t.ytId || '', title: t.title, artist: t.artist, dur: t.dur || '', thumb: t.thumb || '' })),
          prefs: state.prefs,
        }, { merge: true });
      } catch {}
    };
    window.pushCloudSync = pushCloudSync;

    const setSignedInUI = (user) => {
      authCard.classList.add('is-pick', 'is-done');
      gBtn.classList.remove('busy');
      gBtn.classList.add('ok');
      gBtn.querySelector('.u066-tx').innerHTML = `${user.displayName || 'Tài khoản Google'}<small>${user.email || ''}</small>`;
      syncActions.hidden = false;
      back.tabIndex = 0;
      localStorage.setItem('luma_auth', JSON.stringify({ provider: 'Google', user: user.displayName || 'Google', account: user.email || '' }));
      updateSettingsSummaries();
    };

    const setSignedOutUI = () => {
      localStorage.removeItem('luma_auth');
      authCard.classList.remove('is-pick', 'is-done');
      its.forEach((it, k) => { it.classList.remove('gone'); it.style.setProperty('--i', k); });
      bs.forEach((b) => { b.classList.remove('busy', 'ok'); b.tabIndex = 0; b.querySelector('.u066-tx').innerHTML = b.dataset.l; });
      syncActions.hidden = true;
      back.tabIndex = -1;
      updateSettingsSummaries();
    };

    if (window.firebase) {
      try {
        if (!firebase.apps.length) {
          firebase.initializeApp({
            apiKey: 'AIzaSyCQkB8BJAid5d_5CwXJvFbTvwRbfLi1bos',
            authDomain: 'gay323.firebaseapp.com',
            projectId: 'gay323',
            storageBucket: 'gay323.firebasestorage.app',
            messagingSenderId: '865087712984',
            appId: '1:865087712984:web:f7636ade07b30af3b571ad',
          });
        }
        fbAuth = firebase.auth();
        fbDb = firebase.firestore();
        fbAuth.getRedirectResult().then((res) => {
          if (res?.credential?.accessToken) {
            ytAccessToken = res.credential.accessToken;
            sessionStorage.setItem('luma_yt_token', ytAccessToken);
            pullYouTubeLiked(ytAccessToken);
          }
        }).catch(() => {});
        fbAuth.onAuthStateChanged(async (user) => {
          currentUser = user;
          if (unsubSnap) { unsubSnap(); unsubSnap = null; }
          if (user) {
            setSignedInUI(user);
            msg.textContent = 'Đang đồng bộ đám mây…';
            const docRef = fbDb.collection('users').doc(user.uid);
            unsubSnap = docRef.onSnapshot((snap) => {
              if (snap.exists) mergeSyncPayload(snap.data());
              msg.textContent = `Tự đồng bộ trực tiếp (${state.likedMap.size} thích · ${recentTracks.length} đã nghe)`;
            }, () => {
              msg.textContent = 'Đã đăng nhập Google';
            });
            await pushCloudSync();
          } else {
            setSignedOutUI();
            msg.textContent = '';
          }
        });
      } catch {}
    }

    gBtn.addEventListener('click', async () => {
      if (gBtn.classList.contains('ok')) return;
      if (!fbAuth) { msg.textContent = 'Đang tải dịch vụ đăng nhập, thử lại sau 2 giây…'; return; }
      gBtn.classList.add('busy');
      msg.textContent = 'Đang mở đăng nhập Google…';
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/youtube.readonly');
      try {
        const res = await fbAuth.signInWithPopup(provider);
        if (res?.credential?.accessToken) {
          ytAccessToken = res.credential.accessToken;
          sessionStorage.setItem('luma_yt_token', ytAccessToken);
          pullYouTubeLiked(ytAccessToken);
        }
      } catch (err) {
        if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
          fbAuth.signInWithRedirect(provider);
          return;
        }
        gBtn.classList.remove('busy');
        msg.textContent = err?.code === 'auth/popup-closed-by-user' ? 'Đã hủy đăng nhập' : (err?.message || 'Đăng nhập thất bại');
      }
    });

    btnSyncNow.addEventListener('click', async () => {
      if (!currentUser) return;
      msg.textContent = 'Đang đồng bộ hai chiều…';
      await pushCloudSync();
      msg.textContent = `Đã đồng bộ lúc ${new Date().toLocaleTimeString('vi-VN')}`;
    });
    if (btnSyncYt) btnSyncYt.addEventListener('click', () => pullYouTubeLiked(ytAccessToken));

    const goAcc = document.getElementById('set-go-account');
    if (goAcc) goAcc.addEventListener('click', () => {
      window.closeSettingsCat();
      document.querySelector('.set-cat[data-cat="account"]')?.click();
    });
    const plForm = document.getElementById('pl-import-form');
    if (plForm) plForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const raw = document.getElementById('pl-import-input').value.trim();
      const st = document.getElementById('pl-import-status');
      const m = raw.match(/[?&]list=([A-Za-z0-9_-]+)/);
      if (!m) { st.textContent = 'Link không hợp lệ — cần chứa tham số list=...'; return; }
      st.textContent = 'Đang tải danh sách bài hát…';
      try {
        const res = await fetch(`https://api.piped.private.coffee/playlists/${encodeURIComponent(m[1])}`);
        if (!res.ok) throw new Error('fetch');
        const data = await res.json();
        const items = (data.relatedStreams || []).filter((it) => it.url && it.url.includes('v=')).slice(0, 40).map((it) => {
          const ytId = it.url.split('v=')[1].split('&')[0];
          return {
            id: `yt-${ytId}`, ytId,
            title: it.title || 'YouTube Track',
            artist: (it.uploaderName || 'YouTube Music').replace(/ - Topic$/i, ''),
            dur: it.duration > 0 ? fmt(it.duration) : '',
            thumb: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
          };
        });
        if (!items.length) throw new Error('empty');
        mergeSyncPayload({ liked: items });
        await pushCloudSync();
        document.getElementById('pl-import-input').value = '';
        st.textContent = `Đã nhập ${items.length} bài từ "${data.name || 'Playlist'}" vào Thư viện!`;
      } catch {
        st.textContent = 'Không đọc được playlist (hãy đặt playlist ở chế độ Công khai hoặc Không công khai).';
      }
    });

    back.addEventListener('click', async () => {
      if (fbAuth) await fbAuth.signOut();
      setSignedOutUI();
      msg.textContent = 'Đã đăng xuất';
    });

    document.getElementById('btn-export-code').addEventListener('click', async () => {
      const raw = JSON.stringify({ liked: [...state.likedMap.values()], recent: recentTracks });
      const code = btoa(unescape(encodeURIComponent(raw)));
      try {
        await navigator.clipboard.writeText(code);
        msg.textContent = 'Đã sao chép mã đồng bộ — dán sang máy khác để nhập!';
      } catch {
        prompt('Sao chép mã đồng bộ này:', code);
      }
    });

    document.getElementById('btn-import-code').addEventListener('click', () => {
      const code = prompt('Dán mã đồng bộ từ thiết bị khác:');
      if (!code) return;
      try {
        const data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
        mergeSyncPayload(data);
        pushCloudSync();
        msg.textContent = `Đã nhập thành công (${state.likedMap.size} thích · ${recentTracks.length} đã nghe)`;
      } catch {
        msg.textContent = 'Mã đồng bộ không hợp lệ';
      }
    });
  }
}

// Init
applyTheme(state.theme);
applyIcon(state.icon);
renderPickers();
renderGenreGrid();
renderRecentShelf();
initSettings();
syncTrackUI(DEMO_TRACKS[0]);
fetchSyncedLyrics(DEMO_TRACKS[0]);
renderAllLists();
applyPlayerStyle(state.prefs.playerStyle || 'vinyl');
setRepeat(state.prefs.repeat);
initDeviceSongs();
hydrateHomeFeed();
