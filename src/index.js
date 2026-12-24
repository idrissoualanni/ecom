import {Hono} from "hono";
import {csrf} from "hono/csrf";
import {html, raw} from "hono/html";
import {getCookie, setCookie, deleteCookie} from "hono/cookie";
import * as V from "./views.js";
import {hashPassword, checkPassword, randomToken, sha, tooMany} from "./auth.js";
import {CATEGORIES, ZONES, FREE_FROM, STATUS, NEXT, MAX_QTY, shippingFor, money, norm, slugify, phoneKey, validPhone, parseCart, formatCart} from "./util.js";

const app = new Hono();
const DAY = 86400e3, PER_PAGE = 24;
const ip = c => c.req.header("cf-connecting-ip") || "local";
const str = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
const safeNext = s => typeof s === "string" && /^\/(?![\/\\])[\w\-\/?=&]*$/.test(s) ? s : "/compte";
const page = (c, o, status = 200) => c.html(V.layout(c, o), status);
const cookieOpts = {path:"/", httpOnly:true, secure:true, sameSite:"Lax"};

app.use(csrf());
app.use(async (c, next) => {
  const token = getCookie(c, "session");
  const user = token ? await c.env.DB.prepare("SELECT u.id,u.email,u.name,u.phone,u.address,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires_at>?").bind(await sha(token), Date.now()).first() : null;
  const cart = parseCart(getCookie(c, "cart"));
  c.set("ctx", {user, cart, count:[...cart.values()].reduce((a, b) => a + b, 0), demo:c.env.DEMO === "1"});
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  if(!c.req.path.startsWith("/media/")) c.header("Cache-Control", "private, no-store");
});

function saveCart(c, cart){
  if(cart.size) setCookie(c, "cart", formatCart(cart), {...cookieOpts, maxAge:60 * 86400});
  else deleteCookie(c, "cart", {path:"/", secure:true});
}
// Relit le panier depuis la base : prix et stocks viennent toujours du serveur.
async function readCart(c){
  const {cart} = c.get("ctx");
  if(!cart.size) return {lines:[], changed:false, subtotal:0};
  const ids = [...cart.keys()];
  const {results} = await c.env.DB.prepare(`SELECT * FROM products WHERE active=1 AND stock>0 AND id IN (${ids.map(() => "?")})`).bind(...ids).all();
  const lines = ids.flatMap(id => { const p = results.find(r => r.id === id); return p ? [{...p, qty:Math.min(cart.get(id), p.stock)}] : []; });
  const changed = lines.length !== ids.length || lines.some(l => l.qty !== cart.get(l.id));
  if(changed){
    const fixed = new Map(lines.map(l => [l.id, l.qty])), ctx = c.get("ctx");
    saveCart(c, fixed); ctx.count = lines.reduce((s, l) => s + l.qty, 0);
  }
  return {lines, changed, subtotal:lines.reduce((s, l) => s + l.price * l.qty, 0)};
}
const CHANGED = "Le stock a changé : nous avons ajusté votre panier.";

