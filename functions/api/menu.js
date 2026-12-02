// Menü verisi: herkes okur, sadece yönetici (ADMIN_PASSWORD) yazar.
const json = (d, s = 200) => new Response(typeof d === 'string' ? d : JSON.stringify(d), {
  status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const same = (a, b) => {
  a = String(a || ''); b = String(b || '');
  if (!a || !b || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};
const isAdmin = (req, env) => same((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), env.ADMIN_PASSWORD);

export async function onRequestGet({ env }) {
  if (!env.MENU) return json({ error: 'MENU KV bağlı değil' }, 503);
  const v = await env.MENU.get('menu');
  return v ? json(v) : json({ error: 'henüz menü kaydedilmedi' }, 404);
}

export async function onRequestPut({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'ADMIN_PASSWORD ayarlanmamış' }, 503);
  if (!isAdmin(request, env)) return json({ error: 'yetkisiz' }, 401);
  if (!env.MENU) return json({ error: 'MENU KV bağlı değil' }, 503);
  const body = await request.text();
  if (body.length > 20 * 1024 * 1024) return json({ error: 'veri çok büyük, fotoğrafları azaltın' }, 413);
  let d; try { d = JSON.parse(body) } catch (e) { return json({ error: 'geçersiz veri' }, 400) }
  if (!d || !Array.isArray(d.items)) return json({ error: 'geçersiz menü' }, 400);
  const prev = await env.MENU.get('menu');
  if (prev) await env.MENU.put('menu-yedek', prev);
  await env.MENU.put('menu', body);
  return json({ ok: true });
}
