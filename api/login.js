const { config, same, newCookie, handler } = require('../lib/auth');
const { redis } = require('../lib/store');

module.exports = handler(async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { pw } = config();
  const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0].trim();
  const key = 'bloom:fail:' + ip;
  // 10 wrong passwords per 15 minutes per address
  if (Number(await redis('GET', key)) >= 10) return res.status(429).json({ error: 'Too many tries. Wait 15 minutes.' });
  if (!same((req.body || {}).password || '', pw)) {
    if ((await redis('INCR', key)) === 1) await redis('EXPIRE', key, 900);
    return res.status(401).json({ error: 'Wrong password.' });
  }
  await redis('DEL', key);
  res.setHeader('set-cookie', newCookie());
  res.status(200).json({ ok: true });
});
