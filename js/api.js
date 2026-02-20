/* ===================================================
   api.js — GitHub REST API integration
   Fetches trending and most-starred repositories
   =================================================== */

const GitHubAPI = (() => {
  const BASE_URL = 'https://api.github.com';
  const PER_PAGE = 30;

  /**
   * Build a date string for "days ago" in YYYY-MM-DD format.
   */
  function daysAgo(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
  }

  /**
   * Format large numbers into a readable short form (e.g. 12400 -> "12.4k").
   */
  function formatCount(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'm';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    }
    return String(num);
  }

  /**
   * Perform a GitHub search query and return the parsed JSON.
   */
  async function searchRepos(query, sort, order) {
    const url = `${BASE_URL}/search/repositories?q=${encodeURIComponent(query)}&sort=${sort}&order=${order}&per_page=${PER_PAGE}`;
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('GitHub API rate limit reached. Please wait a moment and try again.');
      }
      throw new Error(`Failed to fetch data from GitHub (status ${response.status}).`);
    }

    return response.json();
  }

  /**
   * Fetch trending repositories — repos created in the last 7 days,
   * sorted by stars in descending order.
   */
  async function fetchTrending() {
    const since = daysAgo(7);
    const query = `created:>${since}`;
    const data = await searchRepos(query, 'stars', 'desc');
    return normaliseRepos(data.items || []);
  }

  /**
   * Fetch the most-starred repositories of all time.
   */
  async function fetchMostStarred() {
    const query = 'stars:>50000';
    const data = await searchRepos(query, 'stars', 'desc');
    return normaliseRepos(data.items || []);
  }

  /**
   * Normalise a list of repo objects into a simpler shape for the UI.
   */
  function normaliseRepos(items) {
    return items.map(repo => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      owner: repo.owner?.login || '',
      description: repo.description || 'No description provided.',
      stars: repo.stargazers_count,
      starsFormatted: formatCount(repo.stargazers_count),
      forks: repo.forks_count,
      forksFormatted: formatCount(repo.forks_count),
      language: repo.language || 'Unknown',
      url: repo.html_url,
      homepage: repo.homepage || '',
      topics: repo.topics || []
    }));
  }

  return {
    fetchTrending,
    fetchMostStarred,
    formatCount
  };
})();
