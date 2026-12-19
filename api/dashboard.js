// /api/dashboard : the client sign-in at /dashboard (omis-sites docs/HANDOFF-dashboard-for-BDO.md,
// "Sign-in only, for BDO clients"). Clients sign in with a 6-digit code sent to the email on
// their customer record, then see their sites with "Change my website" and "Manage my plan".
// No passwords, no newsletter.
//   GET                                   -> { signedIn: false } or { signedIn, email, admin, sites }
//   POST { action: "code", email }        -> always { sent: true }; emails a code only to a client
//   POST { action: "verify", email, code} -> sets the sign-in cookie, returns what GET returns
//   POST { action: "signout" }            -> clears the cookie
// Safety (same rules as the ChurchNow dashboard):
//   - codes are stored hashed in the events table, work 10 minutes, 5 wrong tries;
//   - at most 5 codes an hour per email, 60 seconds apart;
//   - a stranger's email gets the same answer and no email;
//   - cookie = email + expiry + HMAC, HttpOnly, Secure, SameSite=Lax, 30 days, path /api/dashboard;
//   - admins are SITES_OWNER_EMAIL plus DASH_ADMINS (comma list), both Vercel settings, never in the repo;
//   - on preview deployments only admins can sign in.
import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { rest, reply, handle, sendEmail, updatesLeft, UPDATES_PER_MONTH, siteUrl } from './_lib/services.js';
import { manageUrl } from './_lib/leave.js';

const CODE_MINUTES = 10;
const CODES_PER_HOUR = 5;
const CODE_GAP_SECONDS = 60;
const MAX_TRIES = 5;
const SESSION_DAYS = 30;
const COOKIE = 'bdo_dash';
const COOKIE_PATH = '/api/dashboard';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const norm = (e) => String(e ?? '').trim().toLowerCase();

/** The signing key: DASH_SECRET if set, else one derived from the server's database key. */
function secret() {
  if (process.env.DASH_SECRET) return process.env.DASH_SECRET;
  const base = process.env.SITES_SUPABASE_SERVICE_ROLE_KEY;
  if (!base) throw new Error('Missing server setting DASH_SECRET');
  return createHmac('sha256', base).update('bdo-dashboard-v1').digest('hex');
}
const sign = (text) => createHmac('sha256', secret()).update(text).digest('base64url');
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const codeHash = (email, code) => createHash('sha256').update(`${secret()}|${email}|${code}`).digest('hex');

function admins() {
  return [process.env.SITES_OWNER_EMAIL, ...(process.env.DASH_ADMINS ?? '').split(',')].map(norm).filter(Boolean);
}
const isAdmin = (email) => admins().includes(email);
const isPreview = () => process.env.VERCEL_ENV === 'preview';

