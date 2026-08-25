const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { SUPPORTED_PLATFORMS } = require('./platforms');
const tmdb = require('./tmdb');
const demo = require('./demo-data');

const app = express();
const PORT = process.env.PORT || 4700;

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.static(path.join(__dirname, '..', 'public')));

const searchLimiter = rateLimit({
  windowMs: 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Demasiadas búsquedas. Espera un momento.' },
});

app.get('/api/platforms', (req, res) => {
  res.json({ platforms: SUPPORTED_PLATFORMS.map(p => ({ id: p.id, name: p.name })), demo: !tmdb.isConfigured() });
});

app.get('/api/search', searchLimiter, async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) return res.json({ results: [], demo: !tmdb.isConfigured() });

  try {
    if (tmdb.isConfigured()) {
      const results = await tmdb.tmdbSearch(q);
      return res.json({ results, demo: false });
    }
    const results = demo.searchDemo(q);
    return res.json({ results, demo: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'No se pudo completar la búsqueda.' });
  }
});

app.get('/api/availability/:id', searchLimiter, async (req, res) => {
  const { id } = req.params;
  try {
    if (tmdb.isConfigured()) {
      const data = await tmdb.tmdbAvailability(id);
      return res.json({ ...data, demo: false });
    }
    const data = demo.availabilityDemo(id);
    return res.json({ ...data, demo: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'No se pudo comprobar la disponibilidad.' });
  }
});

app.listen(PORT, () => console.log(`WhereToWatch corriendo en http://localhost:${PORT} (TMDB configurado: ${tmdb.isConfigured()})`));
