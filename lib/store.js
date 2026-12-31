// Upstash Redis over its REST API (no npm packages needed). All entries live in one hash.
const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  if (!url() || !token()) throw Object.assign(new Error('Database is not connected. Add Upstash Redis in Vercel.'), { setup: true });
  const r = await fetch(url(), {
    method: 'POST',
    headers: { authorization: 'Bearer ' + token(), 'content-type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error('Database error');
  return j.result;
}
module.exports = { redis };
