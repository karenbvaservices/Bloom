# Bloom — Karen's Work Planner

Private night-shift work planner. Plain HTML, CSS and JavaScript with Vercel functions. No build step, no npm packages.

![Design reference](design/reference.png)

## Deploy (GitHub → Vercel)

1. **GitHub:** create a new **private** repository (for example `bloom-planner`). Unzip this package and upload everything inside the folder, keeping `api/`, `lib/` and `public/` as folders.
2. **Vercel:** Add New → Project → import that repository. Framework preset: **Other**. Leave the build command empty. Deploy.
3. **Database:** in the project, open Storage (or the Marketplace), add **Upstash Redis** and connect it to this project. It adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you. Give Bloom its own database, not one another app uses.
4. **Settings → Environment Variables**, add:

   | Name | Value |
   |---|---|
   | `BLOOM_PASSWORD` | Your sign-in password, 10+ characters |
   | `SESSION_SECRET` | 32+ random characters (a password generator works) |

5. **Redeploy** so the variables take effect. Open the site and sign in.
6. Optional domain: Settings → Domains (for example `bloom.yourdomain.com`).

Never put the password or secret in GitHub.

## First check after deploying

- [ ] Wrong password is refused; the right one signs in
- [ ] Add, edit, complete and reschedule a task, then reload
- [ ] The same task appears on your iPhone
- [ ] Set your real shift hours in Settings (21:00–06:00 is a placeholder)
- [ ] Sign out works

iPhone: open the site in Safari → Share → Add to Home Screen.

## Connect Zoho (read-only)

Use a **new code with only these read scopes**. Do not reuse keys made for other SBD scripts, which can change things.

1. Open api-console.zoho.com signed in as yourself → Self Client (create it if needed) → copy the Client ID and Secret.
2. Generate Code, 10 minutes, with scope:
   `ZohoMail.tasks.READ,ZohoMail.messages.READ,ZohoMail.accounts.READ,ZohoMail.folders.READ`
3. On your computer run `python3 scripts/zoho_token.py` and paste the three values.
4. In Vercel add `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, `ZOHO_REFRESH_TOKEN`, then redeploy.
5. Optional: `ZOHO_IMPORTANT_FROM` = sender addresses or domains, comma separated. `ZOHO_DC` if your Zoho is not on .com (`eu`, `in`, `com.au`, `jp`).

**What syncs**

- Your personal and assigned-to-you open ToDos, with due date, priority and subtasks. Checked when you open Bloom, about every 5 minutes while it is open, and on **Sync now**.
- One way. Ticking a task in Bloom does not complete it in Zoho. A Zoho change overwrites that field in Bloom; other edits stay.
- A ToDo deleted in Zoho stays in Bloom until you archive it.
- Important mail = inbox emails flagged Important or Follow-up, plus listed senders (checked in the latest 200). Mail is not saved unless you tap **Make task**, which saves the subject and sender.

## Moving entries from the Claude version

There: Settings → Export backup. Here: Settings → Import backup.

## Updating

Upload the changed files to the same repository; Vercel redeploys by itself. Entries stay in the database.

## Files

| Path | What it holds |
|---|---|
| `public/views.js` | Screens |
| `public/app.js` | Buttons, forms, task logic |
| `public/core.js` | Dates, night-shift rules, saving |
| `public/style.css` | Colours and layout |
| `public/img/` | Artwork cut from your reference image |
| `api/` | Sign in, sign out, data, Zoho |
| `public/zoho.js`, `lib/zoho.js` | Zoho sync |
| `scripts/zoho_token.py` | One-time Zoho token helper |
| `lib/` | Session and database helpers |
| `design/reference.png` | Your reference image (not published on the site) |

## Design

Blush and warm ivory background, burgundy text (`#5d0f2b`, buttons `#7c1f3c`), sage and lavender accents, rounded cards, serif headings (Source Serif 4), botanical details. Phone layout: "My day", date strip, mood, today's habits, bottom bar with a round add button.

Differences from the reference: navigation also holds the work pages; the Money page is not included; numbers and streaks come only from what you enter.

## Limits

- One user, one password. Team names do not give anyone access.
- After 10 wrong passwords from one address, sign-in pauses for 15 minutes.
- Reminders appear only while the app is open. No email or push.
- Zoho is the only integration (read-only). Cin7, warehouse portals and Google Sheets are pasted links.
- A copy of your entries is cached in the browser for offline use and cleared when you sign out. Sign out on shared computers.
- Export a backup regularly.
