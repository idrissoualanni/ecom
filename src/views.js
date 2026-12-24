import {html, raw} from "hono/html";
import {CATEGORIES, ZONES, FREE_FROM, STATUS, NEXT, MAX_QTY, money, date} from "./util.js";

const icon = d => raw(`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`);
const I = {
  search: icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
  user: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.500 4-6.500 8-6.500s7 2 8 6.500"/>'),
  bag: icon('<path d="M5 8h14l1 13H4z"/><path d="M8.500 8a3.500 3.500 0 0 1 7 0"/>')
};

export function layout(c, {title, desc, body, admin = false, index = true, head = ""}){
  const {user, count, demo} = c.get("ctx");
  const path = c.req.path;
  const cur = href => path === href ? raw(' aria-current="page"') : "";
  return html`<!DOCTYPE html>
<html lang="fr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}${title.includes("Kër") ? "" : " | Kër"}</title>
<meta name="description" content="${desc || "Mobilier, vaisselle, lampes et textiles pour la maison. Livraison à Dakar et en régions, paiement à la livraison."}">
${demo || admin || !index ? raw('<meta name="robots" content="noindex">') : ""}
<meta property="og:title" content="${title}"><meta property="og:image" content="${new URL("/img/scene-hero.jpg", c.req.url).href}">
<meta name="theme-color" content="#0f4535">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Figtree:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/style.css">${head}<script src="/app.js" defer></script>
</head><body class="${admin ? "is-admin" : ""}">
<a class="skip" href="#contenu">Aller au contenu</a>
${demo && !admin ? html`<p class="demo">Boutique en préparation : les commandes passées ici ne sont pas encore livrées.</p>` : ""}
${admin ? html`<header class="top"><a class="logo" href="/admin">Kër <small>admin</small></a>
  <nav class="cats" aria-label="Administration"><a href="/admin"${cur("/admin")}>Tableau de bord</a><a href="/admin/commandes"${cur("/admin/commandes")}>Commandes</a><a href="/admin/produits"${cur("/admin/produits")}>Produits</a></nav>
  <div class="acts"><a href="/">Voir la boutique</a></div></header>`
: html`<header class="top"><a class="logo" href="/" aria-label="Kër, accueil">Kër</a>
  <nav class="cats" aria-label="Catégories"><a href="/boutique"${path === "/boutique" && !c.req.query("cat") ? raw(' aria-current="page"') : ""}>Tout</a>${Object.entries(CATEGORIES).map(([k, l]) => html`<a href="/boutique?cat=${k}"${c.req.query("cat") === k ? raw(' aria-current="page"') : ""}>${l}</a>`)}</nav>
  <form class="find" action="/boutique" role="search"><label class="sr" for="q">Rechercher</label><input id="q" name="q" type="search" placeholder="Rechercher" value="${c.req.query("q") || ""}"><button aria-label="Lancer la recherche">${I.search}</button></form>
  <div class="acts"><a href="${user ? "/compte" : "/connexion"}" aria-label="${user ? "Mon compte" : "Se connecter"}">${I.user}</a>
  <a class="bag" href="/panier" aria-label="Panier">${I.bag}<span id="count" ${count ? "" : raw("hidden")}>${count}</span></a></div></header>`}
<main id="contenu">${body}</main>
${admin ? "" : html`<footer><div class="foot">
  <div><span class="logo">Kër</span><p>Des objets choisis pour la maison, livrés à Dakar et en régions.</p></div>
  <div><h2>Boutique</h2>${Object.entries(CATEGORIES).slice(0, 4).map(([k, l]) => html`<a href="/boutique?cat=${k}">${l}</a>`)}<a href="/boutique">Tout le catalogue</a></div>
  <div><h2>Aide</h2><a href="/suivi">Suivre une commande</a><a href="/livraison">Livraison et retours</a><a href="/confidentialite">Vos données</a><a href="/credits">Crédits photo</a></div>
  <div><h2>Compte</h2><a href="/compte">Mon compte</a><a href="/panier">Mon panier</a>${user?.role === "admin" ? html`<a href="/admin">Administration</a>` : ""}</div>
</div></footer>`}
<div class="toast" id="toast" role="status"></div>
</body></html>`;
}

