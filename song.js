/* ---------- Demo playlists ---------- */
const moodPlaylists = {
  happy: [
    { title: "Sunrise Groove", artist: "Nova Prime", mood: "Happy", length: "3:24" },
    { title: "Good Vibes Only", artist: "Skyline Echo", mood: "Upbeat", length: "2:57" },
    { title: "Smile With Me", artist: "Neon Fields", mood: "Joyful", length: "3:41" },
    { title: "Weekend Lights", artist: "Midnight Drive", mood: "Party", length: "3:05" }
  ],
  sad: [
    { title: "Falling Raindrops", artist: "Lone Harbor", mood: "Melancholy", length: "4:12" },
    { title: "Lost Pages", artist: "Echoing Room", mood: "Slow", length: "3:58" },
    { title: "Blue Window", artist: "City Ghosts", mood: "Soft", length: "4:03" },
    { title: "Empty Station", artist: "Last Train", mood: "Emotional", length: "3:39" }
  ],
  relaxed: [
    { title: "Cloud Drift", artist: "Oceanic Loops", mood: "Chill", length: "3:45" },
    { title: "Midnight Tea", artist: "LoFi Lanterns", mood: "Calm", length: "2:51" },
    { title: "Soft Horizon", artist: "Aurora Tides", mood: "Ambient", length: "4:20" },
    { title: "Lazy Sunday", artist: "Couchwave", mood: "Laid-back", length: "3:14" }
  ],
  energetic: [
    { title: "Voltage Rush", artist: "Pulse Engine", mood: "High Energy", length: "2:59" },
    { title: "Neon Sprint", artist: "Cybertrack", mood: "Workout", length: "3:18" },
    { title: "Firestarter", artist: "Rogue Sparks", mood: "Hype", length: "3:06" },
    { title: "Bass Runner", artist: "Sky Circuit", mood: "EDM", length: "2:48" }
  ],
  romantic: [
    { title: "Stolen Glances", artist: "Velvet Echo", mood: "Romantic", length: "3:34" },
    { title: "Moonlit Balcony", artist: "Soft Skyline", mood: "Slow Dance", length: "4:08" },
    { title: "Closer Than Words", artist: "Heartline", mood: "Love", length: "3:52" },
    { title: "Rose Petals", artist: "Scarlet Room", mood: "Warm", length: "3:21" }
  ],
  focus: [
    { title: "Code Stream", artist: "Binary Bloom", mood: "Focus", length: "3:00" },
    { title: "Deep Tunnel", artist: "Quiet Circuit", mood: "Concentration", length: "2:44" },
    { title: "Midnight Study", artist: "LoFi Ledger", mood: "Study", length: "3:16" },
    { title: "Neural Paths", artist: "Mind Grid", mood: "Instrumental", length: "3:37" }
  ]
};

/* ---------- DOM refs ---------- */
const songsListEl = document.getElementById("songs-list");
const recommendSubtitleEl = document.getElementById("recommend-subtitle");
const moodButtons = document.querySelectorAll(".mood-chip");
const refreshBtn = document.getElementById("refresh-recs");

/* ---------- helper ---------- */
function titleCase(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/* ---------- Render Songs (non-playable by default) ---------- */
function renderSongs(moodKey) {
  const playlist = moodPlaylists[moodKey] || [];
  songsListEl.innerHTML = "";

  playlist.forEach((song) => {
    const card = document.createElement("article");
    card.className = "song-card";
    card.innerHTML = `
      <div class="song-art"></div>
      <div class="song-info">
        <div class="song-title">${song.title}</div>
        <div class="song-meta">
          <span>${song.artist}</span>
          <span class="song-pill">${song.mood}</span>
        </div>
      </div>
      <div class="song-time-wrap">
        <div class="song-time">${song.length}</div>
        <button class="play-btn" type="button" aria-label="Play ${song.title}" onclick="onPlayClicked('${song.title}', '${song.artist}')">
          ▶
        </button>
      </div>
    `;
    songsListEl.appendChild(card);
  });

  recommendSubtitleEl.innerHTML = `Based on your mood: <strong>${titleCase(moodKey)}</strong>`;
}

/* ---------- Mood interactions ---------- */
moodButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    moodButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const moodKey = btn.getAttribute("data-mood");
    renderSongs(moodKey);
  });
});

