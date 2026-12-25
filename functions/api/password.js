// Yönetici şifresini değiştirir: mevcut şifre doğru olmalı.
import { checkPassword, setPassword } from '../_lib/auth.js';
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'ADMIN_PASSWORD ayarlanmamış' }, 503);
  if (!env.MENU) return json({ error: 'MENU KV bağlı değil' }, 503);
  let b = {}; try { b = (await request.json()) || {} } catch (e) {}
  await new Promise(r => setTimeout(r, 400));
  if (!await checkPassword(b.current, env)) return json({ error: 'Mevcut şifre yanlış.' }, 401);
  if (typeof b.next !== 'string' || b.next.trim() !== b.next || b.next.length < 8 || b.next.length > 100)
    return json({ error: 'Yeni şifre en az 8 karakter olmalı, başında ve sonunda boşluk olmamalı.' }, 400);
  if (b.next === b.current) return json({ error: 'Yeni şifre eskisiyle aynı olamaz.' }, 400);
  await setPassword(b.next, env);
  return json({ ok: true });
}