export const card = (p, eager) => html`<li class="card"><a class="pic" href="/produit/${p.slug}" tabindex="-1" aria-hidden="true"><img src="${p.thumb}" alt="" width="420" height="525" ${eager ? "" : raw('loading="lazy"')}></a>
<h3><a href="/produit/${p.slug}">${p.name}</a></h3><p class="mat">${p.material}</p>
<div class="buy"><span class="price">${money(p.price)}</span>${p.stock > 0
  ? html`<form method="post" action="/panier/ajouter" data-add><input type="hidden" name="id" value="${p.id}"><button class="add" aria-label="Ajouter ${p.name} au panier">Ajouter</button></form>`
  : html`<span class="out">Épuisé</span>`}</div></li>`;

const field = (label, name, value = "", attrs = "", hint = "") => html`<label class="field"><span>${label}</span><input name="${name}" value="${value}" ${raw(attrs)}>${hint ? html`<small>${hint}</small>` : ""}</label>`;
const alert = msg => msg ? html`<p class="alert" role="alert">${msg}</p>` : "";
const badge = s => html`<span class="badge ${s}">${STATUS[s]}</span>`;

export const home = ({news, small, counts}) => html`
<section class="hero"><div class="hero-txt"><h1>Une pièce change tout.</h1>
  <p>Fauteuils, lampes, vaisselle et textiles choisis un par un. Livrés chez vous, payés à la livraison.</p>
  <a class="btn sun" href="/boutique">Voir le catalogue</a></div>
  <div class="hero-pic"><img src="/img/scene-hero.jpg" width="1400" height="1200" fetchpriority="high" alt="Fauteuil jaune dans une pièce claire, à côté d'une grande plante">
  <a class="spot" style="left:56%;top:46%" href="/produit/fauteuil-soleil"><i></i><span>Fauteuil Soleil<b>${money(245000)}</b></span></a></div></section>
<section class="wrap"><h2>Par où commencer ?</h2><div class="mosaic">
${[["mobilier","fauteuil-paon"],["table","service-pastel"],["lumiere","suspension-corolle"],["textile","linge-lin"],["deco","vase-ocre"],["cuisine","planches-trio"],["rangement","malle-tressee"]].map(([k, img]) =>
  html`<a class="tile ${k}" href="/boutique?cat=${k}"><img src="/img/${img}.jpg" alt="" width="800" height="1000" loading="lazy"><span>${CATEGORIES[k]}<small>${counts[k] || 0} articles</small></span></a>`)}</div></section>
<section class="wrap"><div class="head"><h2>Derniers arrivés</h2><a href="/boutique">Tout le catalogue</a></div><ul class="grid">${news.map(p => card(p))}</ul></section>
<section class="scene"><img src="/img/scene-salon.jpg" width="1600" height="1000" loading="lazy" alt="Trois coussins jaunes et noir sur un canapé clair">
  <div><h2>Changez les coussins, gardez le canapé.</h2><p>Deux jaunes et un noir, déjà accordés.</p><a class="btn" href="/produit/coussins-moutarde">Voir les coussins Moutarde</a></div></section>
<section class="wrap"><div class="head"><h2>À moins de 15 000 F</h2><a href="/boutique?max=15000">Voir tous les petits prix</a></div><ul class="grid">${small.map(p => card(p))}</ul></section>
<section class="promise"><div><h2>Payez à la livraison</h2><p>Vous vérifiez votre colis, puis vous réglez en espèces.</p></div>
  <div><h2>Dakar sous 48 heures</h2><p>Et sous 3 à 5 jours en régions.</p></div>
  <div><h2>Livraison offerte</h2><p>Dès ${money(FREE_FROM)} d'achat, partout au Sénégal.</p></div></section>`;