/* Boutique */
app.get("/", async c => {
  const db = c.env.DB;
  const [news, small, counts] = await db.batch([
    db.prepare("SELECT * FROM products WHERE active=1 AND stock>0 AND slug IN ('fauteuil-saly','lampe-tournee','coupelles-lagune','tapis-bleu-nuit','vase-lune','suspension-claire','panier-linge','planches-noyer') OR (active=1 AND stock>0 AND created_at > 1798000000000) ORDER BY created_at DESC LIMIT 8"),
    db.prepare("SELECT * FROM products WHERE active=1 AND stock>0 AND price<=15000 ORDER BY price DESC LIMIT 4"),
    db.prepare("SELECT category, COUNT(*) n FROM products WHERE active=1 GROUP BY category")
  ]);
  return page(c, {title:"Kër, objets pour la maison à Dakar", body:V.home({news:news.results, small:small.results, counts:Object.fromEntries(counts.results.map(r => [r.category, r.n]))})});
});
app.get("/boutique", async c => {
  const Q = k => c.req.query(k) || "";
  const f = {q:str(Q("q"), 60), cat:Object.hasOwn(CATEGORIES, Q("cat")) ? Q("cat") : "", max:/^\d{1,8}$/.test(Q("max")) ? Q("max") : "", dispo:Q("dispo") ? "1" : "", tri:["prix", "prix-desc", "nom"].includes(Q("tri")) ? Q("tri") : ""};
  const where = ["active=1"], args = [];
  for(const w of norm(f.q).split(/\s+/).filter(Boolean).slice(0, 6)){ where.push("instr(search, ?) > 0"); args.push(w.length > 3 ? w.replace(/s$/, "") : w); }
  if(f.cat){ where.push("category=?"); args.push(f.cat); }
  if(f.max){ where.push("price<=?"); args.push(+f.max); }
  if(f.dispo) where.push("stock>0");
  const sql = where.join(" AND "), order = {prix:"price", "prix-desc":"price DESC", nom:"name"}[f.tri] || "created_at DESC";
  const total = (await c.env.DB.prepare(`SELECT COUNT(*) n FROM products WHERE ${sql}`).bind(...args).first()).n;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE)), n = Math.min(pages, Math.max(1, parseInt(Q("page")) || 1));
  const {results} = await c.env.DB.prepare(`SELECT * FROM products WHERE ${sql} ORDER BY ${order}, id LIMIT ? OFFSET ?`).bind(...args, PER_PAGE, (n - 1) * PER_PAGE).all();
  return page(c, {title:f.q ? `Recherche : ${f.q}` : f.cat ? CATEGORIES[f.cat] : "Tout le catalogue", index:!f.q, body:V.shop({list:results, total, page:n, pages, f})});
});
app.get("/produit/:slug", async c => {
  const p = await c.env.DB.prepare("SELECT * FROM products WHERE slug=? AND active=1").bind(c.req.param("slug")).first();
  if(!p) return c.notFound();
  const {results} = await c.env.DB.prepare("SELECT * FROM products WHERE active=1 AND stock>0 AND category=? AND id<>? ORDER BY ABS(price-?) LIMIT 4").bind(p.category, p.id, p.price).all();
  const ld = JSON.stringify({"@context":"https://schema.org", "@type":"Product", name:p.name, description:p.description, image:new URL(p.image, c.req.url).href, offers:{"@type":"Offer", price:p.price, priceCurrency:"XOF", availability:"https://schema.org/" + (p.stock ? "InStock" : "OutOfStock")}}).replace(/</g, "\\u003c");
  return page(c, {title:p.name, desc:p.description, head:raw(`<script type="application/ld+json">${ld}</script>`), body:V.product({p, related:results})});
});
app.get("/media/:id", async c => {
  const m = await c.env.DB.prepare("SELECT type,data FROM images WHERE id=?").bind(c.req.param("id")).first();
  if(!m) return c.notFound();
  return c.body(new Uint8Array(m.data), 200, {"Content-Type":m.type, "Cache-Control":"public, max-age=31536000, immutable"});
});

/* Panier */
app.post("/panier/ajouter", async c => {
  const f = await c.req.parseBody(), id = parseInt(f.id), qty = Math.min(MAX_QTY, Math.max(1, parseInt(f.qty) || 1)), {cart} = c.get("ctx");
  const p = await c.env.DB.prepare("SELECT id,name,stock FROM products WHERE id=? AND active=1").bind(id || 0).first();
  const ajax = c.req.header("x-requested-with") === "fetch";
  if(!p || !p.stock) return ajax ? c.json({message:"Cet article n'est plus disponible."}, 409) : c.redirect("/panier", 303);
  const before = cart.get(id) || 0, after = Math.min(before + qty, p.stock, MAX_QTY);
  if(!before && cart.size >= 30) return ajax ? c.json({message:"Votre panier est plein (30 articles différents)."}, 409) : c.redirect("/panier", 303);
  cart.set(id, after); saveCart(c, cart);
  const count = [...cart.values()].reduce((a, b) => a + b, 0);
  return ajax ? c.json({count, message:after - before < qty ? `Quantité maximale atteinte pour ${p.name}.` : `${p.name} est dans votre panier.`}) : c.redirect("/panier", 303);
});
app.post("/panier/modifier", async c => {
  const f = await c.req.parseBody(), id = parseInt(f.id), qty = parseInt(f.qty), {cart} = c.get("ctx");
  if(cart.has(id) && qty >= 0){ if(qty) cart.set(id, Math.min(qty, MAX_QTY)); else cart.delete(id); saveCart(c, cart); }
  return c.redirect("/panier", 303);
});
app.get("/panier", async c => {
  const {lines, changed, subtotal} = await readCart(c);
  return page(c, {title:"Panier", index:false, body:V.cart({lines, notice:changed ? CHANGED : "", t:{subtotal, zone:"dakar", shipping:shippingFor(subtotal, "dakar")}})});
});

