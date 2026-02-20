/* ===================================================
   app.js — Main application controller
   Handles tabs, rendering cards, and orchestrating
   data fetching with the API and Preview modules
   =================================================== */

const App = (() => {
  const cardGrid = document.getElementById('card-grid');
  const loading = document.getElementById('loading');
  const errorMessage = document.getElementById('error-message');
  const errorText = document.getElementById('error-text');
  const retryBtn = document.getElementById('retry-btn');
  const tabs = document.querySelectorAll('.tab');

  let activeTab = 'trending';
  const cache = {};

  /**
   * Show the loading spinner and hide other states.
   */
  function showLoading() {
    loading.hidden = false;
    errorMessage.hidden = true;
    cardGrid.innerHTML = '';
  }

  /**
   * Hide the loading spinner.
   */
  function hideLoading() {
    loading.hidden = true;
  }

  /**
   * Show an error message with optional custom text.
   */
  function showError(message) {
    hideLoading();
    errorText.textContent = message || 'Something went wrong whilst fetching data. Please try again.';
    errorMessage.hidden = false;
    cardGrid.innerHTML = '';
  }

  /**
   * Create the HTML for a single repo card.
   */
  function createCard(repo) {
    const langColour = Preview.getLanguageColour(repo.language);

    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-header">
        <div>
          <h2 class="card-name">${escapeHTML(repo.name)}</h2>
          <span class="card-owner">${escapeHTML(repo.owner)}</span>
        </div>
      </div>
      <p class="card-description">${escapeHTML(repo.description)}</p>
      <div class="card-meta">
        <span class="meta-item">
          <span class="star-icon">&#9733;</span>
          ${escapeHTML(repo.starsFormatted)}
        </span>
        <span class="meta-item">
          <span class="meta-dot" style="background-color: ${langColour};"></span>
          ${escapeHTML(repo.language)}
        </span>
      </div>
      <div class="card-actions">
        <button class="preview-btn" type="button">Preview</button>
      </div>
    `;

    const previewBtn = card.querySelector('.preview-btn');
    previewBtn.addEventListener('click', () => {
      Preview.open(repo);
    });

    return card;
  }

  /**
   * Render a list of repos into the card grid.
   */
  function renderCards(repos) {
    hideLoading();
    errorMessage.hidden = true;
    cardGrid.innerHTML = '';

    if (repos.length === 0) {
      cardGrid.innerHTML = '<p style="text-align:center;color:var(--text-secondary);grid-column:1/-1;padding:2rem;">No projects found.</p>';
      return;
    }

    const fragment = document.createDocumentFragment();
    repos.forEach(repo => {
      fragment.appendChild(createCard(repo));
    });
    cardGrid.appendChild(fragment);
  }

  /**
   * Fetch data for the given tab and render it.
   */
  async function loadTab(tab) {
    activeTab = tab;

    if (cache[tab]) {
      renderCards(cache[tab]);
      return;
    }

    showLoading();

    try {
      let repos;
      if (tab === 'trending') {
        repos = await GitHubAPI.fetchTrending();
      } else {
        repos = await GitHubAPI.fetchMostStarred();
      }
      cache[tab] = repos;
      renderCards(repos);
    } catch (err) {
      showError(err.message);
    }
  }

  /**
   * Set the active tab styling and trigger data loading.
   */
  function switchTab(tab) {
    tabs.forEach(t => {
      const isActive = t.dataset.tab === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', String(isActive));
    });
    loadTab(tab);
  }

  /**
   * Escape HTML to prevent injection.
   */
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // --- Event listeners ---

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      switchTab(tab.dataset.tab);
    });
  });

  retryBtn.addEventListener('click', () => {
    delete cache[activeTab];
    loadTab(activeTab);
  });

  // --- Initialise ---
  loadTab('trending');
})();