export const shop = ({list, total, page, pages, f}) => {
  const url = o => { const p = new URLSearchParams(); for(const [k, v] of Object.entries({...f, page:"", ...o})) if(v) p.set(k, v); return "/boutique" + (p.size ? "?" + p : ""); };
  const name = f.cat ? CATEGORIES[f.cat] : "Tout le catalogue";
  return html`<div class="wrap shop"><h1>${f.q ? `« ${f.q} »` : name}</h1>
<div class="cols"><form class="side" action="/boutique" data-auto>
  ${f.q ? html`<input type="hidden" name="q" value="${f.q}">` : ""}
  <fieldset><legend>Catégorie</legend>${[["", "Toutes"], ...Object.entries(CATEGORIES)].map(([k, l]) => html`<label><input type="radio" name="cat" value="${k}" ${f.cat === k ? "checked" : ""}>${l}</label>`)}</fieldset>
  <fieldset><legend>Budget</legend>${[["", "Tous les prix"], ["15000", "Moins de 15 000 F"], ["30000", "Moins de 30 000 F"], ["60000", "Moins de 60 000 F"]].map(([k, l]) => html`<label><input type="radio" name="max" value="${k}" ${f.max === k ? "checked" : ""}>${l}</label>`)}</fieldset>
  <fieldset><legend>Disponibilité</legend><label><input type="checkbox" name="dispo" value="1" ${f.dispo ? "checked" : ""}>En stock seulement</label></fieldset>
  <label class="field"><span>Trier par</span><select name="tri">${[["", "Nouveautés"], ["prix", "Prix croissant"], ["prix-desc", "Prix décroissant"], ["nom", "Nom"]].map(([k, l]) => html`<option value="${k}" ${f.tri === k ? "selected" : ""}>${l}</option>`)}</select></label>
  <button class="btn apply">Appliquer</button></form>
<div><p class="mat" id="total">${total} article${total > 1 ? "s" : ""}</p>
${list.length ? html`<ul class="grid three">${list.map((p, i) => card(p, i < 3))}</ul>` : html`<div class="empty"><p>Aucun article ne correspond à ces critères.</p><a class="btn" href="/boutique">Voir tout le catalogue</a></div>`}
${pages > 1 ? html`<nav class="pages" aria-label="Pages">${Array.from({length:pages}, (_, i) => html`<a href="${url({page:i ? String(i + 1) : ""})}" ${i + 1 === page ? raw('aria-current="page"') : ""}>${i + 1}</a>`)}</nav>` : ""}
</div></div></div>`;
};

export const product = ({p, related}) => html`<div class="wrap">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="/boutique">Boutique</a> / <a href="/boutique?cat=${p.category}">${CATEGORIES[p.category]}</a></nav>
<div class="product"><img src="${p.image}" alt="${p.name}, ${p.material.toLowerCase()}" width="800" height="1000" fetchpriority="high">
<div class="info"><h1>${p.name}</h1><p class="price big">${money(p.price)}</p><p class="lead">${p.description}</p>
${p.stock > 0 ? html`<p class="stock ${p.stock < 5 ? "low" : ""}">${p.stock < 5 ? `Plus que ${p.stock} en stock` : "En stock"}</p>
<form class="addform" method="post" action="/panier/ajouter" data-add><input type="hidden" name="id" value="${p.id}">
<label class="sr" for="qty">Quantité</label><select id="qty" name="qty">${Array.from({length:Math.min(p.stock, 10)}, (_, i) => html`<option>${i + 1}</option>`)}</select>
<button class="btn">Ajouter au panier</button></form>` : html`<p class="stock low">Épuisé pour le moment</p>`}
<dl class="specs"><div><dt>Matière</dt><dd>${p.material}</dd></div><div><dt>Format</dt><dd>${p.dimensions}</dd></div>
<div><dt>Livraison</dt><dd>${p.price >= FREE_FROM ? "Offerte" : `Dakar ${money(ZONES.dakar.fee)}, régions ${money(ZONES.regions.fee)}`}</dd></div><div><dt>Paiement</dt><dd>En espèces à la livraison</dd></div></dl></div></div>
${related.length ? html`<section class="related"><h2>Dans le même esprit</h2><ul class="grid">${related.map(x => card(x))}</ul></section>` : ""}</div>`;

const summary = t => html`<div class="sum"><span>Sous-total</span><span>${money(t.subtotal)}</span></div>
<div class="sum"><span>Livraison${t.zone ? ` (${ZONES[t.zone].label})` : ""}</span><span id="ship">${t.shipping ? money(t.shipping) : "Offerte"}</span></div>
<div class="sum total"><span>Total</span><span id="sumtotal">${money(t.subtotal + t.shipping)}</span></div>`;

