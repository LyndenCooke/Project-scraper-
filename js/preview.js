/* ===================================================
   preview.js — Modal and preview logic
   Determines whether to show an iframe or summary card
   =================================================== */

const Preview = (() => {
  const overlay = document.getElementById('modal-overlay');
  const body = document.getElementById('modal-body');
  const closeBtn = document.getElementById('modal-close');

  /**
   * Domains that are known to block iframe embedding via X-Frame-Options
   * or Content-Security-Policy. We skip iframe attempts for these.
   */
  const BLOCKED_DOMAINS = [
    'github.com',
    'github.io',
    'npmjs.com',
    'pypi.org',
    'crates.io',
    'medium.com',
    'dev.to',
    'twitter.com',
    'x.com',
    'facebook.com',
    'youtube.com',
    'linkedin.com',
    'reddit.com',
    'stackoverflow.com',
    'discord.com',
    'discord.gg'
  ];

  /**
   * Language colours for the coloured dot in summary cards.
   */
  const LANGUAGE_COLOURS = {
    JavaScript: '#F1E05A',
    TypeScript: '#3178C6',
    Python: '#3572A5',
    Java: '#B07219',
    'C++': '#F34B7D',
    C: '#555555',
    'C#': '#178600',
    Go: '#00ADD8',
    Rust: '#DEA584',
    Ruby: '#701516',
    PHP: '#4F5D95',
    Swift: '#F05138',
    Kotlin: '#A97BFF',
    Dart: '#00B4AB',
    Scala: '#DC322F',
    Shell: '#89E051',
    HTML: '#E34C26',
    CSS: '#563D7C',
    Vue: '#41B883',
    Svelte: '#FF3E00',
    Lua: '#000080',
    R: '#198CE7',
    Julia: '#A270BA',
    Elixir: '#6E4A7E',
    Haskell: '#5E5086',
    Zig: '#EC915C',
    Nim: '#FFE953',
    Unknown: '#8B949E'
  };

  function getLanguageColour(language) {
    return LANGUAGE_COLOURS[language] || LANGUAGE_COLOURS['Unknown'];
  }

  /**
   * Check whether a given URL is likely embeddable in an iframe.
   */
  function isEmbeddable(url) {
    if (!url || typeof url !== 'string') return false;

    try {
      const parsed = new URL(url);
      const hostname = parsed.hostname.toLowerCase();
      return !BLOCKED_DOMAINS.some(domain =>
        hostname === domain || hostname.endsWith('.' + domain)
      );
    } catch {
      return false;
    }
  }

  /**
   * Open the modal with an iframe preview.
   */
  function showIframe(url) {
    body.innerHTML = `
      <div class="preview-iframe-container">
        <iframe
          src="${escapeAttr(url)}"
          title="Live preview"
          sandbox="allow-scripts allow-same-origin allow-popups"
          loading="lazy"
        ></iframe>
      </div>
    `;
    openModal();
  }

  /**
   * Open the modal with a summary card (no iframe).
   */
  function showSummary(repo) {
    const langColour = getLanguageColour(repo.language);

    body.innerHTML = `
      <div class="summary-card">
        <div>
          <h2 class="summary-title">${escapeHTML(repo.name)}</h2>
          <p class="summary-owner">by ${escapeHTML(repo.owner)}</p>
        </div>
        <p class="summary-description">${escapeHTML(repo.description)}</p>
        <div class="summary-stats">
          <div class="stat-badge">
            <span class="stat-value">${escapeHTML(repo.starsFormatted)}</span>
            <span class="stat-label">Stars</span>
          </div>
          <div class="stat-badge">
            <span class="stat-value">${escapeHTML(repo.forksFormatted)}</span>
            <span class="stat-label">Forks</span>
          </div>
          <div class="stat-badge">
            <span class="stat-value">
              <span class="meta-dot" style="background-color: ${langColour};"></span>
              ${escapeHTML(repo.language)}
            </span>
            <span class="stat-label">Language</span>
          </div>
        </div>
        <a class="summary-link" href="${escapeAttr(repo.url)}" target="_blank" rel="noopener noreferrer">
          View on GitHub
        </a>
      </div>
    `;
    openModal();
  }

  /**
   * Decide which preview to show and open it.
   */
  function open(repo) {
    if (repo.homepage && isEmbeddable(repo.homepage)) {
      showIframe(repo.homepage);
    } else {
      showSummary(repo);
    }
  }

  /**
   * Show the modal overlay.
   */
  function openModal() {
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  /**
   * Hide the modal overlay and clear its contents.
   */
  function close() {
    overlay.hidden = true;
    document.body.style.overflow = '';
    body.innerHTML = '';
  }

  /**
   * Escape HTML to prevent injection.
   */
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /**
   * Escape a value for use inside an HTML attribute.
   */
  function escapeAttr(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // --- Event listeners ---

  closeBtn.addEventListener('click', close);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) {
      close();
    }
  });

  return {
    open,
    close,
    getLanguageColour
  };
})();
