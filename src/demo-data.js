// Datos de EJEMPLO — solo se usan si no hay TMDB_API_KEY configurada.
// Se marcan explícitamente como demo:true para que la interfaz avise que no son datos reales verificados.

const DEMO_TITLES = [
  { id: 'demo-1', title: '(Ejemplo) Película de acción X', year: 2022, poster: null },
  { id: 'demo-2', title: '(Ejemplo) Comedia romántica Y', year: 2021, poster: null },
  { id: 'demo-3', title: '(Ejemplo) Documental Z', year: 2023, poster: null },
];

const DEMO_AVAILABILITY = {
  'demo-1': {
    availableInSpain: null,
    matches: [
      { country: 'US', name: 'Estados Unidos', flag: '🇺🇸', platform: 'Max' },
      { country: 'PT', name: 'Portugal', flag: '🇵🇹', platform: 'Netflix' },
    ],
  },
  'demo-2': {
    availableInSpain: { platform: 'Netflix' },
    matches: [],
  },
  'demo-3': {
    availableInSpain: null,
    matches: [
      { country: 'GB', name: 'Reino Unido', flag: '🇬🇧', platform: 'Prime Video' },
    ],
  },
};

function searchDemo(query) {
  const q = query.toLowerCase();
  return DEMO_TITLES.filter(t => t.title.toLowerCase().includes(q));
}

function availabilityDemo(id) {
  return DEMO_AVAILABILITY[id] || { availableInSpain: null, matches: [] };
}

module.exports = { DEMO_TITLES, searchDemo, availabilityDemo };
