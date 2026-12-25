// Yönetici şifresi: panelden değiştirilirse tuzlanmış özeti KV'de ("yonetici") durur, yoksa ADMIN_PASSWORD geçerlidir.
// Şifre unutulursa Cloudflare'de ADMIN_PASSWORD değiştirilir: eski kayıt geçersiz sayılır ve yeni ADMIN_PASSWORD ile girilir.
const KEY = 'yonetici', ITER = 10000;
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const derive = async (pw, salt) => {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ITER }, k, 256));
};
export const same = (a, b) => {
  a = enc.encode(String(a || '')); b = enc.encode(String(b || ''));
  if (!a.length || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a[i] ^ b[i];
  return r === 0;
};
export async function checkPassword(pw, env) {
  if (typeof pw !== 'string' || !pw || pw.length > 200 || !env.ADMIN_PASSWORD) return false;
  const rec = env.MENU ? await env.MENU.get(KEY, 'json') : null;
  if (rec && rec.hash && rec.salt && same(await derive('env:' + env.ADMIN_PASSWORD, rec.salt), rec.env))
    return same(await derive('pw:' + pw, rec.salt), rec.hash);
  return same(pw, env.ADMIN_PASSWORD);
}
export async function setPassword(pw, env) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  await env.MENU.put(KEY, JSON.stringify({ salt, hash: await derive('pw:' + pw, salt), env: await derive('env:' + env.ADMIN_PASSWORD, salt) }));
}
// Başlıkta Türkçe karakter taşınamadığı için panel şifreyi "u:" + encodeURIComponent olarak gönderir.
export const bearer = req => {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!t.startsWith('u:')) return t;
  try { return decodeURIComponent(t.slice(2)) } catch (e) { return '' }
};
