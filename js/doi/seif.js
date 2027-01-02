/* Secțiunea privată. Fișierul data/acces.json e criptat (AES-256-GCM, cheie PBKDF2-SHA256). Fără cod nu conține nimic citibil. */
const d = x => Uint8Array.from(atob(x), c => c.charCodeAt(0)), CH = 'aventura-doi-cod';
export const curat = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const codSalvat = () => { try { return localStorage.getItem(CH); } catch { return null; } };
export const uita = () => { try { localStorage.removeItem(CH); } catch {} };
export async function deschide(cod, tine) {
  const F = await fetch('data/acces.json').then(r => { if (!r.ok) throw Error('retea'); return r.json(); }), e = new TextEncoder();
  const b = await crypto.subtle.importKey('raw', e.encode(curat(cod)), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: d(F.s), iterations: F.n }, b, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const o = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d(F.i) }, k, d(F.d))));
  if (tine) try { localStorage.setItem(CH, curat(cod)); } catch {}
  return o;
}