/* Commande */
const checkoutPage = (c, {lines, subtotal}, v, error, token, status = 200) => page(c, {title:"Commander", index:false, body:V.checkout({lines, v, error, token, user:c.get("ctx").user, t:{subtotal, shipping:shippingFor(subtotal, v.zone)}})}, status);
app.get("/commander", async c => {
  const cart = await readCart(c), {user} = c.get("ctx");
  if(!cart.lines.length) return c.redirect("/panier");
  return checkoutPage(c, cart, {name:user?.name, phone:user?.phone, address:user?.address, zone:"dakar"}, cart.changed ? CHANGED : "", randomToken(24));
});
app.post("/commander", async c => {
  const db = c.env.DB, f = await c.req.parseBody(), {user} = c.get("ctx");
  const token = /^[0-9a-f]{48}$/.test(f.token) ? f.token : randomToken(24);
  const done = () => { deleteCookie(c, "cart", {path:"/", secure:true}); return c.redirect(`/commande/${token}?merci=1`, 303); };
  const exists = () => db.prepare("SELECT 1 FROM orders WHERE token=?").bind(token).first();
  if(await exists()) return done(); // double envoi du même formulaire
  const cart = await readCart(c);
  if(!cart.lines.length) return c.redirect("/panier", 303);
  const v = {name:str(f.name, 80), phone:str(f.phone, 20), address:str(f.address, 200), note:str(f.note, 300), zone:Object.hasOwn(ZONES, f.zone) ? f.zone : "dakar"};
  const fail = (m, s = 400) => checkoutPage(c, cart, v, m, token, s);
  if(cart.changed) return fail(CHANGED + " Vérifiez le total, puis validez à nouveau.", 409);
  if(v.name.length < 2) return fail("Indiquez votre nom complet.");
  if(!validPhone(v.phone)) return fail("Ce numéro de téléphone semble incomplet. Exemple : 77 123 45 67.");
  if(v.address.length < 5) return fail("Précisez votre adresse pour que le livreur vous trouve.");
  if(await tooMany(db, "order:" + ip(c), 10, 3600e3)) return fail("Trop de commandes en peu de temps. Réessayez dans une heure.", 429);
  const shipping = shippingFor(cart.subtotal, v.zone), ref = "KR-" + randomToken(4).toUpperCase();
  // Un batch D1 est une transaction : si un stock passe sous zéro, la contrainte CHECK annule tout.
  try{
    await db.batch([
      db.prepare("INSERT INTO orders (token,ref,user_id,name,phone,address,note,zone,subtotal,shipping,total,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)").bind(token, ref, user?.id ?? null, v.name, v.phone, v.address, v.note, v.zone, cart.subtotal, shipping, cart.subtotal + shipping, Date.now()),
      ...cart.lines.flatMap(l => [
        db.prepare("INSERT INTO order_items SELECT id,?,?,?,? FROM orders WHERE token=?").bind(l.id, l.name, l.price, l.qty, token),
        db.prepare("UPDATE products SET stock=stock-? WHERE id=?").bind(l.qty, l.id)
      ])
    ]);
  }catch(e){
    if(await exists()) return done();
    if(/CHECK/i.test(String(e?.message))) return c.redirect("/panier", 303);
    throw e;
  }
  return done();
});
const itemsOf = (c, id) => c.env.DB.prepare("SELECT * FROM order_items WHERE order_id=?").bind(id).all().then(r => r.results);
app.get("/commande/:token", async c => {
  const o = await c.env.DB.prepare("SELECT * FROM orders WHERE token=?").bind(c.req.param("token")).first();
  if(!o) return c.notFound();
  return page(c, {title:`Commande ${o.ref}`, index:false, body:V.order({o, list:await itemsOf(c, o.id), fresh:!!c.req.query("merci")})});
});
app.get("/suivi", c => page(c, {title:"Suivre une commande", body:V.track({})}));
app.post("/suivi", async c => {
  const f = await c.req.parseBody(), v = {ref:str(f.ref, 20).toUpperCase(), phone:str(f.phone, 20)};
  if(await tooMany(c.env.DB, "track:" + ip(c), 15, 900e3)) return page(c, {title:"Suivre une commande", body:V.track({v, error:"Trop d'essais. Réessayez dans 15 minutes."})}, 429);
  const o = await c.env.DB.prepare("SELECT token,phone FROM orders WHERE ref=?").bind(v.ref).first();
  if(!o || phoneKey(o.phone) !== phoneKey(v.phone)) return page(c, {title:"Suivre une commande", body:V.track({v, error:"Aucune commande ne correspond à ce numéro et à ce téléphone."})}, 404);
  return c.redirect(`/commande/${o.token}`, 303);
});

