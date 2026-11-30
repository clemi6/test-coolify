const elHostname = document.getElementById('val-hostname');
const elUptime = document.getElementById('val-uptime');
const elRuntime = document.getElementById('val-runtime');
const elPlatform = document.getElementById('val-platform');
const elEnvBanner = document.getElementById('env-banner');
const elStatusPill = document.getElementById('status-pill');
const elStatusText = document.getElementById('status-text');

let currentUptimeSeconds = null;

function formatUptime(totalSeconds) {
  if (typeof totalSeconds !== 'number' || Number.isNaN(totalSeconds)) {
    return '—';
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h ${minutes}m ${seconds}s`;
}

function setStatus(online) {
  if (online) {
    elStatusPill.classList.remove('is-error');
    elStatusText.textContent = 'EN LIGNE';
  } else {
    elStatusPill.classList.add('is-error');
    elStatusText.textContent = 'HORS LIGNE';
  }
}

function renderEnvBanner(coolify) {
  const protocolLabel = window.location.protocol === 'https:' ? 'HTTPS actif' : 'HTTP';
  if (coolify && (coolify.branch || coolify.commit || coolify.url)) {
    const parts = [
      `<span>Environnement : <strong>Coolify</strong></span>`,
      `<span>Protocole : <strong>${protocolLabel}</strong></span>`,
    ];
    if (coolify.branch) {
      parts.push(`<span>Branche : <strong>${coolify.branch}</strong></span>`);
    }
    if (coolify.commit) {
      parts.push(`<span>Commit : <strong>${coolify.commit}</strong></span>`);
    }
    elEnvBanner.innerHTML = parts.join('');
    return;
  }

  elEnvBanner.innerHTML = `<span>Environnement : <strong>Environnement local</strong></span><span>Protocole : <strong>${protocolLabel}</strong></span>`;
}

async function fetchStatus() {
  try {
    const response = await fetch('/api/status', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();

    elHostname.textContent = data.hostname || '—';
    currentUptimeSeconds = data.uptimeSeconds;
    elUptime.textContent = formatUptime(currentUptimeSeconds);
    elRuntime.textContent = data.nodeVersion || '—';
    elPlatform.textContent = data.platform || '—';

    renderEnvBanner(data.coolify);
    setStatus(true);
  } catch {
    setStatus(false);
  }
}

setInterval(() => {
  if (typeof currentUptimeSeconds === 'number') {
    currentUptimeSeconds += 1;
    elUptime.textContent = formatUptime(currentUptimeSeconds);
  }
}, 1000);

fetchStatus();
