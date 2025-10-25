// script.js
// 🚀 Vanilla JS para Gamer Dashboard con consumo de API

// DOM refs
const userNameEl = document.getElementById('userName');
const gamesGrid = document.querySelector('.games-grid');
const clockEl = document.querySelector('.clock');
const searchInput = document.querySelector('.search input');

// ==================== MODAL AGREGAR NUEVO JUEGO ====================

// Referencias
const panelAddBtn = document.querySelector('.panel-header .add-btn');

let modal, modalForm, closeBtn, inputTitulo, inputGenero, inputPlataforma, inputAnio;

function createAddGameModal() {
  modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <button class="close">&times;</button>
      <h3>Agregar Nuevo Juego</h3>
      <form id="addGameForm">
        <label>Título</label>
        <input type="text" id="inputTitulo" required>
        <label>Género</label>
        <input type="text" id="inputGenero" required>
        <label>Plataforma</label>
        <input type="text" id="inputPlataforma" required>
        <label>Año</label>
        <input type="number" id="inputAnio" required min="1950" max="2050">
        <div class="form-actions">
          <button type="submit" class="save-btn">Guardar</button>
          <button type="button" class="ghost" id="cancelAdd">Cancelar</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  modalForm = document.getElementById('addGameForm');
  closeBtn = modal.querySelector('.close');
  inputTitulo = document.getElementById('inputTitulo');
  inputGenero = document.getElementById('inputGenero');
  inputPlataforma = document.getElementById('inputPlataforma');
  inputAnio = document.getElementById('inputAnio');

  closeBtn.addEventListener('click', () => modal.style.display = 'none');
  document.getElementById('cancelAdd').addEventListener('click', () => modal.style.display = 'none');

  modalForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const newGame = {
      titulo: inputTitulo.value.trim(),
      genero: inputGenero.value.trim(),
      plataforma: inputPlataforma.value.trim(),
      anio: Number(inputAnio.value)
    };

    try {
      const res = await fetch('http://localhost:5000/api/videojuegos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGame)
      });

      if (!res.ok) throw new Error('Error al guardar el juego');
      const savedGame = await res.json();

      // agregar al array local y renderizar
      games.unshift({
        id: savedGame.id,
        title: savedGame.titulo,
        desc: `${savedGame.genero} | ${savedGame.plataforma} | ${savedGame.anio}`,
        hours: 0,
        category: savedGame.genero,
        img: `src/assets/game.png`
      });

      renderGames(searchInput.value);
      modal.style.display = 'none';
      modalForm.reset();
    } catch (err) {
      console.error(err);
      alert('No se pudo guardar el juego');
    }
  });
}

// Abrir modal al hacer clic en +
if (panelAddBtn) {
  panelAddBtn.addEventListener('click', () => {
    if (!modal) createAddGameModal();
    modal.style.display = 'flex';
    inputTitulo.focus();
  });
}


// Variables
let games = [];
let sortAsc = false;

// ==================== Helpers ====================
function escapeHtml(text = '') {
  return text.replace(/[&<>"'`=\/]/g, function (s) { 
    return ({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;',
      '`':'&#96;',
      '=':'&#61;',
      '/':'&#47;'
    })[s];
  });
}

function updateClock() {
  if (!clockEl) return;
  const d = new Date();
  clockEl.textContent = d.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
}

// ==================== API Calls ====================
async function fetchUserName() {
  try {
    const res = await fetch('http://localhost:5000/api/CastroTrujillo');
    const data = await res.json();
    if (userNameEl) userNameEl.textContent = data.nombreCompleto;
  } catch (err) {
    console.error('Error fetching username:', err);
  }
}

async function fetchGames() {
  try {
    const res = await fetch('http://localhost:5000/api/videojuegos');
    const data = await res.json();
    games = data.map(g => ({
      id: g.id,
      title: g.titulo,
      desc: `${g.genero} | ${g.plataforma} | ${g.anio}`,
      hours: 0,
      category: g.genero,
      img: `src/assets/game.png`
    }));
    renderGames();
  } catch (err) {
    console.error('Error fetching games:', err);
  }
}

// ==================== Render Functions ====================
function renderGames(filter = '') {
  if (!gamesGrid) return;

  gamesGrid.innerHTML = '';

  const filtered = games
    .filter(g => (g.title + g.desc + g.category).toLowerCase().includes(filter.toLowerCase()))
    .sort((a,b) => sortAsc ? a.title.localeCompare(b.title) : 0 );

  filtered.forEach(g => {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.innerHTML = `
      <div class="thumb"><img src="${g.img}" alt="${escapeHtml(g.title)}"></div>
      <div class="g-info">
        <h4>${escapeHtml(g.title)}</h4>
        <p>${escapeHtml(g.desc)}</p>
      </div>
      <div class="g-meta">
        <div class="hours">${g.hours}h</div>
        <small>${g.category}</small>
      </div>
    `;
    gamesGrid.appendChild(card);
  });
}

// ==================== Events ====================
document.addEventListener('DOMContentLoaded', () => {
  // Clock
  updateClock();
  setInterval(updateClock, 1000);

  // Buscar juegos
  if (searchInput) {
    searchInput.addEventListener('input', () => renderGames(searchInput.value));
  }

  // Sort toggle
  const sortBtn = document.createElement('button');
  sortBtn.textContent = 'Sort ⬇';
  sortBtn.style.marginLeft = '10px';
  if (searchInput && searchInput.parentElement) searchInput.parentElement.appendChild(sortBtn);

  sortBtn.addEventListener('click', () => {
    sortAsc = !sortAsc;
    sortBtn.textContent = sortAsc ? 'Sort ⬆' : 'Sort ⬇';
    renderGames(searchInput.value);
  });

  // Inicializar
  fetchUserName();
  fetchGames();
});
