// Tests de bout en bout, sur la base locale. Lancer d'abord "npm run dev", puis "npm test".
import test from "node:test";
import assert from "node:assert/strict";
import {readdirSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
const URL_ = process.env.BASE || "http://127.0.0.1:8787";
if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(URL_)) throw new Error("Ces tests créent des commandes : base locale uniquement.");
const run = Date.now().toString(36);

function client(){
  const jar = new Map();
  const go = async (path, body, headers = {}) => {
    const r = await fetch(URL_ + path, {method:body ? "POST" : "GET", redirect:"manual", headers:{origin:URL_, cookie:[...jar].map(([k, v]) => `${k}=${v}`).join("; "), ...headers}, body:body && !(body instanceof FormData) ? new URLSearchParams(body) : body});
    for(const c of r.headers.getSetCookie()){ const [, k, v] = /^([^=]+)=([^;]*)/.exec(c); if(v && !/max-age=0/i.test(c)) jar.set(k, v); else jar.delete(k); }
    return {status:r.status, to:r.headers.get("location"), text:await r.text(), headers:r.headers};
  };
  return {go, jar};
}
const idOf = async (c, slug) => /name="id" value="(\d+)"/.exec((await c.go(`/produit/${slug}`)).text)[1];
const tokenOf = t => /name="token" value="([0-9a-f]{48})"/.exec(t)[1];
const buyer = {name:"Client Test", phone:"77 000 00 00", address:"Rue de test, Dakar", zone:"dakar"};
const dir = ".wrangler/state/v3/d1/miniflare-D1DatabaseObject/";
const db = new DatabaseSync(dir + readdirSync(dir).find(f => f.endsWith(".sqlite") && f !== "metadata.sqlite"), {timeout:3000});
const sql = q => db.prepare(q).all().map(r => ({...r}));

