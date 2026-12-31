const { signedIn, handler } = require('../lib/auth');
const { redis } = require('../lib/store');

const HASH = 'bloom:items';
const ID = /^[\w.~:@+-]{1,150}$/;
const KINDS = ['task', 'client', 'note', 'goal', 'personal', 'setting', 'shift', 'week', 'report', 'habit', 'mood', 'vision'];

module.exports = handler(async (req, res) => {
  if (!signedIn(req)) return res.status(401).json({ error: 'Please sign in.' });

  if (req.method === 'GET') {
    const flat = (await redis('HGETALL', HASH)) || [];
    const items = [];
    for (let i = 1; i < flat.length; i += 2) items.push(JSON.parse(flat[i]));
    return res.status(200).json({ items });
  }
  if (req.method === 'PUT') {
    const item = (req.body || {}).item;
    if (!item || !ID.test(item.id) || !KINDS.includes(item.kind)) return res.status(400).json({ error: 'Invalid entry' });
    const text = JSON.stringify(item);
    if (text.length > 400000) return res.status(413).json({ error: 'Entry is too large' });
    await redis('HSET', HASH, item.id, text);
    return res.status(200).json({ ok: true });
  }
  if (req.method === 'DELETE') {
    const id = String(req.query.id || '');
    if (!ID.test(id)) return res.status(400).json({ error: 'Invalid id' });
    await redis('HDEL', HASH, id);
    return res.status(200).json({ ok: true });
  }
  res.status(405).json({ error: 'Method not allowed' });
});
