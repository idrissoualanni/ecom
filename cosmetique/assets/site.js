/* Socle commun : couleur du site, panier, favoris, en-tête et pied de page. */
const B = window.BOUTIQUE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navigation privée */ } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const prix = n => n.toLocaleString("fr-FR").replace(/\s/g, "\u202f") + "\u00a0" + B.devise;
const produit = id => PRODUITS.find(p => p.id === id);
const HEX = /^#[0-9a-f]{6}$/i;

/* --- Couleur du site ---------------------------------------------------- */
function teindre(hex, garder = true) {
  if (!HEX.test(hex)) return;
  const L = Couleur.lum(hex), r = document.documentElement.style;
  r.setProperty("--teinte", hex);
  const blanc = 1.05 / (L + .05) >= (L + .05) / .0515;
  r.setProperty("--sur", blanc ? "#fff" : "#120309"); r.setProperty("--inv", blanc ? "#3a0a1b" : "#fff");
  // Version lisible en petit texte sur fond clair.
  let t = hex; for (let i = 0; i < 12 && 1.05 / (Couleur.lum(t) + .05) < 5.6; i++) t = Couleur.fonce(t, .12);
  r.setProperty("--lisible", t);
  if (garder) ecrire("teinte", hex);
}
teindre(lire("teinte", null) || B.teinte, false);

/* --- Icônes --------------------------------------------------------------- */
const ico = {
  coeur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3.5 15 3.5 8.9C3.5 6 5.7 4 8 4c1.8 0 3.2 1 4 2.5C12.8 5 14.200 4 16 4c2.300 0 4.500 2 4.500 4.900C20.500 15 12 20 12 20Z"/></svg>',
  sac: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.500h14l1 12H4zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/></svg>',
  loupe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9c4-4 7 2 10-.5S19 6 21 8M3 17c4-4 7 2 10-.5s6-2.500 8-.5"/></svg>',
  croix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>'
};
const visuel = (p, hex, grand) => p.photo ? `<img class="dessin" src="${esc(grand ? p.photo : p.vignette || p.photo)}" alt="${grand ? esc(p.nom) : ""}" ${grand ? "" : 'loading="lazy"'}>` : dessin(p.forme, hex || p.teintes[0].hex);

/* --- Panier et favoris ---------------------------------------------------- */
const Panier = {
  lignes: () => lire("panier", []).filter(l => l && produit(l.id)?.teintes[l.t] && l.q > 0),
  poser(l) { ecrire("panier", l); majCompteurs(); },
  ajouter(id, t = 0, q = 1) {
    const p = produit(id), l = this.lignes(), deja = l.filter(x => x.id === id).reduce((s, x) => s + x.q, 0), n = Math.min(q, p.stock - deja);
    if (n <= 0) { dire(p.stock ? `Il n'en reste que ${p.stock}, déjà dans votre panier.` : "Ce produit est épuisé."); return false; }
    const e = l.find(x => x.id === id && x.t === t); e ? e.q += n : l.push({ id, t, q: n });
    this.poser(l); return true;
  },
  changer(i, q) {
    const l = this.lignes(), x = l[i]; if (!x) return;
    const autres = l.reduce((s, y, j) => s + (y.id === x.id && j !== i ? y.q : 0), 0), max = produit(x.id).stock - autres;
    if (q > max) dire(`Il n'en reste que ${produit(x.id).stock}.`);
    x.q = Math.min(q, max); this.poser(l.filter(y => y.q > 0));
  },
  total() { return this.lignes().reduce((s, l) => s + produit(l.id).prix * l.q, 0); },
  nombre() { return this.lignes().reduce((s, l) => s + l.q, 0); }
};
const Favoris = {
  tous: () => lire("favoris", []).filter(produit),
  basculer(id) { const f = this.tous(), i = f.indexOf(id); i < 0 ? f.push(id) : f.splice(i, 1); ecrire("favoris", f); $$(`[data-fav="${id}"]`).forEach(b => b.setAttribute("aria-pressed", i < 0)); majCompteurs(); dire(i < 0 ? "Ajouté à vos favoris." : "Retiré de vos favoris."); }
};
function majCompteurs() {
  $$("[data-nb-panier]").forEach(e => { const n = Panier.nombre(); e.textContent = n || ""; e.closest("button").setAttribute("aria-label", n ? `Panier, ${n} article${n > 1 ? "s" : ""}` : "Panier vide"); });
  $$("[data-nb-fav]").forEach(e => e.textContent = Favoris.tous().length || "");
  if ($("#panier")) peindrePanier();
  document.dispatchEvent(new Event("panier"));
}
let minuteur;
function dire(t) { const e = $("#avis"); e.textContent = t; e.classList.add("vu"); clearTimeout(minuteur); minuteur = setTimeout(() => e.classList.remove("vu"), 2600); }

