import { checkPassword, bearer } from '../_lib/auth.js';
// Menü verisi: herkes okur, sadece yönetici yazar.
const json = (d, s = 200) => new Response(typeof d === 'string' ? d : JSON.stringify(d), {
  status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestGet({ env }) {
  if (!env.MENU) return json({ error: 'MENU KV bağlı değil' }, 503);
  const v = await env.MENU.get('menu');
  return v ? json(v) : json({ error: 'henüz menü kaydedilmedi' }, 404);
}

export async function onRequestPut({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'ADMIN_PASSWORD ayarlanmamış' }, 503);
  if (!await checkPassword(bearer(request), env)) return json({ error: 'yetkisiz' }, 401);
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
