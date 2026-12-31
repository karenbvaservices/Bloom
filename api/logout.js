const { cookie, handler } = require('../lib/auth');

module.exports = handler(async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  res.setHeader('set-cookie', cookie('', 0));
  res.status(200).json({ ok: true });
});