export const cart = ({lines, t, notice}) => html`<div class="wrap"><h1>Votre panier</h1>${alert(notice)}
${lines.length ? html`<div class="cartcols"><ul class="lines">${lines.map(l => html`<li><a href="/produit/${l.slug}"><img src="${l.thumb}" alt="" width="420" height="525"></a>
<div><h2><a href="/produit/${l.slug}">${l.name}</a></h2><p class="mat">${l.material}, ${money(l.price)} l'unité</p>
<div class="lineacts"><form method="post" action="/panier/modifier" data-auto><input type="hidden" name="id" value="${l.id}"><label class="sr" for="q${l.id}">Quantité de ${l.name}</label>
<select id="q${l.id}" name="qty">${Array.from({length:Math.min(l.stock, MAX_QTY)}, (_, i) => html`<option ${i + 1 === l.qty ? "selected" : ""}>${i + 1}</option>`)}</select><button class="apply link">Mettre à jour</button></form>
<form method="post" action="/panier/modifier"><input type="hidden" name="id" value="${l.id}"><input type="hidden" name="qty" value="0"><button class="link" aria-label="Retirer ${l.name}">Retirer</button></form></div></div>
<strong class="price">${money(l.price * l.qty)}</strong></li>`)}</ul>
<aside class="box"><h2>Résumé</h2>${summary(t)}${t.shipping ? html`<p class="mat">Plus que ${money(FREE_FROM - t.subtotal)} pour la livraison offerte.</p>` : ""}<a class="btn wide" href="/commander">Commander</a></aside></div>`
: html`<div class="empty"><p>Votre panier est vide pour le moment.</p><a class="btn" href="/boutique">Voir le catalogue</a></div>`}</div>`;

export const checkout = ({lines, t, v, error, token, user}) => html`<div class="wrap"><h1>Votre commande</h1>${alert(error)}
<form method="post" action="/commander" class="cartcols" data-once><input type="hidden" name="token" value="${token}">
<div class="form">${user ? "" : html`<p class="mat">Déjà client ? <a href="/connexion?suite=/commander">Connectez-vous</a>. Sinon, continuez sans compte.</p>`}
${field("Nom complet", "name", v.name, 'autocomplete="name" required maxlength="80"')}
${field("Téléphone", "phone", v.phone, 'type="tel" autocomplete="tel" required maxlength="20"', "Le livreur vous appelle à ce numéro.")}
${field("Adresse et repère", "address", v.address, 'autocomplete="street-address" required maxlength="200"', "Quartier, rue, bâtiment, repère connu.")}
<label class="field"><span>Note pour la livraison (facultatif)</span><textarea name="note" rows="3" maxlength="300">${v.note || ""}</textarea></label>
<fieldset class="choices"><legend>Zone de livraison</legend>${Object.entries(ZONES).map(([k, z]) => { const s = t.subtotal >= FREE_FROM ? 0 : z.fee; return html`<label><input type="radio" name="zone" value="${k}" data-ship="${s ? money(s) : "Offerte"}" data-total="${money(t.subtotal + s)}" ${v.zone === k ? "checked" : ""}><span>${z.label}<small>${z.delay}</small></span><b>${s ? money(s) : "Offerte"}</b></label>`; })}</fieldset></div>
<aside class="box"><h2>Résumé</h2>${lines.map(l => html`<div class="sum"><span>${l.qty} × ${l.name}</span><span>${money(l.price * l.qty)}</span></div>`)}<hr>${summary({...t, zone:""})}
<p class="mat">Paiement en espèces à la livraison.</p><button class="btn wide">Valider la commande</button></aside></form></div>`;

const steps = ["nouvelle", "confirmee", "expediee", "livree"];
const items = (o, list) => html`<div class="box"><h2>Articles</h2>${list.map(i => html`<div class="sum"><span>${i.qty} × ${i.name}</span><span>${money(i.price * i.qty)}</span></div>`)}<hr>${summary(o)}</div>`;
export const order = ({o, list, fresh}) => html`<div class="wrap"><h1>${fresh ? "Merci, votre commande est enregistrée." : `Commande ${o.ref}`}</h1>
<p class="lead">${fresh ? html`Votre numéro est <strong>${o.ref}</strong>. Gardez-le : avec votre téléphone, il permet de suivre la livraison.` : html`Passée le ${date(o.created_at)}.`}</p>
${o.status === "annulee" ? html`<p class="alert">Cette commande a été annulée.</p>` : html`<ol class="steps">${steps.map((s, i) => html`<li class="${i <= steps.indexOf(o.status) ? "done" : ""}" ${s === o.status ? raw('aria-current="step"') : ""}>${s === "nouvelle" ? "Reçue" : STATUS[s]}</li>`)}</ol>`}
<div class="cartcols">${items(o, list)}<div class="box"><h2>Livraison</h2><p>${o.name}<br>${o.address}<br>${ZONES[o.zone].label}, ${ZONES[o.zone].delay}</p></div></div></div>`;