test("les pages publiques répondent", async () => {
  const c = client();
  for(const p of ["/", "/boutique", "/boutique?cat=table", "/produit/vase-ocre", "/panier", "/suivi", "/livraison", "/confidentialite", "/credits", "/connexion", "/inscription", "/img/vase-ocre.jpg", "/style.css"]) assert.equal((await c.go(p)).status, 200, p);
  assert.equal((await c.go("/produit/inconnu")).status, 404);
  assert.equal((await c.go("/boutique?cat=constructor")).status, 200);
});
test("recherche sans accents, filtres et contenu échappé", async () => {
  const c = client();
  assert.match((await c.go("/boutique?q=theiere")).text, /Théière Solo/);
  assert.match((await c.go("/boutique?q=LAMPES")).text, /Lampe Globe/);
  assert.doesNotMatch((await c.go("/boutique?q=lampe&max=40000")).text, /Lampe Globe/);
  assert.match((await c.go("/boutique?q=zzzz")).text, /Aucun article/);
  assert.doesNotMatch((await c.go("/boutique?q=" + encodeURIComponent('"><script>x</script>'))).text, /<script>x/);
});
test("commande sans compte, total, stock et double envoi", async () => {
  const c = client(), id = await idOf(c, "vase-lune");
  const [avant] = sql(`SELECT stock FROM products WHERE id=${id}`);
  await c.go("/panier/ajouter", {id, qty:"2", price:"1"});
  const form = await c.go("/commander"), token = tokenOf(form.text);
  assert.match(form.text, /41\u00a0000\u00a0F/); // 2 x 19 500 + 2 000
  assert.equal((await c.go("/commander", {...buyer, phone:"12", token})).status, 400);
  const saved = new Map(c.jar);
  const ok = await c.go("/commander", {...buyer, token});
  assert.equal(ok.status, 303); assert.equal(ok.to, `/commande/${token}?merci=1`); assert.equal(c.jar.has("cart"), false);
  for(const [k, v] of saved) c.jar.set(k, v);
  await c.go("/commander", {...buyer, token});
  const [apres] = sql(`SELECT stock, (SELECT COUNT(*) FROM orders WHERE token='${token}') n FROM products WHERE id=${id}`);
  assert.deepEqual([avant.stock - apres.stock, apres.n], [2, 1]);
  const ref = /KR-[0-9A-F]{8}/.exec((await c.go(`/commande/${token}`)).text)[0];
  assert.equal((await client().go("/suivi", {ref, phone:"+221770000000"})).status, 303);
  assert.equal((await client().go("/suivi", {ref, phone:"770000001"})).status, 404);
});
test("deux clients pour le dernier article : un seul l'obtient", async () => {
  const a = client(), b = client(), id = await idOf(a, "fauteuil-paon");
  sql(`UPDATE products SET stock=1 WHERE id=${id}`);
  for(const c of [a, b]) await c.go("/panier/ajouter", {id});
  const [ta, tb] = [tokenOf((await a.go("/commander")).text), tokenOf((await b.go("/commander")).text)];
  await Promise.all([a.go("/commander", {...buyer, token:ta}), b.go("/commander", {...buyer, token:tb})]);
  const [r] = sql(`SELECT stock, (SELECT COUNT(*) FROM orders WHERE token IN ('${ta}','${tb}')) n FROM products WHERE id=${id}`);
  sql(`UPDATE products SET stock=3 WHERE id=${id}`);
  assert.deepEqual([r.stock, r.n], [0, 1]);
});
test("comptes, droits et administration", async () => {
  const c = client(), email = `test-${run}@example.test`, password = `essai-${run}-local`;
  assert.equal((await c.go("/admin")).to, "/connexion?suite=/admin");
  assert.equal((await c.go("/inscription", {name:"Test", email, password:"court"})).status, 400);
  assert.equal((await c.go("/inscription", {name:"Test Admin", email, password, suite:"//evil.test"})).to, "/compte");
  assert.equal((await client().go("/inscription", {name:"Test", email, password})).status, 409);
  assert.equal((await c.go("/admin")).status, 404);
  assert.equal((await c.go("/admin/produits/1", {name:"pirate"})).status, 404);
  assert.equal((await client().go("/connexion", {email, password:"mauvais-mot"})).status, 401);
  assert.equal((await c.go("/compte", {name:"X"}, {origin:"https://evil.test"})).status, 403);
  sql(`UPDATE users SET role='admin' WHERE email='${email}'`);
  assert.equal((await c.go("/admin")).status, 200);
  // Produit avec photo
  const f = (photo, over = {}) => { const d = new FormData(); for(const [k, v] of Object.entries({name:`Article ${run}`, description:"Essai", category:"deco", material:"Bois", dimensions:"10 cm", price:"5000", stock:"4", active:"1", ...over})) d.set(k, v); d.set("photo", new File([photo], "p.jpg", {type:"image/jpeg"})); return d; };
  assert.equal((await c.go("/admin/produits/nouveau", f("<svg onload=x>"))).status, 400);
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
  assert.equal((await c.go("/admin/produits/nouveau", f(jpg, {price:"-5"}))).status, 400);
  const made = await c.go("/admin/produits/nouveau", f(jpg)), pid = /produits\/(\d+)/.exec(made.to)[1];
  const edit = await c.go(`/admin/produits/${pid}`), media = /\/media\/[0-9a-f]{32}/.exec(edit.text)[0];
  assert.equal((await c.go(media)).headers.get("content-type"), "image/jpeg");
  // Commande puis annulation : le stock revient une seule fois
  await c.go("/panier/ajouter", {id:pid, qty:"3"});
  const token = tokenOf((await c.go("/commander")).text); await c.go("/commander", {...buyer, token});
  assert.match((await c.go("/compte")).text, /KR-/);
  const [o] = sql(`SELECT id, (SELECT stock FROM products WHERE id=${pid}) stock FROM orders WHERE token='${token}'`); assert.equal(o.stock, 1);
  assert.equal((await c.go(`/admin/commandes/${o.id}`, {status:"livree"})).status, 409);
  await Promise.all([c.go(`/admin/commandes/${o.id}`, {status:"annulee"}), c.go(`/admin/commandes/${o.id}`, {status:"annulee"})]);
  assert.equal(sql(`SELECT stock FROM products WHERE id=${pid}`)[0].stock, 4);
  await c.go(`/admin/produits/${pid}`, (() => { const d = f("", {}); d.delete("active"); d.delete("photo"); return d; })());
  assert.equal(sql(`SELECT active FROM products WHERE id=${pid}`)[0].active, 0);
  await c.go("/deconnexion", {x:"1"});
  assert.equal((await c.go("/compte")).to, "/connexion");
});
