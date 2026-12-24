"use strict";
// Illustrations : remplacer par des photos (<img>) pour un vrai catalogue.
const ART = {
  bol: `<path d="M25 85h150c0 48-28 78-58 82H83c-30-4-58-34-58-82z" fill="#243a9c"/><ellipse cx="100" cy="85" rx="75" ry="17" fill="#fff"/><ellipse cx="100" cy="88" rx="62" ry="11" fill="#cfd6f5"/><path d="M34 118q11-12 22 0t22 0 22 0 22 0 22 0 22 0" fill="none" stroke="#f6bd2f" stroke-width="6"/><path d="M78 164h44l5 16H73z" fill="#1a2b78"/>`,
  canari: `<path d="M77 38h46l-5 27c37 11 54 35 54 62 0 34-32 53-72 53s-72-19-72-53c0-27 17-51 54-62z" fill="#c4512d"/><ellipse cx="100" cy="38" rx="29" ry="8" fill="#7c2d16"/><path d="M36 106h128M29 124h142" stroke="#fff" stroke-width="5"/><path d="m40 121 12-12 12 12 12-12 12 12 12-12 12 12 12-12 12 12 12-12 12 12" fill="none" stroke="#fff" stroke-width="4"/>`,
  panier: `<path d="M55 84c0-68 90-68 90 0" fill="none" stroke="#8a5310" stroke-width="10"/><path d="M28 82h144l-19 98H47z" fill="#eda92a"/><path d="M34 112h132l-4 20H38zM43 151h114l-4 18H47z" fill="#d43d6a"/><path d="M52 82l12 98M76 82l7 98M100 82v98M124 82l-7 98M148 82l-12 98" stroke="#8a5310" stroke-width="2.5" opacity=".55"/><rect x="24" y="75" width="152" height="14" rx="7" fill="#8a5310"/>`,
  tabouret: `<path d="m52 82-17 92M148 82l17 92M80 84l-5 90M120 84l5 90" stroke="#6b3a1c" stroke-width="11" stroke-linecap="round"/><path d="M44 138h112" stroke="#6b3a1c" stroke-width="8"/><rect x="26" y="60" width="148" height="28" rx="12" fill="#a9622f"/><path d="M42 70h70M60 78h84" stroke="#6b3a1c" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
  tasse: `<path d="M138 88h16a25 25 0 0 1 0 50h-20" fill="none" stroke="#1f7a58" stroke-width="12"/><path d="M38 68h104v72c0 26-18 40-40 40H78c-22 0-40-14-40-40z" fill="#1f7a58"/><ellipse cx="90" cy="68" rx="52" ry="13" fill="#fff"/><ellipse cx="90" cy="70" rx="42" ry="8" fill="#5a2f18"/><path d="M38 122h104v18l-2 12H40l-2-12z" fill="#f6bd2f"/>`,
  theiere: `<path d="M52 132 18 92l12-8 40 24" fill="#d43d6a"/><path d="M146 92c42-10 42 56-4 60" fill="none" stroke="#8f1f42" stroke-width="10"/><path d="M62 78h76c18 24 22 72 10 102H52C40 150 44 102 62 78z" fill="#d43d6a"/><path d="M60 80c4-28 76-28 80 0z" fill="#8f1f42"/><circle cx="100" cy="50" r="9" fill="#f6bd2f"/><path d="M50 128h100" stroke="#fff" stroke-width="5"/><circle cx="74" cy="110" r="5" fill="#fff"/><circle cx="100" cy="110" r="5" fill="#fff"/><circle cx="126" cy="110" r="5" fill="#fff"/>`,
  coussin: `<path d="M28 48q72 16 144 0-14 66 0 132-72-14-144 0 14-66 0-132z" fill="#243a9c"/><g fill="none" stroke="#fff" stroke-width="6"><path d="m100 74 40 40-40 40-40-40z"/><path d="m100 96 18 18-18 18-18-18z"/></g><g fill="#f6bd2f"><circle cx="54" cy="74" r="6"/><circle cx="146" cy="74" r="6"/><circle cx="54" cy="154" r="6"/><circle cx="146" cy="154" r="6"/></g>`,
  tapis: `<path d="M36 22v156M54 22v156M72 22v156M90 22v156M110 22v156M128 22v156M146 22v156M164 22v156" stroke="#7c2d16" stroke-width="4"/><path d="M28 32h144v136H28z" fill="#c4512d"/><path d="M28 48h144v12H28zM28 140h144v12H28z" fill="#f6bd2f"/><path d="m100 66 44 34-44 34-44-34z" fill="#fff"/><path d="m100 82 23 18-23 18-23-18z" fill="#243a9c"/>`,
  lampe: `<path d="M100 0v62" stroke="#171a2b" stroke-width="5"/><circle cx="100" cy="146" r="17" fill="#fff"/><path d="M86 58h28c34 14 58 44 64 84H22c6-40 30-70 64-84z" fill="#eda92a"/><path d="M52 84h96M34 112h132" stroke="#8a5310" stroke-width="4"/><path d="m100 58-34 84M100 58l34 84M100 58v84" stroke="#8a5310" stroke-width="2.5" opacity=".6"/><rect x="18" y="136" width="164" height="10" rx="5" fill="#8a5310"/>`,
  bougie: `<path d="M100 28c18 22 15 40 0 44-15-4-18-22 0-44z" fill="#f6bd2f"/><path d="M100 64v24" stroke="#171a2b" stroke-width="4"/><path d="M52 90h96v78q0 12-12 12H64q-12 0-12-12z" fill="#1f7a58"/><ellipse cx="100" cy="90" rx="48" ry="11" fill="#fff"/><rect x="68" y="118" width="64" height="38" rx="4" fill="#fff"/><path d="M78 131h44M86 143h28" stroke="#1f7a58" stroke-width="4"/>`,
  planche: `<g transform="rotate(18 100 100)"><path d="M88 16q12-10 24 0v38h24q14 0 14 14v104q0 14-14 14H64q-14 0-14-14V68q0-14 14-14h24z" fill="#a9622f"/><circle cx="100" cy="28" r="5" fill="#fff"/><path d="M68 72v98M88 82v76M112 70v92M132 78v90" stroke="#6b3a1c" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`,
  miroir: `<circle cx="100" cy="102" r="80" fill="#eda92a"/><circle cx="100" cy="102" r="70" fill="none" stroke="#8a5310" stroke-width="5" stroke-dasharray="9 7"/><circle cx="100" cy="102" r="56" fill="#dbe8f4"/><path d="m70 118 42-46M88 130l44-48" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`
};
const PRODUCTS = [
  {id:"bol", name:"Bol Gorée", cat:"Table", mat:"Grès émaillé", price:7500, bg:"#ffe3a1", desc:"Un grand bol généreux pour le riz, la salade ou les fruits. Passe au lave-vaisselle et au micro-ondes. Diamètre 22 cm."},
  {id:"canari", name:"Canari", cat:"Déco", mat:"Terre cuite", price:24000, bg:"#cfe3f7", desc:"La jarre traditionnelle, peinte à la main. À poser au sol ou sur une console. Hauteur 38 cm."},
  {id:"panier", name:"Panier Thiès", cat:"Rangement", mat:"Jonc tressé", price:15000, bg:"#d3ecdd", desc:"Pour le marché, le linge ou les jouets. Anse solide et fond renforcé. Hauteur 35 cm."},
  {id:"tabouret", name:"Tabouret Palabre", cat:"Mobilier", mat:"Bois massif", price:38000, bg:"#fbd3dd", desc:"Un tabouret bas qui sert aussi de bout de canapé. Finition à l'huile. Hauteur 42 cm."},
  {id:"tasse", name:"Tasse Touba", cat:"Table", mat:"Grès émaillé", price:4500, bg:"#fbd3dd", desc:"Une tasse épaisse qui garde le café chaud. Contenance 30 cl."},
  {id:"theiere", name:"Théière Attaya", cat:"Table", mat:"Acier émaillé", price:12000, bg:"#d3ecdd", desc:"Pour les trois services du thé, sur gaz ou charbon. Contenance 60 cl."},
  {id:"coussin", name:"Coussin Losange", cat:"Textile", mat:"Coton teint", price:9500, bg:"#ffe3a1", desc:"Housse amovible et lavable à 30 °C, garnissage inclus. 45 × 45 cm."},
  {id:"tapis", name:"Tapis Saloum", cat:"Textile", mat:"Coton tissé", price:45000, bg:"#cfe3f7", desc:"Un tapis plat, facile à secouer et à rouler. Franges nouées à la main. 120 × 180 cm."},
  {id:"lampe", name:"Suspension Ngor", cat:"Lumière", mat:"Fibre tressée", price:32000, bg:"#d9dcf5", desc:"Une lumière douce et tamisée au-dessus de la table. Douille E27, ampoule non fournie. Diamètre 45 cm."},
  {id:"bougie", name:"Bougie Bissap", cat:"Lumière", mat:"Cire végétale", price:8000, bg:"#fbd3dd", desc:"Parfum hibiscus et menthe. Environ 40 heures de combustion."},
  {id:"planche", name:"Planche à découper", cat:"Table", mat:"Bois massif", price:11000, bg:"#d3ecdd", desc:"Pour couper et pour servir. À laver à la main, puis à huiler de temps en temps. 40 × 20 cm."},
  {id:"miroir", name:"Miroir Soleil", cat:"Déco", mat:"Jonc et verre", price:27500, bg:"#cfe3f7", desc:"Cadre tressé, crochet de fixation au dos. Diamètre 50 cm."}
];
const FREE_FROM = 50000;
const ZONES = {dakar:["Dakar",2000], regions:["Régions",4000]};

const $ = s => document.querySelector(s);
const byId = id => PRODUCTS.find(p => p.id === id);
const money = n => n.toLocaleString("fr-FR").replace(/\s/g, "\u00a0") + "\u00a0F";
const art = id => `<svg viewBox="0 0 200 200" aria-hidden="true">${ART[id]}</svg>`;
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const state = {cat:"Tout", q:"", sort:"default", zone:"dakar", view:"cart", cart:load()};
function load(){
  try{
    const raw = JSON.parse(localStorage.getItem("ker-cart")) || {};
    return Object.fromEntries(Object.entries(raw).filter(([id,n]) => byId(id) && Number.isInteger(n) && n > 0));
  }catch{ return {}; }
}
function save(){
  try{ localStorage.setItem("ker-cart", JSON.stringify(state.cart)); }catch{}
  const n = Object.values(state.cart).reduce((a,b) => a+b, 0);
  $("#cartCount").textContent = n;
}
function add(id, n = 1){
  state.cart[id] = (state.cart[id] || 0) + n;
  save();
  toast(`${byId(id).name} ajouté au panier`);
}
let timer;
function toast(msg){
  const t = $("#toast");
  t.textContent = msg; t.classList.add("on");
  clearTimeout(timer); timer = setTimeout(() => t.classList.remove("on"), 2200);
}

/* Catalogue */
function renderFilters(){
  $("#filters").innerHTML = ["Tout", ...new Set(PRODUCTS.map(p => p.cat))]
    .map(c => `<button type="button" data-cat="${c}" aria-pressed="${c === state.cat}">${c}</button>`).join("");
}
function renderGrid(){
  const q = norm(state.q.trim());
  const list = PRODUCTS.filter(p => (state.cat === "Tout" || p.cat === state.cat) && norm(`${p.name} ${p.mat} ${p.cat}`).includes(q));
  if(state.sort !== "default") list.sort((a,b) => state.sort === "asc" ? a.price-b.price : b.price-a.price);
  $("#count").textContent = `${list.length} produit${list.length > 1 ? "s" : ""}`;
  $("#empty").hidden = list.length > 0;
  $("#grid").innerHTML = list.map(p => `<li class="card" style="--bg:${p.bg}">
    <button class="pic" type="button" data-open="${p.id}" aria-label="Voir ${p.name}">${art(p.id)}</button>
    <h3>${p.name}</h3><p class="mat">${p.mat}</p>
    <div class="row"><span class="price">${money(p.price)}</span>
    <button class="add" type="button" data-add="${p.id}" aria-label="Ajouter ${p.name} au panier">Ajouter</button></div></li>`).join("");
}

/* Fiche produit */
function openProduct(id){
  const p = byId(id); let n = 1; const d = $("#product");
  d.innerHTML = `<div class="sheet-in" style="--bg:${p.bg}"><div class="art">${art(id)}</div><div class="txt">
    <button class="close" type="button" data-close aria-label="Fermer la fiche">×</button>
    <h2 id="pName">${p.name}</h2><p class="mat">${p.mat}</p><p class="price">${money(p.price)}</p><p>${p.desc}</p>
    <div class="qty"><button type="button" data-n="-1" aria-label="Diminuer la quantité">−</button><span aria-live="polite">1</span><button type="button" data-n="1" aria-label="Augmenter la quantité">+</button></div>
    <button class="btn wide" type="button" id="pAdd">Ajouter au panier</button></div></div>`;
  d.querySelectorAll("[data-n]").forEach(b => b.onclick = () => {
    n = Math.max(1, n + Number(b.dataset.n)); d.querySelector(".qty span").textContent = n;
  });
  $("#pAdd").onclick = () => { add(id, n); d.close(); };
  d.showModal();
}

/* Panier et commande */
function totals(){
  const sub = Object.entries(state.cart).reduce((s,[id,n]) => s + byId(id).price*n, 0);
  const ship = sub >= FREE_FROM ? 0 : ZONES[state.zone][1];
  return {sub, ship, total: sub+ship};
}
function renderCart(){
  const items = Object.entries(state.cart), body = $("#cartBody"), t = totals();
  $("#cartTitle").textContent = {cart:"Votre panier", form:"Commander", done:"Merci !"}[state.view];
  if(state.view === "done"){
    body.innerHTML = `<p>Votre commande de démonstration est validée. Aucun paiement n'a été effectué et vos informations n'ont été ni envoyées ni enregistrées.</p><br><button class="btn wide" type="button" data-close>Retour à la boutique</button>`;
    return;
  }
  if(!items.length){
    state.view = "cart"; $("#cartTitle").textContent = "Votre panier";
    body.innerHTML = `<p>Votre panier est vide.</p><br><button class="btn wide" type="button" data-close>Découvrir les produits</button>`;
    return;
  }
  if(state.view === "form"){
    body.innerHTML = `<form class="form" id="order">
      <label>Nom complet<input name="nom" autocomplete="name" required></label>
      <label>Téléphone<input name="tel" type="tel" autocomplete="tel" pattern="[0-9+ ]{9,}" title="Au moins 9 chiffres" required></label>
      <label>Adresse de livraison<input name="adresse" autocomplete="street-address" required></label>
      <fieldset><legend>Zone</legend>${Object.entries(ZONES).map(([k,[l,c]]) => `<label><input type="radio" name="zone" value="${k}" ${k === state.zone ? "checked" : ""}>${l}, ${t.sub >= FREE_FROM ? "offerte" : money(c)}</label>`).join("")}</fieldset>
      <fieldset><legend>Paiement</legend>${["Wave","Orange Money","Espèces à la livraison"].map((l,i) => `<label><input type="radio" name="pay" value="${l}" ${i ? "" : "checked"}>${l}</label>`).join("")}</fieldset>
      <div class="sum total"><span>Total</span><span id="formTotal">${money(t.total)}</span></div>
      <button class="btn wide" type="submit">Valider la commande</button>
      <button class="link" type="button" id="back">Retour au panier</button></form>`;
    return;
  }
  body.innerHTML = items.map(([id,n]) => { const p = byId(id); return `<div class="line" style="--bg:${p.bg}"><div class="thumb">${art(id)}</div><div>
      <div class="row" style="padding:0"><strong>${p.name}</strong><span class="price">${money(p.price*n)}</span></div>
      <div class="row"><div class="qty"><button type="button" data-step="-1" data-id="${id}" aria-label="Retirer un ${p.name}">−</button><span>${n}</span><button type="button" data-step="1" data-id="${id}" aria-label="Ajouter un ${p.name}">+</button></div>
      <button class="link" type="button" data-remove="${id}" aria-label="Supprimer ${p.name}">Supprimer</button></div></div></div>`; }).join("") + `
    <div class="sum"><span>Sous-total</span><span>${money(t.sub)}</span></div>
    <div class="sum"><span>Livraison (${ZONES[state.zone][0]})</span><span>${t.ship ? money(t.ship) : "Offerte"}</span></div>
    <div class="sum total"><span>Total</span><span>${money(t.total)}</span></div>
    ${t.ship ? `<p class="note">Plus que ${money(FREE_FROM - t.sub)} pour la livraison offerte.</p>` : ""}
    <button class="btn wide" type="button" id="checkout">Commander</button>`;
}

/* Événements */
document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if(!b){ if(e.target.matches("dialog")) e.target.close(); return; }
  const d = b.dataset;
  if(d.open) openProduct(d.open);
  else if(d.add) add(d.add);
  else if(d.cat){ state.cat = d.cat; document.querySelectorAll("[data-cat]").forEach(x => x.setAttribute("aria-pressed", x === b)); renderGrid(); }
  else if("close" in d) b.closest("dialog").close();
  else if(d.step){
    state.cart[d.id] += Number(d.step);
    if(state.cart[d.id] < 1) delete state.cart[d.id];
    save(); renderCart();
    ($(`#cart [data-id="${d.id}"][data-step="${d.step}"]`) || $("#cart .close")).focus();
  }
  else if(d.remove){ delete state.cart[d.remove]; save(); renderCart(); $("#cart .close").focus(); }
  else if(b.id === "openCart"){ state.view = "cart"; renderCart(); $("#cart").showModal(); }
  else if(b.id === "checkout"){ state.view = "form"; renderCart(); $("#order input").focus(); }
  else if(b.id === "back"){ state.view = "cart"; renderCart(); $("#checkout").focus(); }
  else if(b.id === "reset"){ state.cat = "Tout"; state.q = $("#search").value = ""; renderFilters(); renderGrid(); }
});
$("#search").addEventListener("input", e => { state.q = e.target.value; renderGrid(); });
$("#sort").addEventListener("change", e => { state.sort = e.target.value; renderGrid(); });
$("#cart").addEventListener("change", e => {
  if(e.target.name === "zone"){ state.zone = e.target.value; $("#formTotal").textContent = money(totals().total); }
});
$("#cart").addEventListener("submit", e => {
  e.preventDefault(); state.cart = {}; save(); state.view = "done"; renderCart(); $("#cartBody button").focus();
});

$("#shelves").innerHTML = [["canari","theiere","bougie"],["panier","tasse","tabouret"]].map(r =>
  `<div class="shelf">${r.map(id => `<button type="button" data-open="${id}" aria-label="Voir ${byId(id).name}">${art(id)}</button>`).join("")}</div>`).join("");
renderFilters(); renderGrid(); save();
