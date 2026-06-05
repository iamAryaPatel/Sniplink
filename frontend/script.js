// ═══════════════════════════════════════════════════════════════════════════
// SNIPLINK — Frontend Logic
// ═══════════════════════════════════════════════════════════════════════════

const form = document.getElementById('shorten-form');
const urlInput = document.getElementById('url-input');
const shortenBtn = document.getElementById('shorten-btn');
const errorEl = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const resultEl = document.getElementById('result-section');
const shortUrlLink = document.getElementById('short-url-link');
const copyBtn = document.getElementById('copy-btn');
const originalUrlEl = document.getElementById('original-url');
const downloadHint = document.getElementById('download-hint');

const API = window.location.origin;
let currentMode = 'short'; // 'short' or 'extreme'

// ─── Reveal Animations (Apple-style staggered entrance) ─────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const reveals = document.querySelectorAll('.reveal');
  reveals.forEach(el => {
    const delay = parseInt(el.dataset.delay || 0) * 100;
    setTimeout(() => el.classList.add('visible'), 200 + delay);
  });

  // Initialize floating particles
  initParticles();

  // Initialize mode toggle
  initModeToggle();
});

// ─── Floating Particles ─────────────────────────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Create particles
  const count = Math.min(60, Math.floor(w * h / 20000));
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.5 + 0.3,
      dx: (Math.random() - 0.5) * 0.3,
      dy: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.4 + 0.1,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 180, 41, ${p.opacity})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ─── URL Validation ─────────────────────────────────────────────────────────
function isValidUrl(str) {
  try {
    const url = new URL(str);
    return ['http:', 'https:'].includes(url.protocol);
  } catch { return false; }
}

// ─── Error Handling ─────────────────────────────────────────────────────────
function showError(msg) {
  errorText.textContent = msg;
  errorEl.classList.add('visible');
  // Re-trigger animation
  errorEl.style.animation = 'none';
  errorEl.offsetHeight;
  errorEl.style.animation = '';
}

function hideError() {
  errorEl.classList.remove('visible');
}

// ─── Result Display ─────────────────────────────────────────────────────────
function showResult(shortUrl, originalUrl, stats) {
  shortUrlLink.href = shortUrl;
  shortUrlLink.textContent = shortUrl;
  originalUrlEl.textContent = originalUrl;
  resultEl.classList.add('visible');
  // Re-trigger animation
  resultEl.style.animation = 'none';
  resultEl.offsetHeight;
  resultEl.style.animation = '';
  resetCopyBtn();

  // Animate stats
  if (stats) animateStats(stats);
}

// ─── Animated Stats ─────────────────────────────────────────────────────────
function animateStats({ charsSaved, percentShorter, responseMs }) {
  const statSaved = document.getElementById('stat-saved');
  const statPercent = document.getElementById('stat-percent');
  const statTime = document.getElementById('stat-time');
  const barSaved = document.getElementById('stat-bar-saved');
  const barPercent = document.getElementById('stat-bar-percent');
  const barTime = document.getElementById('stat-bar-time');

  // Count-up animation
  animateCount(statSaved, 0, charsSaved, 800, v => v.toString());
  animateCount(statPercent, 0, percentShorter, 800, v => v + '%');
  animateCount(statTime, 0, responseMs, 600, v => v + 'ms');

  // Animate progress bars after a short delay
  setTimeout(() => {
    barSaved.style.width = Math.min(charsSaved / 2, 100) + '%';
    barPercent.style.width = percentShorter + '%';
    barTime.style.width = Math.min(100 - (responseMs / 5), 100) + '%'; // faster = more fill
  }, 100);
}

function animateCount(el, from, to, duration, formatter) {
  const start = performance.now();
  const diff = to - from;
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(from + diff * eased);
    el.textContent = formatter(current);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function hideResult() {
  resultEl.classList.remove('visible');
  downloadHint.classList.remove('visible');
}

// ─── Mode Toggle ────────────────────────────────────────────────────────────
function initModeToggle() {
  const segmented = document.getElementById('mode-segmented');
  const btns = segmented.querySelectorAll('.seg-btn');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;

      if (currentMode === 'extreme') {
        segmented.classList.add('extreme');
      } else {
        segmented.classList.remove('extreme');
      }
    });
  });
}

