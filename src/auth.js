const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const ITER = 100000; // maximum accepté par Cloudflare Workers

export const randomToken = (n = 32) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, "0")).join("");
export const sha = async s => b64(await crypto.subtle.digest("SHA-256", enc.encode(s)));

async function derive(password, salt, iterations){
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2", hash:"SHA-256", salt, iterations}, key, 256));
}
export async function hashPassword(password){
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `${ITER}$${b64(salt)}$${b64(await derive(password, salt, ITER))}`;
}
// stored vide : on calcule quand même, pour ne pas révéler si l'email existe.
export async function checkPassword(password, stored){
  const [it, salt, hash] = (stored || `${ITER}$${b64(new Uint8Array(16))}$${b64(new Uint8Array(32))}`).split("$");
  const a = await derive(password, unb64(salt), +it), b = unb64(hash);
  let diff = a.length ^ b.length;
  for(let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0 && !!stored;
}
// Limite par clé (IP, email...) sur une fenêtre glissante. Renvoie true si la limite est dépassée.
export async function tooMany(db, key, max, windowMs){
  const now = Date.now();
  const [, , r] = await db.batch([
    db.prepare("DELETE FROM hits WHERE at < ?").bind(now - 3600e3),
    db.prepare("INSERT INTO hits VALUES (?, ?)").bind(key, now),
    db.prepare("SELECT COUNT(*) n FROM hits WHERE key = ? AND at > ?").bind(key, now - windowMs)
  ]);
  return r.results[0].n > max;
}
