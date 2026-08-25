const { SUPPORTED_PLATFORMS, CANDIDATE_COUNTRIES } = require('./platforms');

const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w200';

function apiKey() {
  return process.env.TMDB_API_KEY || null;
}

async function tmdbSearch(query) {
  const key = apiKey();
  if (!key) throw new Error('TMDB_NOT_CONFIGURED');

  const url = `${TMDB_BASE}/search/movie?api_key=${key}&language=es-ES&query=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB search falló: ${res.status}`);
  const data = await res.json();

  return (data.results || []).slice(0, 8).map(m => ({
    id: String(m.id),
    title: m.title,
    year: m.release_date ? m.release_date.slice(0, 4) : null,
    poster: m.poster_path ? IMG_BASE + m.poster_path : null,
  }));
}

async function tmdbAvailability(movieId) {
  const key = apiKey();
  if (!key) throw new Error('TMDB_NOT_CONFIGURED');

  const url = `${TMDB_BASE}/movie/${encodeURIComponent(movieId)}/watch/providers?api_key=${key}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB providers falló: ${res.status}`);
  const data = await res.json();
  const results = data.results || {};

  const matchPlatform = (countryData) => {
    if (!countryData || !Array.isArray(countryData.flatrate)) return null;
    for (const p of countryData.flatrate) {
      const match = SUPPORTED_PLATFORMS.find(sp => sp.tmdbName === p.provider_name);
      if (match) return match.name;
    }
    return null;
  };

  const esPlatform = matchPlatform(results.ES);
  const matches = [];
  if (!esPlatform) {
    for (const country of CANDIDATE_COUNTRIES) {
      const platform = matchPlatform(results[country.code]);
      if (platform) matches.push({ country: country.code, name: country.name, flag: country.flag, platform });
    }
  }

  return {
    availableInSpain: esPlatform ? { platform: esPlatform } : null,
    matches,
  };
}

module.exports = { tmdbSearch, tmdbAvailability, isConfigured: () => !!apiKey() };