/* Comptes */
async function openSession(c, userId){
  const token = randomToken();
  await c.env.DB.batch([
    c.env.DB.prepare("DELETE FROM sessions WHERE expires_at<?").bind(Date.now()),
    c.env.DB.prepare("INSERT INTO sessions VALUES (?,?,?)").bind(await sha(token), userId, Date.now() + 30 * DAY)
  ]);
  setCookie(c, "session", token, {...cookieOpts, maxAge:30 * 86400});
}
app.get("/connexion", c => c.get("ctx").user ? c.redirect("/compte") : page(c, {title:"Se connecter", index:false, body:V.login({next:safeNext(c.req.query("suite"))})}));
app.post("/connexion", async c => {
  const f = await c.req.parseBody(), email = str(f.email, 120).toLowerCase(), next = safeNext(f.suite);
  const fail = (error, s) => page(c, {title:"Se connecter", index:false, body:V.login({error, email, next})}, s);
  const [a, b] = [await tooMany(c.env.DB, "login:" + ip(c), 20, 900e3), await tooMany(c.env.DB, "login:" + email, 8, 900e3)];
  if(a || b) return fail("Trop d'essais. Réessayez dans 15 minutes.", 429);
  const u = await c.env.DB.prepare("SELECT id,password FROM users WHERE email=?").bind(email).first();
  if(!await checkPassword(str(f.password, 200), u?.password)) return fail("Email ou mot de passe incorrect.", 401);
  await openSession(c, u.id);
  return c.redirect(next, 303);
});
app.get("/inscription", c => page(c, {title:"Créer un compte", index:false, body:V.signup({next:safeNext(c.req.query("suite"))})}));
app.post("/inscription", async c => {
  const f = await c.req.parseBody(), v = {name:str(f.name, 80), email:str(f.email, 120).toLowerCase()}, next = safeNext(f.suite), pw = str(f.password, 200);
  const fail = (error, s = 400) => page(c, {title:"Créer un compte", index:false, body:V.signup({error, v, next})}, s);
  if(await tooMany(c.env.DB, "signup:" + ip(c), 10, 3600e3)) return fail("Trop de créations de compte. Réessayez dans une heure.", 429);
  if(v.name.length < 2) return fail("Indiquez votre nom complet.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return fail("Cette adresse email n'est pas valide.");
  if(pw.length < 10 || pw.length > 100) return fail("Choisissez un mot de passe de 10 à 100 caractères.");
  const r = await c.env.DB.prepare("INSERT INTO users (email,password,name,created_at) VALUES (?,?,?,?) ON CONFLICT(email) DO NOTHING RETURNING id").bind(v.email, await hashPassword(pw), v.name, Date.now()).first();
  if(!r) return fail("Un compte existe déjà avec cet email. Connectez-vous.", 409);
  await openSession(c, r.id);
  return c.redirect(next, 303);
});
app.post("/deconnexion", async c => {
  const t = getCookie(c, "session");
  if(t) await c.env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(await sha(t)).run();
  deleteCookie(c, "session", {path:"/", secure:true});
  return c.redirect("/", 303);
});
app.get("/compte", async c => {
  const {user} = c.get("ctx");
  if(!user) return c.redirect("/connexion");
  const {results} = await c.env.DB.prepare("SELECT * FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 50").bind(user.id).all();
  return page(c, {title:"Mon compte", index:false, body:V.account({user, orders:results, ok:c.req.query("ok")})});
});
app.post("/compte", async c => {
  const {user} = c.get("ctx");
  if(!user) return c.redirect("/connexion", 303);
  const f = await c.req.parseBody(), name = str(f.name, 80);
  await c.env.DB.prepare("UPDATE users SET name=?,phone=?,address=? WHERE id=?").bind(name.length > 1 ? name : user.name, str(f.phone, 20), str(f.address, 200), user.id).run();
  return c.redirect("/compte?ok=1", 303);
});

/* Pages d'information */
app.get("/livraison", c => page(c, {title:"Livraison et retours", body:V.text("Livraison et retours", html`
<h2>Tarifs et délais</h2><ul>${Object.values(ZONES).map(z => html`<li>${z.label} : ${money(z.fee)}, ${z.delay}</li>`)}<li>Livraison offerte dès ${money(FREE_FROM)} d'achat</li></ul>
<h2>Paiement</h2><p>Vous réglez en espèces au livreur, après avoir vérifié votre colis.</p>
<h2>Retours</h2><p>Signalez un article cassé ou non conforme au livreur, au moment de la livraison. Il repart avec lui et vous ne le payez pas.</p>
<p><a href="/suivi">Suivre une commande</a></p>`)}));
app.get("/confidentialite", c => page(c, {title:"Vos données", body:V.text("Vos données", html`
<h2>Ce que nous enregistrons</h2><p>Votre nom, votre téléphone, votre adresse et le contenu de vos commandes. Si vous créez un compte, aussi votre email et une empreinte de votre mot de passe, jamais le mot de passe lui-même.</p>
<h2>Pourquoi</h2><p>Pour livrer vos commandes et vous permettre de les suivre. Le site n'utilise ni publicité ni outil de mesure d'audience.</p>
<h2>Cookies</h2><p>Deux cookies seulement : l'un retient votre panier, l'autre votre connexion.</p>
<h2>Services extérieurs</h2><p>Le site est hébergé par Cloudflare. Les polices de caractères viennent de Google Fonts, qui reçoit donc votre adresse IP.</p>`)}));
app.get("/credits", c => page(c, {title:"Crédits photo", body:V.text("Crédits photo", html`<p>Les photos de cette boutique viennent de <a href="https://www.pexels.com">Pexels</a> et sont utilisées sous la licence Pexels. Elles illustrent le catalogue de départ.</p>`)}));

/* Administration */
app.use("/admin/*", async (c, next) => {
  const {user} = c.get("ctx");
  if(!user) return c.redirect("/connexion?suite=/admin", 303);
  if(user.role !== "admin") return c.notFound();
  await next();
});
app.get("/admin", async c => {
  const db = c.env.DB, since = Date.now() - 30 * DAY;
  const [s, o, l] = await db.batch([
    db.prepare("SELECT (SELECT COUNT(*) FROM orders WHERE status IN ('nouvelle','confirmee')) todo, (SELECT COUNT(*) FROM orders WHERE created_at>?1 AND status<>'annulee') n, (SELECT COALESCE(SUM(total),0) FROM orders WHERE created_at>?1 AND status<>'annulee') sales, (SELECT COUNT(*) FROM products WHERE active=1) products").bind(since),
    db.prepare("SELECT *, name AS client FROM orders ORDER BY id DESC LIMIT 8"),
    db.prepare("SELECT id,name,stock FROM products WHERE active=1 AND stock<5 ORDER BY stock LIMIT 10")
  ]);
  return page(c, {title:"Tableau de bord", admin:true, body:V.dash({s:s.results[0], orders:o.results, low:l.results})});
});
app.get("/admin/commandes", async c => {
  const status = Object.hasOwn(STATUS, c.req.query("etat") || "") ? c.req.query("etat") : "";
  const {results} = await c.env.DB.prepare("SELECT *, name AS client FROM orders WHERE ?1='' OR status=?1 ORDER BY id DESC LIMIT 200").bind(status).all();
  return page(c, {title:"Commandes", admin:true, body:V.adminOrders({list:results, status})});
});
const getOrder = c => c.env.DB.prepare("SELECT * FROM orders WHERE id=?").bind(c.req.param("id")).first();
const orderPage = async (c, o, error, s) => page(c, {title:o.ref, admin:true, body:V.adminOrder({o, list:await itemsOf(c, o.id), error})}, s);
app.get("/admin/commandes/:id", async c => { const o = await getOrder(c); return o ? orderPage(c, o) : c.notFound(); });
app.post("/admin/commandes/:id", async c => {
  const db = c.env.DB, o = await getOrder(c), {status} = await c.req.parseBody();
  if(!o) return c.notFound();
  if(!NEXT[o.status].includes(status)) return orderPage(c, o, "La commande a déjà changé d'état. Voici sa situation actuelle.", 409);
  const move = db.prepare("UPDATE orders SET status=? WHERE id=? AND status=?").bind(status, o.id, o.status);
  // Le stock n'est rendu que si la commande est encore dans l'état lu : deux clics ne le rendent pas deux fois.
  if(status === "annulee") await db.batch([db.prepare("UPDATE products SET stock=stock+(SELECT qty FROM order_items WHERE order_id=?1 AND product_id=products.id) WHERE id IN (SELECT product_id FROM order_items WHERE order_id=?1) AND EXISTS (SELECT 1 FROM orders WHERE id=?1 AND status=?2)").bind(o.id, o.status), move]);
  else await move.run();
  return c.redirect(`/admin/commandes/${o.id}`, 303);
});
app.get("/admin/produits", async c => {
  const q = str(c.req.query("q"), 60);
  const {results} = await c.env.DB.prepare("SELECT * FROM products WHERE instr(search, ?)>0 ORDER BY name LIMIT 500").bind(norm(q)).all();
  return page(c, {title:"Produits", admin:true, body:V.adminProducts({list:results, q})});
});
const isImage = b => (b[0] === 0xff && b[1] === 0xd8) ? "image/jpeg" : (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e) ? "image/png" : (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") ? "image/webp" : null;
const productPage = (c, o, s) => page(c, {title:o.p.id ? o.p.name : "Nouveau produit", admin:true, body:V.adminProduct(o)}, s);
app.get("/admin/produits/:id", async c => {
  if(c.req.param("id") === "nouveau") return productPage(c, {p:{active:1}});
  const p = await c.env.DB.prepare("SELECT * FROM products WHERE id=?").bind(c.req.param("id")).first();
  return p ? productPage(c, {p, ok:c.req.query("ok")}) : c.notFound();
});
app.post("/admin/produits/:id", async c => {
  const db = c.env.DB, id = c.req.param("id"), isNew = id === "nouveau", f = await c.req.parseBody();
  const old = isNew ? {} : await db.prepare("SELECT * FROM products WHERE id=?").bind(id).first();
  if(!old) return c.notFound();
  const p = {...old, name:str(f.name, 80), description:str(f.description, 600), category:f.category, material:str(f.material, 80), dimensions:str(f.dimensions, 80), price:Number(f.price), stock:Number(f.stock), active:f.active ? 1 : 0};
  const fail = m => productPage(c, {p, error:m}, 400);
  if(!p.name || !p.description || !p.material || !p.dimensions) return fail("Remplissez tous les champs de texte.");
  if(!Object.hasOwn(CATEGORIES, p.category)) return fail("Choisissez une catégorie.");
  if(!Number.isInteger(p.price) || p.price < 1 || p.price > 99999999) return fail("Le prix doit être un nombre entier positif.");
  if(!Number.isInteger(p.stock) || p.stock < 0 || p.stock > 99999) return fail("Le stock doit être un nombre entier, zéro compris.");
  if(f.photo instanceof File && f.photo.size){
    if(f.photo.size > 1.5e6) return fail("La photo dépasse 1,5 Mo. Choisissez une image plus légère.");
    const data = new Uint8Array(await f.photo.arrayBuffer()), type = isImage(data);
    if(!type) return fail("La photo doit être au format JPEG, PNG ou WebP.");
    const img = randomToken(16);
    await db.prepare("INSERT INTO images VALUES (?,?,?)").bind(img, type, data).run();
    p.image = p.thumb = `/media/${img}`;
  }
  if(!p.image) return fail("Ajoutez une photo du produit.");
  const search = norm(`${p.name} ${CATEGORIES[p.category]} ${p.material} ${p.description}`), vals = [p.name, p.category, p.material, p.dimensions, p.description, p.price, p.stock, p.image, p.thumb, search, p.active];
  let pid = old.id;
  if(isNew) pid = (await db.prepare("INSERT INTO products (name,category,material,dimensions,description,price,stock,image,thumb,search,active,slug,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id").bind(...vals, `${slugify(p.name) || "article"}-${randomToken(2)}`, Date.now()).first()).id;
  else await db.prepare("UPDATE products SET name=?,category=?,material=?,dimensions=?,description=?,price=?,stock=?,image=?,thumb=?,search=?,active=? WHERE id=?").bind(...vals, old.id).run();
  return c.redirect(`/admin/produits/${pid}?ok=1`, 303);
});

app.notFound(c => page(c, {title:"Page introuvable", index:false, body:V.text("Cette page n'existe pas.", html`<p>Le lien est peut-être ancien, ou l'article n'est plus vendu.</p><p><a class="btn" href="/boutique">Voir le catalogue</a></p>`)}, 404));
app.onError((e, c) => {
  if(e.getResponse) return e.getResponse();
  console.error(e);
  return c.html("<!DOCTYPE html><html lang=fr><meta charset=utf-8><title>Erreur</title><p>Une erreur est survenue de notre côté. Réessayez dans un instant.</p><p><a href='/'>Retour à l'accueil</a></p>", 500);
});
export default app;