/* --- Carte produit -------------------------------------------------------- */
function carte(p, o = {}) {
  const t = o.t || 0, c = p.teintes[t].hex, lien = `produit.html?id=${p.id}${t ? "&t=" + t : ""}`;
  return `<article class="carte ${o.classe || ""}" style="--c:${c}" data-carte="${p.id}" data-t="${t}">
    <a class="carte-scene" href="${lien}" tabindex="-1" aria-hidden="true">${visuel(p, c, false)}</a>
    <button class="rond fav" data-fav="${p.id}" aria-pressed="${Favoris.tous().includes(p.id)}" aria-label="Favori : ${esc(p.nom)}">${ico.coeur}</button>
    <div class="carte-texte"><h3><a href="${lien}">${esc(p.nom)}</a></h3><p>${esc(p.resume)}</p>
    ${p.teintes.length > 1 ? `<div class="pastilles">${p.teintes.slice(0, 7).map((x, i) => `<button style="--p:${x.hex}" data-pastille="${i}" aria-pressed="${i === t}" aria-label="${esc(p.nom)}, teinte ${esc(x.nom)}"></button>`).join("")}${p.teintes.length > 7 ? `<span>+${p.teintes.length - 7}</span>` : ""}</div>` : ""}
    <div class="carte-bas"><strong>${prix(p.prix)}</strong>${p.stock ? `<button class="lien-bouton" data-ajout="${p.id}" aria-label="Ajouter ${esc(p.nom)} au panier">Ajouter</button>` : `<span class="epuise">Épuisé</span>`}</div></div>
  </article>`;
}

