const elHostname = document.getElementById('val-hostname');
const elUptime = document.getElementById('val-uptime');
const elRuntime = document.getElementById('val-runtime');
const elPlatform = document.getElementById('val-platform');
const elVisits = document.getElementById('val-visits');
const elEnvBanner = document.getElementById('env-banner');
const elLatency = document.getElementById('latency-badge');
const elConsole = document.getElementById('console-output');
const elStatusPill = document.getElementById('status-pill');
const elStatusText = document.getElementById('status-text');
const btnPing = document.getElementById('btn-ping');
const btnHealth = document.getElementById('btn-health');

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
  const start = performance.now();
  try {
    const response = await fetch('/api/status', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const elapsedMs = Math.round(performance.now() - start);

    elHostname.textContent = data.hostname || '—';
    currentUptimeSeconds = data.uptimeSeconds;
    elUptime.textContent = formatUptime(currentUptimeSeconds);
    elRuntime.textContent = data.nodeVersion || '—';
    elPlatform.textContent = data.platform || '—';
    elVisits.textContent = String(data.visits ?? '—');

    renderEnvBanner(data.coolify);
    setStatus(true);
    elLatency.textContent = `Latence : ${elapsedMs} ms`;
    elConsole.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    setStatus(false);
    elLatency.textContent = '';
    elConsole.textContent = `Erreur /api/status : ${err.message}`;
  }
}

async function checkHealth() {
  const start = performance.now();
  try {
    const response = await fetch('/health', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const elapsedMs = Math.round(performance.now() - start);

    setStatus(data.status === 'ok');
    elLatency.textContent = `Healthcheck : ${elapsedMs} ms`;
    elConsole.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    setStatus(false);
    elLatency.textContent = '';
    elConsole.textContent = `Erreur /health : ${err.message}`;
  }
}

setInterval(() => {
  if (typeof currentUptimeSeconds === 'number') {
    currentUptimeSeconds += 1;
    elUptime.textContent = formatUptime(currentUptimeSeconds);
  }
}, 1000);

btnPing.addEventListener('click', fetchStatus);
btnHealth.addEventListener('click', checkHealth);

fetchStatus();