/* ---------- Refresh recommendations ---------- */
refreshBtn.addEventListener("click", () => {
  // simple visual refresh: shuffle current playlist
  const currentMood = document.querySelector(".mood-chip.active").getAttribute("data-mood");
  const arr = [...(moodPlaylists[currentMood] || [])];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // temporarily override
  const original = moodPlaylists[currentMood];
  moodPlaylists[currentMood] = arr;
  renderSongs(currentMood);
  setTimeout(() => { moodPlaylists[currentMood] = original; }, 4000);
});

/* ---------- Play click -> show player modal ---------- */
function onPlayClicked(title, artist) {
  // songs are not playable directly per requirement: ask which player
  document.getElementById('modal-song-title').textContent = `${title} — ${artist}`;
  openPlayerModal(title, artist);
}

/* player modal functions */
function openPlayerModal(title, artist) {
  const modal = document.getElementById('player-modal');
  modal.setAttribute('aria-hidden', 'false');
}
function closePlayerModal() {
  const modal = document.getElementById('player-modal');
  modal.setAttribute('aria-hidden', 'true');
  // hide file picker if open
  document.getElementById('local-file-picker').value = '';
}

/* choose player */
function usePlayer(type) {
  const songText = document.getElementById('modal-song-title').textContent;
  if (type === 'web') {
    // Open a simple in-page audio player modal: we will ask user to provide an mp3 URL - demo
    const url = prompt(`Web Player selected for:\n${songText}\n\n(Enter a direct audio URL to play, or Cancel)`);
    if (url) {
      closePlayerModal();
      playInPage(url, songText);
    }
  } else if (type === 'spotify') {
    // For demo: search Spotify using web search (would require Spotify API for real integration)
    closePlayerModal();
    const query = encodeURIComponent(songText);
    window.open(`https://open.spotify.com/search/${query}`, '_blank');
  } else if (type === 'local') {
    // open file picker
    document.getElementById('local-file-picker').click();
  }
}

/* play local file chooser */
function playLocalFile(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const title = document.getElementById('modal-song-title').textContent;
  closePlayerModal();
  playInPage(url, `${title} (local file)`);
}

/* simple in-page player */
function playInPage(src, label) {
  // create minimal player overlay
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.background = 'rgba(0,0,0,0.6)';
  overlay.style.display = 'flex';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.zIndex = 99999;

  const box = document.createElement('div');
  box.style.background = '#0b0b10';
  box.style.padding = '18px';
  box.style.borderRadius = '12px';
  box.style.boxShadow = '0 20px 60px rgba(0,0,0,0.8)';
  box.style.minWidth = '320px';
  box.style.textAlign = 'center';
  box.innerHTML = `<div style="color:#fff;margin-bottom:8px;font-weight:600">${label}</div>`;

  const audio = document.createElement('audio');
  audio.src = src;
  audio.controls = true;
  audio.autoplay = true;
  audio.style.width = '100%';

  const closeBtn = document.createElement('button');
  closeBtn.textContent = 'Close';
  closeBtn.style.marginTop = '12px';
  closeBtn.onclick = () => { audio.pause(); document.body.removeChild(overlay); };

  box.appendChild(audio);
  box.appendChild(closeBtn);
  overlay.appendChild(box);
  document.body.appendChild(overlay);
}

/* ---------- Initial render ---------- */
renderSongs('happy');

