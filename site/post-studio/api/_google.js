// Google service-account sign-in (the "books robot"), shared by the growth engine. Same method as api/books.js, any scope.
import crypto from 'node:crypto';
const CACHE = {};
export async function googleToken(scope){
  if (CACHE[scope] && CACHE[scope].exp > Date.now() + 60000) return CACHE[scope].token;
  // Analytics may use its own robot (GA_SERVICE_ACCOUNT, made in a project the owner controls); everything else uses the books robot.
  const raw = (scope === GA_SCOPE && process.env.GA_SERVICE_ACCOUNT) || process.env.GOOGLE_SERVICE_ACCOUNT; if (!raw) throw new Error('GOOGLE_SERVICE_ACCOUNT is not set in Vercel');
  let sa; try { sa = JSON.parse(raw); } catch {
    const pick = k => { const m = raw.match(new RegExp('"' + k + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"')); return m ? JSON.parse('"' + m[1] + '"') : ''; };
    sa = {client_email: pick('client_email'), private_key: pick('private_key'), token_uri: pick('token_uri')}; }
  const now = Math.floor(Date.now() / 1000), uri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const body = b64({alg: 'RS256', typ: 'JWT'}) + '.' + b64({iss: sa.client_email, scope, aud: uri, iat: now, exp: now + 3600});
  const sig = crypto.createSign('RSA-SHA256').update(body).sign(sa.private_key).toString('base64url');
  const r = await fetch(uri, {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: body + '.' + sig})});
  const j = await r.json(); if (!j.access_token) throw new Error('Google sign-in failed: ' + (j.error_description || j.error || r.status));
  CACHE[scope] = {token: j.access_token, exp: Date.now() + 3500e3}; return j.access_token;
}
export const GA_SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';
// GA4 property ids saved in Vercel: GA4_PROPERTY_IDS="270016693,343165608,500591632"
export const gaIds = () => String(process.env.GA4_PROPERTY_IDS || process.env.GA4_PROPERTY_ID || '').split(/[\s,]+/).filter(x => /^\d+$/.test(x));
