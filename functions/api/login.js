// Yönetici girişi: şifre ADMIN_PASSWORD ile eşleşirse 200 döner.
const same = (a, b) => {
  a = String(a || ''); b = String(b || '');
  if (!a || !b || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};

export async function onRequestPost({ request, env }) {
  const h = { 'content-type': 'application/json', 'cache-control': 'no-store' };
  if (!env.ADMIN_PASSWORD) return new Response('{"error":"ADMIN_PASSWORD ayarlanmamış"}', { status: 503, headers: h });
  let pw = '';
  try { pw = (await request.json()).password } catch (e) {}
  await new Promise(r => setTimeout(r, 400)); // tahmin denemelerini yavaşlat
  return same(pw, env.ADMIN_PASSWORD)
    ? new Response('{"ok":true}', { headers: h })
    : new Response('{"error":"şifre yanlış"}', { status: 401, headers: h });
}
