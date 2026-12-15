// Hola Mundo PaaS - Vercel
// Ioshua Rosero (igabrielrm) - GPWP-139

const $ = (id) => document.getElementById(id);

function formatNumber(n) {
  return Number(n).toLocaleString('es-EC');
}

function setText(id, value) {
  const el = $(id);
  if (el) el.textContent = value;
}

// ---------- Ambiente ----------
async function detectEnvironment() {
  const hostname = window.location.hostname || 'local';
  setText('hostnameValue', hostname);
  setText('deployDatePill', '📅 ' + new Date().toLocaleDateString('es-EC', { year: 'numeric', month: 'long', day: 'numeric' }));
  setText('hostPill', '🌐 ' + hostname);

  let env = 'local';
  let source = 'Detección local (sin Vercel)';

  // 1) Intentar leer variable expuesta por /api/env (Vercel Serverless Function)
  try {
    const res = await fetch('/api/env', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const vercelEnv = (data.env || '').toLowerCase();
      if (vercelEnv === 'production') {
        env = 'production';
        source = 'Vercel env (VERCEL_ENV=production)';
      } else if (vercelEnv === 'preview') {
        env = 'preview';
        source = 'Vercel env (VERCEL_ENV=preview) - rama QA/Preview';
      } else if (vercelEnv === 'development') {
        env = 'development';
        source = 'Vercel env (VERCEL_ENV=development)';
      } else if (vercelEnv && vercelEnv !== 'local') {
        env = vercelEnv;
        source = 'Vercel env (VERCEL_ENV=' + vercelEnv + ')';
      }
    }
  } catch (_) {
    // Sin /api/env (ejecución local estática): usar heurística por hostname
  }

  // 2) Fallback por hostname / URL si no se detectó por API
  if (env === 'local') {
    const host = hostname.toLowerCase();
    const href = window.location.href.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host === '') {
      env = 'local';
      source = 'Hostname local (localhost)';
    } else if (host.includes('-git-qa') || host.includes('-qa-') || host.startsWith('qa.') || href.includes('env=qa')) {
      env = 'preview';
      source = 'Heurística por subdominio/URL (contiene qa/preview)';
    } else if (host.endsWith('.vercel.app')) {
      // Si es un vercel.app pero no tiene marca de qa, asumimos preview genérico o prod según contexto.
      // En proyectos reales el dominio de producción suele ser personalizado o el alias principal.
      env = 'production';
      source = 'Heurística por dominio vercel.app (asumido Production/alias)';
    } else {
      env = 'production';
      source = 'Heurística por dominio personalizado (asumido Production)';
    }
  }

  applyEnvironmentUI(env, source);
}

function applyEnvironmentUI(env, source) {
  const badge = $('envBadge');
  const dot = $('envDot');
  const name = $('envName');
  const desc = $('envDescription');
  const detail = $('envDetail');
  const sourceEl = $('envSource');

  dot.className = 'env-dot';

  let label = 'Local';
  let description = 'Ejecutando en entorno local.';
  let color = '#7c8cff';

  if (env === 'production') {
    label = 'PROD / Production';
    description = 'Ambiente de producción: versión estable para usuarios finales.';
    dot.classList.add('prod');
    color = '#00d4a6';
  } else if (env === 'preview') {
    label = 'QA / Preview';
    description = 'Ambiente de QA/Preview: pruebas antes de pasar a producción.';
    dot.classList.add('qa');
    color = '#ffb020';
  } else if (env === 'development') {
    label = 'Development';
    description = 'Ambiente de desarrollo (Vercel dev).';
    dot.classList.add('local');
    color = '#7c8cff';
  } else {
    label = env;
    dot.classList.add('local');
  }

  name.textContent = label;
  desc.textContent = description;
  detail.textContent = label;
  sourceEl.textContent = source;
  badge.style.borderColor = color + '55';
  badge.style.background = color + '14';
}

// ---------- Calculadora ----------
const LIMITS = {
  hobby: { transferGB: 100, invocations: 1000000, cpuHours: 4, name: 'Vercel Hobby', price: 0 },
  pro: { transferGB: 1000, invocations: 5000000, cpuHours: 100, name: 'Vercel Pro', basePrice: 20 }
};

function estimateEbCost(visits, transferGB, execHours) {
  // Estimación educativa simplificada:
  // - Base mínima (single t3.micro + storage + IP) ~ $12/mes
  // - Si hay más carga, se aproxima a más instancias/transferencia/LB
  let monthly = 12;
  if (visits > 80000 || execHours > 20 || transferGB > 100) monthly = 29; // agrega ALB/mas carga
  if (visits > 250000 || execHours > 60 || transferGB > 250) monthly = 65; // escala
  return monthly;
}