/* ---------- Auth UI: show user if logged in ---------- */
function showAuthStatus() {
  const authArea = document.getElementById("auth-area");
  if (!authArea) return;
  const sessionJson = localStorage.getItem("songgit_session");
  if (!sessionJson) return;
  try {
    const session = JSON.parse(sessionJson);
    if (!session || !session.email) return;
    const usersJson = localStorage.getItem("songgit_users");
    const users = usersJson ? JSON.parse(usersJson) : {};
    const user = users[session.email];
    if (!user) {
      // invalid session
      localStorage.removeItem('songgit_session');
      return;
    }
    authArea.innerHTML = `
      <div class="user-info" style="display:flex;align-items:center;gap:10px">
        <span style="font-size:0.9rem">Hi, ${escapeHtml(user.name.split(' ')[0] || user.name)}</span>
        <button id="signout-btn" class="btn-outline">Sign Out</button>
      </div>
    `;
    document.getElementById('signout-btn').addEventListener('click', () => {
      localStorage.removeItem('songgit_session');
      location.reload();
    });
  } catch (e) {
    console.error(e);
  }
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (m) { return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[m]; });
}
showAuthStatus();

/* ---------- Audio tracker (music-only) ---------- */
/**
 * Implementation notes:
 * - Preferred: use getDisplayMedia({ audio: true }) so user can share tab/system audio (best for capturing music player output).
 * - Fallback: use getUserMedia({ audio: true }) via microphone (may capture speech).
 * - A heuristic detector (RMS + spectral centroid variance) is used to detect "music-like" audio segments.
 * - When music is detected, this demo triggers a mock "recognition" that picks a likely track from the current recommended list and notifies the user.
 *
 * Important: Real song identification requires a third-party service (ACRCloud, Shazam, etc.) — this demo only simulates recognition.
 */

let audioContext = null;
let analyser = null;
let sourceNode = null;
let tracking = false;
let trackerInterval = null;
let captureStream = null;

const audioStatusEl = document.getElementById('audio-status');
const trackBtn = document.getElementById('audio-track-btn');
const TOAST = document.getElementById('detector-toast');

async function toggleAudioTracker() {
  if (tracking) {
    stopAudioTracker();
  } else {
    await startAudioTracker();
  }
}

function showToast(text, ms = 3500) {
  TOAST.textContent = text;
  TOAST.classList.add('show');
  setTimeout(() => { TOAST.classList.remove('show'); }, ms);
}

async function startAudioTracker() {
  // ask for notification permission (optional)
  if (Notification && Notification.permission !== 'granted') {
    try { await Notification.requestPermission(); } catch (e) { /* ignore */ }
  }

  // create AudioContext
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    alert('Web Audio API not supported in this browser.');
    return;
  }

  // Prefer getDisplayMedia (tab/system audio). If not available or rejected, fallback to microphone.
  try {
    captureStream = await navigator.mediaDevices.getDisplayMedia({ audio: true, video: false });
    audioStatusEl.textContent = 'Tracking (system audio)';
  } catch (err) {
    try {
      captureStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStatusEl.textContent = 'Tracking (microphone)';
    } catch (e) {
      alert('Unable to access audio. Please allow access or use a browser supporting getDisplayMedia for system audio.');
      return;
    }
  }

  sourceNode = audioContext.createMediaStreamSource(captureStream);
  analyser = audioContext.createAnalyser();
  analyser.fftSize = 2048;
  sourceNode.connect(analyser);

  tracking = true;
  trackBtn.textContent = '⏺';
  trackBtn.style.background = 'linear-gradient(135deg,#ff4b9f,#ffb347)';
  audioStatusEl.textContent = 'Listening for music...';

  // start periodic analysis
  let centroidHistory = [];
  trackerInterval = setInterval(() => {
    const freqData = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(freqData);

    // compute RMS
    let sumSq = 0;
    for (let i = 0; i < freqData.length; i++) sumSq += freqData[i] * freqData[i];
    const rms = Math.sqrt(sumSq / freqData.length);

    // compute simple spectral centroid estimate (via FFT)
    const fft = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(fft);
    let weighted = 0, total = 0;
    for (let i = 0; i < fft.length; i++) { weighted += i * fft[i]; total += fft[i]; }
    const centroid = total ? (weighted / total) : 0;

    // store history
    centroidHistory.push(centroid);
    if (centroidHistory.length > 8) centroidHistory.shift();

    // compute centroid variance
    const mean = centroidHistory.reduce((a,b)=>a+b,0)/centroidHistory.length;
    let variance = centroidHistory.reduce((a,b)=>a+(b-mean)*(b-mean),0)/centroidHistory.length;

    // Heuristic: music tends to have sustained RMS and higher centroid variance than speech
    const isLoud = rms > 0.01; // small threshold — depends on source
    const isCentroidVarHigh = variance > 200; // heuristic threshold

    // Additional heuristics: presence of multiple frequency bins above threshold
    let strongBins = 0;
    for (let i=0;i<fft.length;i++){ if (fft[i] > 50) strongBins++; }
    const hasManyBins = strongBins > 6;

    if (isLoud && (isCentroidVarHigh || hasManyBins)) {
      // Detected probable music — trigger recognition once and pause for 4 seconds
      handleMusicDetected();
    }

  }, 800);
}

