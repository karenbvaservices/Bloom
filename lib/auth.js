// Single-user password sign-in with a signed, HttpOnly session cookie.
const crypto = require('crypto');
const DAYS = 30;

function config() {
  const { BLOOM_PASSWORD: pw, SESSION_SECRET: secret } = process.env;
  if (!pw || pw.length < 10) throw Object.assign(new Error('Set BLOOM_PASSWORD (10+ characters) in Vercel.'), { setup: true });
  if (!secret || secret.length < 32) throw Object.assign(new Error('Set SESSION_SECRET (32+ random characters) in Vercel.'), { setup: true });
  return { pw, secret };
}
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));
// the password is part of the signature, so changing it signs every device out
const sign = exp => { const { pw, secret } = config(); return crypto.createHmac('sha256', secret).update(exp + '.' + pw).digest('hex'); };

const cookie = (value, maxAge) => `bloom=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
const newCookie = () => { const exp = Date.now() + DAYS * 864e5; return cookie(exp + '.' + sign(exp), DAYS * 86400); };
function signedIn(req) {
  config();
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)bloom=(\d+)\.([a-f0-9]{64})/);
  return !!m && Number(m[1]) > Date.now() && same(m[2], sign(m[1]));
}
// shared wrapper: no caching, require our header (blocks cross-site form posts), readable errors
const handler = fn => async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  try {
    if (req.headers['x-bloom'] !== '1') return res.status(403).json({ error: 'Forbidden' });
    await fn(req, res);
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.setup ? e.message : 'Server error' });
  }
};
module.exports = { config, same, newCookie, cookie, signedIn, handler };
