// Runs the API on this computer. On Vercel, api/index.js serves the same app.
const app = require('./app');
const { setup } = require('./setup');

const PORT = process.env.PORT || process.env.BACKEND_PORT || 3002;

setup()
  .then(() => app.listen(PORT, () => console.log(`🧪 CHEMOLYMP.UZ API → http://localhost:${PORT}`)))
  .catch((err) => { console.error('❌ Could not start:', err.message); process.exit(1); });
