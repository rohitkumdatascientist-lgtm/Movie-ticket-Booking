window.CineWaveApi = (() => {
  const config = window.CineWaveConfig || {};

  async function request(path, params = {}) {
    if (!config.tmdbToken) throw new Error("TMDB is not configured");
    const url = new URL(`${config.tmdbBaseUrl}${path}`);
    Object.entries({ language: config.language || "en-US", ...params })
      .forEach(([key, value]) => url.searchParams.set(key, value));
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${config.tmdbToken}`,
        "Content-Type": "application/json"
      }
    });
    if (!response.ok) throw new Error(`TMDB request failed (${response.status})`);
    return response.json();
  }

  function localMovies() {
    return window.CineWaveStorage?.getMovies?.() || [];
  }

  return {
    search: async query => {
      try {
        return await request("/search/movie", { query });
      } catch {
        return { results: localMovies().filter(movie => movie.title.toLowerCase().includes(query.toLowerCase())) };
      }
    },
    popular: async () => {
      try {
        return await request("/movie/popular");
      } catch {
        return { results: localMovies() };
      }
    },
    details: async id => {
      try {
        return await request(`/movie/${encodeURIComponent(id)}`);
      } catch {
        return localMovies().find(movie => String(movie.id) === String(id)) || null;
      }
    },
    isConfigured: () => Boolean(config.tmdbToken)
  };
})();