function updateCalculator() {
  const visits = parseInt($('visits').value, 10);
  const transfer = parseInt($('transfer').value, 10);
  const execHours = parseInt($('execHours').value, 10);

  setText('visitsOut', formatNumber(visits));
  setText('transferOut', transfer + ' GB');
  setText('execHoursOut', execHours + ' h');

  // Aproximación: 1 visita ~ 1 invocación dinámica (simplificación para la demo)
  const invocations = visits;
  const transferRatio = transfer / LIMITS.hobby.transferGB;
  const invRatio = invocations / LIMITS.hobby.invocations;
  const cpuRatio = execHours / LIMITS.hobby.cpuHours;
  const hobbyUsage = Math.max(transferRatio, invRatio, cpuRatio);
  const hobbyPct = Math.min(hobbyUsage * 100, 100);

  const hobbyBox = $('hobbyBox');
  const hobbyVerdict = $('hobbyVerdict');
  const hobbyMeter = $('hobbyMeter');
  const hobbyMeterText = $('hobbyMeterText');
  hobbyMeter.style.width = hobbyPct + '%';
  hobbyMeterText.textContent = `Uso estimado: ${Math.round(hobbyUsage * 100)}% del límite Hobby (peor métrica)`;

  hobbyBox.classList.remove('ok', 'warn', 'bad');
  if (hobbyUsage <= 1) {
    hobbyBox.classList.add('ok');
    hobbyVerdict.textContent = '✅ Entra en Hobby (gratis) para este escenario estimado.';
  } else {
    hobbyBox.classList.add('bad');
    const reasons = [];
    if (transferRatio > 1) reasons.push('transferencia');
    if (invRatio > 1) reasons.push('invocaciones');
    if (cpuRatio > 1) reasons.push('CPU/ejecución');
    hobbyVerdict.textContent = '⚠️ Supera Hobby por: ' + reasons.join(', ') + '. Conviene evaluar Pro.';
  }

  // Pro
  const proTransferRatio = transfer / LIMITS.pro.transferGB;
  const proInvRatio = invocations / LIMITS.pro.invocations;
  const proCpuRatio = execHours / LIMITS.pro.cpuHours;
  const proUsage = Math.max(proTransferRatio, proInvRatio, proCpuRatio);
  const proPct = Math.min(proUsage * 100, 100);
  const proBox = $('proBox');
  const proVerdict = $('proVerdict');
  const proMeter = $('proMeter');
  const proMeterText = $('proMeterText');
  proMeter.style.width = proPct + '%';
  proMeterText.textContent = `Consumo estimado frente a referencia Pro: ${Math.round(proUsage * 100)}%`;
  proBox.classList.remove('ok', 'warn', 'bad');

  // Estimación simple de sobreuso (educativa)
  let proExtra = 0;
  if (invocations > LIMITS.hobby.invocations) proExtra += ((invocations - LIMITS.hobby.invocations) / 1000000) * 0.6;
  if (execHours > LIMITS.hobby.cpuHours) proExtra += (execHours - LIMITS.hobby.cpuHours) * 0.128;
  const proTotal = 20 + proExtra;
  setText('proPrice', '$' + (proExtra > 0 ? proTotal.toFixed(2) : '20'));

  if (hobbyUsage <= 1) {
    proBox.classList.add('warn');
    proVerdict.textContent = 'ℹ️ Pro no es necesario para este consumo, pero agrega funciones de equipo/comercio.';
  } else if (proUsage <= 1) {
    proBox.classList.add('ok');
    proVerdict.textContent = '✅ Pro cubre este escenario. Base $20/mes + posible sobreuso según uso real.';
  } else {
    proBox.classList.add('warn');
    proVerdict.textContent = '⚠️ Escenario alto: Pro puede requerir sobreuso. Revisar plan/Enterprise.';
  }

  // EB
  const ebMonthly = estimateEbCost(visits, transfer, execHours);
  setText('ebPrice', '~$' + ebMonthly);
  const ebBox = $('ebBox');
  const ebVerdict = $('ebVerdict');
  const ebMeter = $('ebMeter');
  const ebMeterText = $('ebMeterText');
  const ebPct = Math.min((ebMonthly / 100) * 100, 100);
  ebMeter.style.width = ebPct + '%';
  ebMeterText.textContent = 'Estimación base por recursos AWS (no incluye RDS/tráfico alto)';
  ebBox.classList.remove('ok', 'warn', 'bad');
  if (ebMonthly <= 12) {
    ebBox.classList.add('ok');
    ebVerdict.textContent = '✅ Bajo para demo (single instance). Pagas EC2/EBS/IP; EB no cobra fee.';
  } else if (ebMonthly <= 29) {
    ebBox.classList.add('warn');
    ebVerdict.textContent = '⚠️ Costo moderado: típico con ALB o más capacidad. Bueno si ya operas en AWS.';
  } else {
    ebBox.classList.add('bad');
    ebVerdict.textContent = '⚠️ Sube por escalado/infra. Conviene si necesitas control AWS (VPC, IAM, EC2).';
  }
}

// ---------- Checklist ----------
const STORAGE_KEY = 'paas-vercel-checklist-v1';

function loadChecklist() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
  catch { return {}; }
}

function saveChecklist(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const note = $('saveNote');
  note.textContent = 'Guardado ✓';
  setTimeout(() => { note.textContent = 'Se guarda en este navegador'; }, 1200);
}

function updateProgress() {
  const checks = Array.from(document.querySelectorAll('#checklist input[type="checkbox"]'));
  const done = checks.filter(c => c.checked).length;
  const total = checks.length;
  setText('progressChip', done + '/' + total);
  $('progressFill').style.width = (total ? (done / total) * 100 : 0) + '%';
}

function initChecklist() {
  const state = loadChecklist();
  const checks = Array.from(document.querySelectorAll('#checklist input[type="checkbox"]'));
  checks.forEach((cb) => {
    const key = cb.dataset.key;
    cb.checked = !!state[key];
    cb.addEventListener('change', () => {
      state[key] = cb.checked;
      saveChecklist(state);
      updateProgress();
    });
  });
  $('resetChecklist').addEventListener('click', () => {
    checks.forEach(cb => { cb.checked = false; state[cb.dataset.key] = false; });
    saveChecklist(state);
    updateProgress();
  });
  updateProgress();
}

// ---------- Init ----------
function init() {
  setText('year', new Date().getFullYear());
  detectEnvironment();
  ['visits', 'transfer', 'execHours'].forEach(id => $(id).addEventListener('input', updateCalculator));
  updateCalculator();
  initChecklist();
}

document.addEventListener('DOMContentLoaded', init);