export const track = ({error, v = {}}) => html`<div class="wrap narrow"><h1>Suivre une commande</h1>${alert(error)}<form method="post" class="form">
${field("Numéro de commande", "ref", v.ref, 'required placeholder="KR-XXXXXXXX" autocapitalize="characters"')}${field("Téléphone utilisé", "phone", v.phone, 'type="tel" required')}<button class="btn">Voir ma commande</button></form></div>`;

export const login = ({error, email, next}) => html`<div class="wrap narrow"><h1>Se connecter</h1>${alert(error)}<form method="post" class="form"><input type="hidden" name="suite" value="${next}">
${field("Email", "email", email, 'type="email" autocomplete="email" required')}${field("Mot de passe", "password", "", 'type="password" autocomplete="current-password" required')}<button class="btn wide">Se connecter</button></form>
<p>Pas encore de compte ? <a href="/inscription?suite=${encodeURIComponent(next)}">Créer un compte</a></p></div>`;
export const signup = ({error, v = {}, next}) => html`<div class="wrap narrow"><h1>Créer un compte</h1><p class="lead">Pour retrouver vos commandes et ne plus ressaisir votre adresse.</p>${alert(error)}<form method="post" class="form"><input type="hidden" name="suite" value="${next}">
${field("Nom complet", "name", v.name, 'autocomplete="name" required maxlength="80"')}${field("Email", "email", v.email, 'type="email" autocomplete="email" required maxlength="120"')}
${field("Mot de passe", "password", "", 'type="password" autocomplete="new-password" required minlength="10" maxlength="100"', "10 caractères au minimum.")}<button class="btn wide">Créer mon compte</button></form>
<p>Déjà un compte ? <a href="/connexion?suite=${encodeURIComponent(next)}">Se connecter</a></p></div>`;

const orderRows = (list, href) => html`<div class="scroll"><table><thead><tr><th>Commande</th><th>Date</th><th>État</th><th class="num">Total</th></tr></thead><tbody>${list.map(o => html`<tr><td><a href="${href(o)}">${o.ref}</a>${o.client ? html`<br><small>${o.client}</small>` : ""}</td><td>${date(o.created_at)}</td><td>${badge(o.status)}</td><td class="num">${money(o.total)}</td></tr>`)}</tbody></table></div>`;
export const account = ({user, orders, ok}) => html`<div class="wrap"><div class="head"><h1>Bonjour ${user.name.split(" ")[0]}</h1><form method="post" action="/deconnexion"><button class="link">Se déconnecter</button></form></div>
${ok ? html`<p class="ok" role="status">Vos coordonnées sont enregistrées.</p>` : ""}
<div class="cartcols"><section><h2>Vos commandes</h2>${orders.length ? orderRows(orders, o => `/commande/${o.token}`) : html`<p>Aucune commande pour le moment. <a href="/boutique">Voir le catalogue</a></p>`}</section>
<form method="post" action="/compte" class="box form"><h2>Vos coordonnées</h2>${field("Nom complet", "name", user.name, 'required maxlength="80" autocomplete="name"')}${field("Téléphone", "phone", user.phone, 'type="tel" maxlength="20" autocomplete="tel"')}${field("Adresse et repère", "address", user.address, 'maxlength="200" autocomplete="street-address"')}<button class="btn">Enregistrer</button></form></div></div>`;

export const text = (title, body) => html`<article class="wrap prose"><h1>${title}</h1>${body}</article>`;

