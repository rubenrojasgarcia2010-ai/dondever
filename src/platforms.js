// Plataformas soportadas — el matching usa el nombre exacto que devuelve TMDB en watch/providers.
const SUPPORTED_PLATFORMS = [
  { id: 'netflix', name: 'Netflix', tmdbName: 'Netflix' },
  { id: 'disney', name: 'Disney+', tmdbName: 'Disney Plus' },
  { id: 'max', name: 'Max', tmdbName: 'Max' },
  { id: 'prime', name: 'Prime Video', tmdbName: 'Amazon Prime Video' },
  { id: 'movistar', name: 'Movistar Plus+', tmdbName: 'Movistar Plus+' },
  { id: 'appletv', name: 'Apple TV+', tmdbName: 'Apple TV Plus' },
  { id: 'skyshowtime', name: 'SkyShowtime', tmdbName: 'SkyShowtime' },
];

// Países candidatos a comprobar cuando el título no está disponible en España.
// (código TMDB/ISO-3166, nombre visible, bandera)
const CANDIDATE_COUNTRIES = [
  { code: 'US', name: 'Estados Unidos', flag: '🇺🇸' },
  { code: 'GB', name: 'Reino Unido', flag: '🇬🇧' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹' },
  { code: 'MX', name: 'México', flag: '🇲🇽' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'DE', name: 'Alemania', flag: '🇩🇪' },
  { code: 'FR', name: 'Francia', flag: '🇫🇷' },
  { code: 'IT', name: 'Italia', flag: '🇮🇹' },
  { code: 'BR', name: 'Brasil', flag: '🇧🇷' },
  { code: 'CA', name: 'Canadá', flag: '🇨🇦' },
  { code: 'NL', name: 'Países Bajos', flag: '🇳🇱' },
  { code: 'JP', name: 'Japón', flag: '🇯🇵' },
];

module.exports = { SUPPORTED_PLATFORMS, CANDIDATE_COUNTRIES };
