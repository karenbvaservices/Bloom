const { signedIn, handler } = require('../lib/auth');
const zoho = require('../lib/zoho');

module.exports = handler(async (req, res) => {
  if (!signedIn(req)) return res.status(401).json({ error: 'Please sign in.' });
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!zoho.configured()) return res.status(200).json({ configured: false });
  const what = req.query.what;
  if (what !== 'tasks' && what !== 'mail') return res.status(400).json({ error: 'Unknown request' });
  res.status(200).json({ configured: true, ...(await zoho[what]()) });
});