// ---- sign-in cookie ----
function readSession(req) {
  const raw = (req.headers.cookie ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return null;
  const [body, mac] = raw.split('.');
  if (!body || !same(mac, sign(body))) return null;
  const [email, exp] = Buffer.from(body, 'base64url').toString().split('|');
  if (!email || !(Number(exp) > Date.now())) return null;
  return email;
}
function setSession(res, email) {
  const exp = Date.now() + SESSION_DAYS * 86400 * 1000;
  const body = Buffer.from(`${email}|${exp}`).toString('base64url');
  res.setHeader('Set-Cookie', `${COOKIE}=${body}.${sign(body)}; Path=${COOKIE_PATH}; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`);
}
const clearSession = (res) => res.setHeader('Set-Cookie', `${COOKIE}=; Path=${COOKIE_PATH}; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);

// ---- who has which sites ----
const FIELDS = 'id,business,email,status,live_url,preview_url,intake_token,created_at';

/** Customer records for this email. ilike finds them case-insensitively; the exact check stops "_" or "%" matching other emails. */
async function leadsFor(email) {
  const rows = await (await rest(`/rest/v1/leads?email=ilike.${encodeURIComponent(email)}&status=neq.new&select=${FIELDS}&order=created_at.asc`)).json();
  return rows.filter((r) => norm(r.email) === email);
}
async function allLeads() {
  return (await rest(`/rest/v1/leads?status=neq.new&select=${FIELDS}&order=created_at.desc&limit=200`)).json();
}

/** May this email sign in? Admins always; on previews only admins; otherwise anyone with a customer record. */
async function allowed(email) {
  if (isAdmin(email)) return true;
  if (isPreview()) return false;
  return (await leadsFor(email)).length > 0;
}

const STATUS_WORDS = {
  intake_sent: 'Waiting for your details',
  intake_done: 'Building your preview',
  building: 'Building your preview',
  review: 'Building your preview',
  preview: 'Preview ready',
  changes_requested: 'Updating your preview',
  approved: 'Going live',
  live: 'Live',
  held: 'On hold',
  failed: 'Being looked at by our team',
};

async function view(email) {
  const admin = isAdmin(email);
  const rows = admin ? await allLeads() : await leadsFor(email);
  const sites = await Promise.all(rows.map(async (l) => {
    const live = l.status === 'live' && Boolean(l.live_url);
    return {
      business: l.business,
      status: STATUS_WORDS[l.status] ?? l.status,
      live,
      siteUrl: l.live_url || null,
      previewUrl: live ? null : l.preview_url || null,
      changeUrl: `/site/intake/${l.intake_token}`,
      manageUrl: live ? manageUrl(l).replace(siteUrl(), '') : null,
      updatesLeft: live && !admin ? await updatesLeft(l) : undefined,
      ...(admin ? { email: l.email } : {}),
    };
  }));
  return { ok: true, signedIn: true, email, admin, updatesPerMonth: UPDATES_PER_MONTH, sites };
}

// ---- codes (events with no lead; detail holds the email) ----
async function codeEvents(kind, email, sinceIso) {
  return (await rest(`/rest/v1/events?lead_id=is.null&kind=eq.${kind}&detail->>email=eq.${encodeURIComponent(email)}&at=gte.${encodeURIComponent(sinceIso)}&order=at.desc&select=at,detail`)).json();
}
const addEvent = (kind, detail) => rest('/rest/v1/events', { method: 'POST', body: JSON.stringify({ lead_id: null, kind, detail }) });

async function sendCode(res, email) {
  const sent = { ok: true, sent: true };
  if (!EMAIL.test(email)) return reply(res, 400, { ok: false, error: 'Enter the email address we have for you.' });
  const recent = await codeEvents('dash_code', email, new Date(Date.now() - 3600 * 1000).toISOString());
  if (recent.length >= CODES_PER_HOUR) return reply(res, 429, { ok: false, error: 'Too many codes asked for. Please try again in an hour.' });
  if (recent[0] && Date.now() - Date.parse(recent[0].at) < CODE_GAP_SECONDS * 1000) {
    return reply(res, 429, { ok: false, error: 'A code is on its way. Please wait a minute before asking for another.' });
  }
  // The same answer whether or not the email is a client's, so the page cannot be used to look people up.
  if (!(await allowed(email))) {
    await addEvent('dash_code', { email, none: true });
    return reply(res, 200, sent);
  }
  const value = String(randomInt(0, 1000000)).padStart(6, '0');
  await addEvent('dash_code', { email, hash: codeHash(email, value), exp: Date.now() + CODE_MINUTES * 60 * 1000 });
  await sendEmail({
    to: email,
    subject: 'Your sign-in code for BDO Analytics Solutions',
    paragraphs: [
      `Your code is ${value}. It works for ${CODE_MINUTES} minutes.`,
      'Type it on the sign-in page to see your website and ask for changes.',
      'Did not ask for this? You can ignore this email; nobody can sign in without the code.',
    ],
  });
  return reply(res, 200, sent);
}

async function verify(res, email, code) {
  const wrong = { ok: false, error: 'That code does not match. Check the latest email, or ask for a new code.' };
  const last = (await codeEvents('dash_code', email, new Date(Date.now() - CODE_MINUTES * 60 * 1000).toISOString()))[0];
  if (!last?.detail?.hash || !(Date.now() <= last.detail.exp)) {
    return reply(res, 400, { ok: false, error: 'That code has expired. Ask for a new one.' });
  }
  // Each code signs in once: after a sign-in, the same code is treated as expired.
  if ((await codeEvents('dash_signin', email, last.at)).length) {
    return reply(res, 400, { ok: false, error: 'That code has already been used. Ask for a new one.' });
  }
  const fails = await codeEvents('dash_code_fail', email, last.at);
  if (fails.length >= MAX_TRIES) return reply(res, 429, { ok: false, error: 'Too many tries. Ask for a new code.' });
  if (!same(codeHash(email, String(code ?? '').replace(/\D/g, '')), last.detail.hash)) {
    await addEvent('dash_code_fail', { email });
    return reply(res, 400, wrong);
  }
  if (!(await allowed(email))) return reply(res, 400, wrong);
  await addEvent('dash_signin', { email });
  setSession(res, email);
  return reply(res, 200, await view(email));
}

export default async function handler(req, res) {
  // On previews only, show the owner the real reason for a failure (setting names and database
  // messages, never keys); the live site keeps the plain "something went wrong" message.
  if (isPreview()) {
    try {
      return await route(req, res);
    } catch (err) {
      console.error(err);
      const why = String(err?.message ?? err).replace(/(sk|rk|re|eyJ)[A-Za-z0-9_.-]{8,}/g, '[hidden]').slice(0, 240);
      return reply(res, 500, { ok: false, error: `Preview problem: ${why}` });
    }
  }
  await handle(res, () => route(req, res));
}

async function route(req, res) {
  {
    if (req.method === 'GET') {
      const email = readSession(req);
      if (!email || !(await allowed(email))) return reply(res, 200, { ok: true, signedIn: false });
      return reply(res, 200, await view(email));
    }
    if (req.method !== 'POST') return reply(res, 405, { ok: false, error: 'Not allowed.' });
    const { action, email, code } = req.body ?? {};
    if (action === 'signout') {
      clearSession(res);
      return reply(res, 200, { ok: true, signedIn: false });
    }
    if (action === 'code') return sendCode(res, norm(email));
    if (action === 'verify') return verify(res, norm(email), code);
    return reply(res, 400, { ok: false, error: 'Not allowed.' });
  }
}
