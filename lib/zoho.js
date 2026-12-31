// Read-only Zoho Mail + ToDo access. Only GET requests are ever sent to Zoho's APIs.
const { redis } = require('./store');

const dc = () => (/^(com|eu|in|com\.au|jp)$/.test(process.env.ZOHO_DC || '') ? process.env.ZOHO_DC : 'com');
const configured = () => !!(process.env.ZOHO_CLIENT_ID && process.env.ZOHO_CLIENT_SECRET && process.env.ZOHO_REFRESH_TOKEN);
const fail = message => Object.assign(new Error(message), { setup: true });

async function accessToken() {
  const cached = await redis('GET', 'bloom:zoho:token');
  if (cached) return cached;
  const r = await fetch(`https://accounts.zoho.${dc()}/oauth/v2/token`, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'refresh_token', client_id: process.env.ZOHO_CLIENT_ID, client_secret: process.env.ZOHO_CLIENT_SECRET, refresh_token: process.env.ZOHO_REFRESH_TOKEN }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw fail('Zoho refused the sign-in keys. Check the ZOHO_ variables in Vercel.');
  await redis('SET', 'bloom:zoho:token', j.access_token, 'EX', 3000);
  return j.access_token;
}

// long IDs lose precision as JavaScript numbers, so quote them before parsing
const parse = text => JSON.parse(text.replace(/("(?:id|messageId|accountId|folderId|namespaceId|zuid)"\s*:\s*)(\d{15,})/g, '$1"$2"'));

async function get(path) {
  const r = await fetch(`https://mail.zoho.${dc()}${path}`, { headers: { authorization: 'Zoho-oauthtoken ' + (await accessToken()), accept: 'application/json' } });
  const text = await r.text();
  if (r.status === 401) await redis('DEL', 'bloom:zoho:token');
  if (!r.ok) throw fail(`Zoho returned ${r.status}. ${r.status === 401 || r.status === 403 ? 'Check the scopes on your refresh token.' : 'Try again later.'}`);
  return parse(text);
}

const isoDue = s => { const m = String(s || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
const isDone = s => String(s || '').toLowerCase().replace(/\s/g, '') === 'completed';
const PRIORITY = { high: 'High', medium: 'Normal', normal: 'Normal', low: 'Low' };

async function pages(url, first) {
  const out = [];
  for (let page = 0; page < 4; page++) {
    const batch = (await get(url(first + page * 499))).data?.tasks || [];
    out.push(...batch);
    if (batch.length < 499) break;
  }
  return out;
}

async function tasks() {
  const personal = await pages(from => `/api/tasks/me?limit=499&from=${from}`, 0);
  const assigned = await pages(from => `/api/tasks/?view=assignedtome&action=view&limit=499&from=${from}`, 1);
  const mine = new Set(personal.map(t => String(t.id)));
  const byId = new Map([...assigned, ...personal].map(t => [String(t.id), t]));
  const out = [];
  let lookups = 0, partial = false;
  for (const [id, t] of byId) {
    const item = { id, title: String(t.title || '(untitled)').slice(0, 300), due: isoDue(t.dueDate), priority: PRIORITY[String(t.priority || '').toLowerCase()] || 'Normal', done: isDone(t.status), notes: String(t.description || '').replace(/<[^>]*>/g, ' ').trim().slice(0, 3000) };
    if (!item.done && Number(t.numberOfSubtasks) > 0) {
      const base = mine.has(id) ? `/api/tasks/me/${id}` : t.namespaceId ? `/api/tasks/groups/${t.namespaceId}/${id}` : '';
      if (base && lookups++ < 25) {
        try { item.subs = ((await get(base + '/subtasks')).data?.tasks || []).map(s => ({ t: String(s.title || '').slice(0, 300), d: isDone(s.status) })); }
        catch (e) { partial = true; }
      } else partial = true;
    }
    out.push(item);
  }
  return { tasks: out, partial };
}

// "important" = flagged Important or Follow-up in the inbox, or from a sender you list
async function mail() {
  const account = (await get('/api/accounts')).data?.[0];
  if (!account) throw fail('No Zoho mail account found.');
  const base = `/api/accounts/${account.accountId}`;
  const inbox = ((await get(base + '/folders')).data || []).find(f => String(f.folderName).toLowerCase() === 'inbox');
  if (!inbox) throw fail('Inbox not found.');
  const list = async q => (await get(`${base}/messages/view?folderId=${inbox.folderId}&${q}`)).data || [];
  const senders = String(process.env.ZOHO_IMPORTANT_FROM || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const found = new Map();
  const add = (m, why) => found.set(String(m.messageId), { id: String(m.messageId), subject: String(m.subject || '(no subject)').slice(0, 300), from: String(m.fromAddress || m.sender || ''), received: Number(m.receivedTime) || 0, summary: String(m.summary || '').slice(0, 200), why });
  if (senders.length) for (const m of await list('limit=200')) if (senders.some(s => String(m.fromAddress || '').toLowerCase().includes(s))) add(m, 'Priority sender');
  for (const m of await list('limit=50&flagid=3')) add(m, 'Follow-up');
  for (const m of await list('limit=50&flagid=2')) add(m, 'Important');
  return { mail: [...found.values()].sort((a, b) => b.received - a.received).slice(0, 40) };
}

module.exports = { configured, tasks, mail };