function stopAudioTracker() {
  tracking = false;
  trackBtn.textContent = '🎙️';
  trackBtn.style.background = '';
  ///audioStatusEl.textContent = 'Tracker off';
  if (trackerInterval) clearInterval(trackerInterval);
  if (sourceNode) {
    try { sourceNode.disconnect(); } catch(e){}
  }
  if (analyser) try { analyser.disconnect(); } catch(e){}
  if (captureStream) {
    // stop all tracks
    captureStream.getTracks().forEach(t => t.stop());
    captureStream = null;
  }
  if (audioContext) {
    try { audioContext.close(); } catch(e){}
    audioContext = null;
  }
}

/* Debounce detection to avoid repeated triggers */
let lastDetectedAt = 0;
async function handleMusicDetected() {
  const now = Date.now();
  if (now - lastDetectedAt < 6000) return; // 6 sec cooldown
  lastDetectedAt = now;

  // Visual feedback
  showToast('Music detected — attempting recognition…', 3500);
  audioStatusEl.textContent = 'Music detected';

  // Demo recognition: pick best match from currently shown playlist (random pick)
  const currentMood = document.querySelector('.mood-chip.active').getAttribute('data-mood');
  const pool = moodPlaylists[currentMood] || [];
  const candidate = pool[Math.floor(Math.random() * pool.length)];

  // Notify user (desktop notification if allowed)
  const notifText = candidate ? `${candidate.title} — ${candidate.artist}` : 'Unknown track (demo)';
  if (window.Notification && Notification.permission === 'granted') {
    try {
      new Notification('Song_Git — Detected music', { body: notifText });
    } catch (e) { /* ignore */ }
  }

  // Show UI hint in page and offer to add to recommendations
  showToast(`Detected: ${notifText}`, 4500);

  // Optionally, add to top of recommended list
  if (candidate) {
    // Prepend a temporary detected-card
    const detectedCard = document.createElement('article');
    detectedCard.className = 'song-card';
    detectedCard.innerHTML = `
      <div class="song-art"></div>
      <div class="song-info">
        <div class="song-title">Detected: ${candidate.title}</div>
        <div class="song-meta">
          <span>${candidate.artist}</span>
          <span class="song-pill">Detected</span>
        </div>
      </div>
      <div class="song-time-wrap">
        <div class="song-time">${candidate.length}</div>
        <button class="play-btn" type="button" onclick="onPlayClicked('${candidate.title}','${candidate.artist}')">▶</button>
      </div>
    `;
    songsListEl.prepend(detectedCard);
  }

  // Note: real song fingerprinting requires external API — this is a demo match only.
}

/* ---------- Minimal search (demo) ---------- */
function doSearch() {
  const q = document.getElementById('search-input').value.trim();
  if (!q) { alert('Enter a search query'); return; }
  alert('Search demo: "' + q + '". For live search integrate backend.');
}

/* expose for player modal buttons */
window.openPlayerModal = openPlayerModal;
window.closePlayerModal = closePlayerModal;
window.usePlayer = usePlayer;
window.playLocalFile = playLocalFile;

/* cleanup when leaving page */
window.addEventListener('beforeunload', () => {
  stopAudioTracker();
});
