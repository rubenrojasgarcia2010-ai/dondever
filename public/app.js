const AFFILIATE_LINK = '#'; // TODO: sustituir por el enlace de afiliado real antes de lanzar tráfico

const input = document.getElementById('search-input');
const dropdown = document.getElementById('results-dropdown');
const statusArea = document.getElementById('status-area');
const demoBanner = document.getElementById('demo-banner');
const demoHint = document.getElementById('demo-hint');

let debounceTimer = null;
let activeIndex = -1;
let currentResults = [];
let requestSeq = 0;
let isDemoMode = false;

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function showDemoBanner(isDemo) {
  isDemoMode = isDemo;
  demoBanner.style.display = isDemo ? 'block' : 'none';
  demoHint.style.display = isDemo ? 'block' : 'none';
}

// ---------- Platforms ----------
async function loadPlatforms() {
  try {
    const res = await fetch('/api/platforms');
    const data = await res.json();
    document.getElementById('platform-row').innerHTML =
      data.platforms.map(p => `<span class="platform-chip">${escapeHtml(p.name)}</span>`).join('');
    showDemoBanner(data.demo);
  } catch (e) { /* si falla, la búsqueda sigue funcionando igual */ }
}

// ---------- Search ----------
input.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  const q = input.value.trim();
  activeIndex = -1;
  if (q.length < 2) { hideDropdown(); return; }
  debounceTimer = setTimeout(() => runSearch(q), 250);
});

input.addEventListener('keydown', (e) => {
  if (dropdown.style.display === 'none' || !currentResults.length) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(activeIndex + 1, currentResults.length - 1)); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(activeIndex - 1, 0)); }
  else if (e.key === 'Enter') { e.preventDefault(); selectResult(currentResults[activeIndex >= 0 ? activeIndex : 0]); }
  else if (e.key === 'Escape') { hideDropdown(); }
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-box')) hideDropdown();
});

function setActive(idx) {
  activeIndex = idx;
  [...dropdown.children].forEach((el, i) => el.classList.toggle('active', i === idx));
  const el = dropdown.children[idx];
  if (el) el.scrollIntoView({ block: 'nearest' });
}

async function runSearch(q) {
  const seq = ++requestSeq;
  try {
    const res = await fetch('/api/search?q=' + encodeURIComponent(q));
    const data = await res.json();
    if (seq !== requestSeq) return; // respuesta obsoleta, se ignora
    showDemoBanner(data.demo);
    currentResults = data.results || [];
    renderDropdown(currentResults);
  } catch (e) {
    if (seq !== requestSeq) return;
    currentResults = [];
    activeIndex = -1;
    dropdown.innerHTML = '<div class="no-results">Error al buscar. Inténtalo de nuevo.</div>';
    dropdown.style.display = 'block';
  }
}

function renderDropdown(results) {
  if (!results.length) {
    dropdown.innerHTML = isDemoMode
      ? '<div class="no-results">Sin resultados — en modo demo solo funciona buscando la palabra <strong>"ejemplo"</strong>.</div>'
      : '<div class="no-results">Sin resultados. Prueba con otro título.</div>';
    dropdown.style.display = 'block';
    return;
  }
  dropdown.innerHTML = results.map(r => `
    <div class="result-item" data-id="${escapeHtml(r.id)}">
      ${r.poster ? `<img class="poster" src="${escapeHtml(r.poster)}" alt="">` : `<div class="poster"></div>`}
      <div>
        <div class="title">${escapeHtml(r.title)}</div>
        <div class="year">${r.year ? escapeHtml(String(r.year)) : ''}</div>
      </div>
    </div>
  `).join('');
  dropdown.style.display = 'block';

  [...dropdown.children].forEach((el, i) => {
    el.onclick = () => selectResult(results[i]);
  });
}

function hideDropdown() {
  dropdown.style.display = 'none';
  dropdown.innerHTML = '';
}

// ---------- Selection + availability ----------
async function selectResult(item) {
  input.value = item.title;
  hideDropdown();
  statusArea.innerHTML = `<div class="loading"><span class="spinner"></span>Comprobando disponibilidad de "${escapeHtml(item.title)}"...</div>`;

  try {
    const res = await fetch('/api/availability/' + encodeURIComponent(item.id));
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al comprobar disponibilidad.');
    showDemoBanner(data.demo);
    renderStatus(item, data);
  } catch (e) {
    statusArea.innerHTML = `<div class="status-card"><div class="sub-msg">${escapeHtml(e.message)}</div></div>`;
  }
}

function renderStatus(item, data) {
  if (data.availableInSpain) {
    statusArea.innerHTML = `
      <div class="status-card available">
        <div class="selected-title">${escapeHtml(item.title)}</div>
        <div class="big-msg">✅ Ya está en tu catálogo</div>
        <div class="sub-msg">Disponible en España en ${escapeHtml(data.availableInSpain.platform)}. No necesitas cambiar de región.</div>
      </div>
    `;
    return;
  }

  if (!data.matches || !data.matches.length) {
    statusArea.innerHTML = `
      <div class="status-card">
        <div class="selected-title">${escapeHtml(item.title)}</div>
        <div class="big-msg">🤷 No la encontramos</div>
        <div class="sub-msg">No aparece en streaming por suscripción en ninguna de las plataformas o países que comprobamos ahora mismo.</div>
      </div>
    `;
    return;
  }

  statusArea.innerHTML = `
    <div class="status-card">
      <div class="selected-title">${escapeHtml(item.title)}</div>
      <div class="big-msg">🔒 No está en tu catálogo</div>
      <div class="sub-msg">Pero sí está disponible cambiando de región:</div>
      <div class="country-list">
        ${data.matches.map(m => `
          <div class="country-row">
            <div class="info">
              <span class="flag">${m.flag}</span>
              <div>
                <div class="name">${escapeHtml(m.name)}</div>
                <div class="platform">${escapeHtml(m.platform)}</div>
              </div>
            </div>
            <a class="switch-btn" href="${AFFILIATE_LINK}" target="_blank" rel="noopener" data-country="${escapeHtml(m.country)}">Cambiar a ${escapeHtml(m.name)}</a>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  statusArea.querySelectorAll('.switch-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (btn.getAttribute('href') === '#') {
        e.preventDefault();
        alert('Enlace de afiliado pendiente de configurar — sustituye AFFILIATE_LINK en app.js antes de lanzar tráfico.');
      }
    });
  });
}

loadPlatforms();