// ─── URL Type Detection ─────────────────────────────────────────────────────
const FILE_EXTS = ['.exe','.msi','.dmg','.pkg','.deb','.rpm','.apk','.aab','.zip','.tar','.gz','.rar','.7z','.iso'];

function detectUrlType(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    const path = u.pathname.toLowerCase();

    // YouTube detection
    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId = '';
      if (host.includes('youtu.be')) {
        videoId = u.pathname.slice(1);
      } else {
        videoId = u.searchParams.get('v') || '';
      }
      return { type: 'youtube', videoId, label: 'YouTube Video', desc: 'YouTube blocks direct downloads from this app' };
    }

    // File/application download detection
    for (const ext of FILE_EXTS) {
      if (path.endsWith(ext)) {
        const filename = path.split('/').pop();
        return { type: 'file', label: 'Downloadable File', desc: filename, directUrl: url };
      }
    }

    return null;
  } catch { return null; }
}

function showDownloadHint(originalUrl) {
  const detection = detectUrlType(originalUrl);
  if (!detection) { downloadHint.classList.remove('visible'); return; }

  const iconEl = document.getElementById('download-hint-icon');
  const typeEl = document.getElementById('download-hint-type');
  const descEl = document.getElementById('download-hint-desc');
  const linkEl = document.getElementById('download-hint-link');

  typeEl.textContent = detection.label;
  descEl.textContent = detection.desc;

  // Reset classes
  iconEl.className = 'download-hint-icon';
  linkEl.className = 'download-btn';

  linkEl.removeAttribute('aria-disabled');
  linkEl.removeAttribute('tabindex');

  if (detection.type === 'youtube') {
    iconEl.classList.add('yt');
    iconEl.innerHTML = '▶';
    linkEl.classList.add('yt-btn', 'disabled');
    linkEl.href = '#';
    linkEl.setAttribute('aria-disabled', 'true');
    linkEl.setAttribute('tabindex', '-1');
    linkEl.querySelector('span').textContent = 'Blocked';
  } else {
    const downloadUrl = `${API}/api/download?type=${detection.type}&url=${encodeURIComponent(originalUrl)}`;
    linkEl.href = downloadUrl;
    iconEl.classList.add('file');
    iconEl.innerHTML = '📦';
    linkEl.querySelector('span').textContent = 'Download';
  }

  downloadHint.classList.add('visible');
}

// ─── Copy to Clipboard ──────────────────────────────────────────────────────
function resetCopyBtn() {
  copyBtn.classList.remove('copied');
  copyBtn.querySelector('span').textContent = 'Copy';
}

copyBtn.addEventListener('click', async () => {
  const url = shortUrlLink.textContent;
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  copyBtn.classList.add('copied');
  copyBtn.querySelector('span').textContent = 'Copied!';
  setTimeout(resetCopyBtn, 2200);
});

// ─── Form Submission ────────────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError();
  hideResult();

  const url = urlInput.value.trim();

  if (!url) { showError('Please enter a URL.'); urlInput.focus(); return; }
  if (!isValidUrl(url)) {
    showError('Invalid URL — must start with http:// or https://');
    urlInput.focus(); return;
  }

  // Loading state
  shortenBtn.disabled = true;
  shortenBtn.classList.add('loading');

  try {
    const t0 = performance.now();
    const res = await fetch(`${API}/api/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, mode: currentMode }),
    });
    const data = await res.json();
    const responseMs = Math.round(performance.now() - t0);

    if (!res.ok) {
      showError(data.error || 'Something went wrong.');
      return;
    }

    // Calculate stats
    const charsSaved = Math.max(0, url.length - data.shortUrl.length);
    const percentShorter = Math.round((charsSaved / url.length) * 100);

    showResult(data.shortUrl, data.originalUrl, {
      charsSaved,
      percentShorter,
      responseMs,
    });
    showDownloadHint(data.originalUrl);
    urlInput.value = '';
  } catch {
    showError('Cannot reach server. Check your connection.');
  } finally {
    shortenBtn.disabled = false;
    shortenBtn.classList.remove('loading');
  }
});

// Clear error on typing
urlInput.addEventListener('input', () => {
  if (errorEl.classList.contains('visible')) hideError();
});