/* Administration */
export const dash = ({s, orders, low}) => html`<div class="wrap"><h1>Tableau de bord</h1><dl class="stats">
<div><dt>Commandes à traiter</dt><dd>${s.todo}</dd></div><div><dt>Commandes, 30 jours</dt><dd>${s.n}</dd></div><div><dt>Ventes, 30 jours</dt><dd>${money(s.sales)}</dd></div><div><dt>Articles en ligne</dt><dd>${s.products}</dd></div></dl>
<div class="cartcols"><section><h2>Dernières commandes</h2>${orders.length ? orderRows(orders, o => `/admin/commandes/${o.id}`) : html`<p>Aucune commande pour le moment.</p>`}</section>
<section class="box"><h2>Stocks bas</h2>${low.length ? low.map(p => html`<div class="sum"><a href="/admin/produits/${p.id}">${p.name}</a><span>${p.stock}</span></div>`) : html`<p>Aucun article sous 5 unités.</p>`}</section></div></div>`;
export const adminOrders = ({list, status}) => html`<div class="wrap"><h1>Commandes</h1><nav class="tabs" aria-label="Filtrer par état"><a href="/admin/commandes" ${status ? "" : raw('aria-current="page"')}>Toutes</a>${Object.entries(STATUS).map(([k, l]) => html`<a href="?etat=${k}" ${status === k ? raw('aria-current="page"') : ""}>${l}</a>`)}</nav>
${list.length ? orderRows(list, o => `/admin/commandes/${o.id}`) : html`<p>Aucune commande dans cet état.</p>`}</div>`;
export const adminOrder = ({o, list, error}) => html`<div class="wrap"><nav class="crumbs"><a href="/admin/commandes">Commandes</a></nav><div class="head"><h1>${o.ref}</h1>${badge(o.status)}</div>${alert(error)}
<div class="cartcols">${items(o, list)}<div class="box"><h2>Client</h2><p>${o.name}<br><a href="tel:${o.phone}">${o.phone}</a><br>${o.address}<br>${ZONES[o.zone].label}</p>${o.note ? html`<p><strong>Note :</strong> ${o.note}</p>` : ""}<p class="mat">Passée le ${date(o.created_at)}, ${o.user_id ? "avec un compte" : "sans compte"}.</p>
${NEXT[o.status].map(s => html`<form method="post"><input type="hidden" name="status" value="${s}"><button class="btn wide ${s === "annulee" ? "ghost" : ""}">${{confirmee:"Confirmer la commande", expediee:"Marquer comme expédiée", livree:"Marquer comme livrée", annulee:"Annuler et remettre en stock"}[s]}</button></form>`)}</div></div></div>`;
export const adminProducts = ({list, q}) => html`<div class="wrap"><div class="head"><h1>Produits</h1><a class="btn" href="/admin/produits/nouveau">Ajouter un produit</a></div>
<form class="inline"><label class="sr" for="aq">Rechercher un produit</label><input id="aq" name="q" type="search" value="${q}" placeholder="Rechercher un produit"><button class="btn ghost">Rechercher</button></form>
<div class="scroll"><table><thead><tr><th colspan="2">Produit</th><th>Catégorie</th><th class="num">Prix</th><th class="num">Stock</th><th>État</th></tr></thead><tbody>${list.map(p => html`<tr><td class="mini"><img src="${p.thumb}" alt="" width="420" height="525" loading="lazy"></td><td><a href="/admin/produits/${p.id}">${p.name}</a></td><td>${CATEGORIES[p.category]}</td><td class="num">${money(p.price)}</td><td class="num ${p.stock < 5 ? "warn" : ""}">${p.stock}</td><td>${p.active ? "En ligne" : "Masqué"}</td></tr>`)}</tbody></table></div></div>`;
export const adminProduct = ({p, error, ok}) => html`<div class="wrap"><nav class="crumbs"><a href="/admin/produits">Produits</a></nav><h1>${p.id ? p.name : "Nouveau produit"}</h1>${alert(error)}${ok ? html`<p class="ok" role="status">Produit enregistré. ${p.active ? html`<a href="/produit/${p.slug}">Voir la fiche</a>` : ""}</p>` : ""}
<form method="post" enctype="multipart/form-data" class="cartcols" data-photo><div class="form">${field("Nom", "name", p.name, 'required maxlength="80"')}
<label class="field"><span>Description</span><textarea name="description" rows="4" required maxlength="600">${p.description || ""}</textarea></label>
<label class="field"><span>Catégorie</span><select name="category">${Object.entries(CATEGORIES).map(([k, l]) => html`<option value="${k}" ${p.category === k ? "selected" : ""}>${l}</option>`)}</select></label>
${field("Matière", "material", p.material, 'required maxlength="80"')}${field("Format ou dimensions", "dimensions", p.dimensions, 'required maxlength="80"')}
<div class="two">${field("Prix en F", "price", p.price, 'type="number" min="1" max="99999999" required')}${field("Stock", "stock", p.stock, 'type="number" min="0" max="99999" required')}</div>
<label class="check"><input type="checkbox" name="active" value="1" ${p.active ? "checked" : ""}>Visible dans la boutique</label><button class="btn">Enregistrer</button></div>
<div class="box"><h2>Photo</h2><img id="preview" src="${p.image || ""}" alt="" ${p.image ? "" : raw("hidden")}><label class="field"><span>${p.image ? "Remplacer la photo" : "Choisir une photo"}</span><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" ${p.image ? "" : "required"}><small>Format portrait conseillé. La photo est réduite automatiquement.</small></label></div></form></div>`;
