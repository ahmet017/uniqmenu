// Yönetici girişi: şifre doğruysa 200 döner.
import { checkPassword } from '../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  const h = { 'content-type': 'application/json', 'cache-control': 'no-store' };
  if (!env.ADMIN_PASSWORD) return new Response('{"error":"ADMIN_PASSWORD ayarlanmamış"}', { status: 503, headers: h });
  let pw = '';
  try { pw = (await request.json()).password } catch (e) {}
  await new Promise(r => setTimeout(r, 400)); // tahmin denemelerini yavaşlat
  return await checkPassword(pw, env)
    ? new Response('{"ok":true}', { headers: h })
    : new Response('{"error":"şifre yanlış"}', { status: 401, headers: h });
}