/* --- Coque de page -------------------------------------------------------- */
const logo = `<span class="logo-nom">${esc(B.nom)}</span>`;
const liens = [["boutique.html", "Boutique"], ["boutique.html?rayon=levres", "Lèvres"], ["boutique.html?rayon=soin", "Soin"], ["nuancier.html", "Trouver ma teinte"]];
function coque() {
  const ici = location.pathname.split("/").pop().replace(".html", "") + ".html" + location.search;
  document.body.insertAdjacentHTML("afterbegin", `<a class="saut" href="#contenu">Aller au contenu</a>
  ${B.whatsapp ? "" : `<p class="demo">Boutique de démonstration : produits et prix d'exemple, aucune commande n'est envoyée.</p>`}
  <header class="tete"><button class="rond menu-b" data-ouvre="menu" aria-label="Menu">${ico.menu}</button><a class="logo" href="index.html" aria-label="${esc(B.nom)}, accueil">${logo}</a>
  <nav aria-label="Principale">${liens.map(l => `<a href="${l[0]}" ${ici === l[0] ? 'aria-current="page"' : ""}>${l[1]}</a>`).join("")}</nav>
  <div class="outils"><a class="rond" href="boutique.html?chercher=1" aria-label="Rechercher">${ico.loupe}</a><a class="rond" href="boutique.html?favoris=1" aria-label="Mes favoris">${ico.coeur}<b data-nb-fav></b></a><button class="rond" data-ouvre="panier" aria-label="Panier">${ico.sac}<b data-nb-panier></b></button></div></header>`);
  const contact = B.whatsapp ? `<a href="https://wa.me/${esc(B.whatsapp)}" target="_blank" rel="noopener">Écrire sur WhatsApp</a>` : "";
  document.body.insertAdjacentHTML("beforeend", `<footer class="pied"><div class="pied-infos"><p class="pied-phrase">${esc(B.phrase)}</p>
  <div><h2>La boutique</h2><p>${esc(B.adresse)}<br>${esc(B.ville)}</p><p>${esc(B.horaires)}</p></div>
  <div><h2>Rayons</h2>${RAYONS.map(r => `<a href="boutique.html?rayon=${r.id}">${r.nom}</a>`).join("")}</div>
  <div><h2>Commander</h2><a href="nuancier.html">Trouver ma teinte</a><a href="commande.html">Livraison et paiement</a>${contact}${B.instagram ? `<a href="${esc(B.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ""}</div></div>
  <p class="pied-nom" aria-hidden="true">${esc(B.nom)}</p></footer>
  <dialog id="menu" class="tiroir gauche" aria-label="Menu"><div class="tiroir-tete"><span class="logo">${logo}</span><button class="rond" data-ferme aria-label="Fermer">${ico.croix}</button></div><nav class="menu-liens">${liens.concat([["commande.html", "Livraison et paiement"]]).map(l => `<a href="${l[0]}">${l[1]}</a>`).join("")}</nav></dialog>
  <dialog id="panier" class="tiroir" aria-label="Panier"></dialog><div id="avis" role="status" aria-live="polite"></div>`);
}
function peindrePanier() {
  const l = Panier.lignes(), tot = Panier.total(), reste = B.livraisonOfferteDes - tot, foc = document.activeElement?.dataset?.cle;
  $("#panier").innerHTML = `<div class="tiroir-tete"><h2>Panier</h2><button class="rond" data-ferme aria-label="Fermer le panier">${ico.croix}</button></div>` + (l.length ? `
  <ul class="lignes">${l.map((x, i) => { const p = produit(x.id), t = p.teintes[x.t]; return `<li style="--c:${t.hex}"><a class="vignette" href="produit.html?id=${p.id}&t=${x.t}" tabindex="-1" aria-hidden="true">${visuel(p, t.hex)}</a><div><a href="produit.html?id=${p.id}&t=${x.t}"><strong>${esc(p.nom)}</strong></a><span>${esc(t.nom)}</span>${compteur(x.q, i, p.nom)}</div><b>${prix(p.prix * x.q)}</b></li>`; }).join("")}</ul>
  <div class="tiroir-pied">${B.livraisonOfferteDes ? `<p class="offerte"><i style="width:${Math.min(100, tot / B.livraisonOfferteDes * 100)}%"></i>${reste > 0 ? `Plus que ${prix(reste)} pour la livraison offerte.` : "La livraison est offerte."}</p>` : ""}<p class="total"><span>Sous-total</span><strong>${prix(tot)}</strong></p><a class="bouton plein" href="commande.html">Passer la commande</a></div>`
    : `<div class="vide">${dessin("baton", lire("teinte", B.teinte))}<p>Votre panier est vide.</p><a class="bouton" href="boutique.html">Voir la boutique</a></div>`);
  if (foc) $(`[data-cle="${foc}"]`)?.focus();
}
const compteur = (q, i, nom) => `<span class="compteur"><button data-cle="m${i}" data-qte="${i}" data-v="${q - 1}" aria-label="${q === 1 ? "Retirer" : "Diminuer"} ${esc(nom)}">−</button><output>${q}</output><button data-cle="p${i}" data-qte="${i}" data-v="${q + 1}" aria-label="Augmenter ${esc(nom)}">+</button></span>`;

document.addEventListener("click", e => {
  const b = e.target.closest("button, dialog, a"); if (!b) return;
  const d = b.dataset;
  if (d.ouvre) $("#" + d.ouvre).showModal();
  else if ("ferme" in d || (b.matches("dialog") && e.target === b)) b.closest("dialog").close();
  else if (d.fav) Favoris.basculer(d.fav);
  else if (d.qte) Panier.changer(+d.qte, +d.v);
  else if (d.pastille) {
    const c = b.closest("[data-carte]"), p = produit(c.dataset.carte), t = +d.pastille, h = p.teintes[t].hex;
    c.dataset.t = t; c.style.setProperty("--c", h);
    if (!p.photo) $(".carte-scene", c).innerHTML = visuel(p, h);
    $$("[data-pastille]", c).forEach((x, i) => x.setAttribute("aria-pressed", i === t));
    $$("a", c).forEach(a => a.href = `produit.html?id=${p.id}&t=${t}`);
  } else if (d.ajout) {
    const c = b.closest("[data-carte]");
    if (Panier.ajouter(d.ajout, +(d.t ?? c?.dataset.t ?? 0), +(d.q || 1))) $("#panier").showModal();
  }
});
document.addEventListener("DOMContentLoaded", () => { coque(); majCompteurs(); window.page?.(); });
