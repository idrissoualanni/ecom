window.page = () => {
  const u = new URLSearchParams(location.search), p = produit(u.get("id")), z = $("#fiche");
  if (!p) { z.innerHTML = `<div class="vide" style="padding-block:7rem">${dessin("pot", "#B9A4AE")}<h1>Ce produit n'existe plus</h1><a class="bouton" href="boutique.html">Voir la boutique</a></div>`; return; }
  let t = +u.get("t") || 0, q = 1; if (!p.teintes[t]) t = 0;
  const r = RAYONS.find(x => x.id === p.rayon), couleur = ["levres", "teint", "yeux", "ongles"].includes(p.rayon) && p.forme !== "palette" && p.id !== "huile-cuticules" && p.id !== "teint-second" && p.id !== "poudre-libre";
  document.title = `${p.nom} | ${B.nom}`;
  z.innerHTML = `<div class="fiche"><div class="scene ${p.photo ? "avec-photo" : ""}"><img class="fond-trace" alt=""><div id="visuel"></div>${p.photo && p.teintes.length > 1 ? `<figure class="teinte-vue"><img alt=""><figcaption></figcaption></figure>` : ""}</div><div class="fiche-texte">
    <p class="fil"><a href="boutique.html">Boutique</a> / <a href="boutique.html?rayon=${r.id}">${r.nom}</a></p>
    <div><h1>${esc(p.nom)}</h1></div><p>${esc(p.texte)}</p><p class="fiche-prix">${prix(p.prix)}<small>${esc(p.contenance)}</small></p>
    <div><p><strong>${p.teintes.length > 1 ? "Teinte" : "Couleur"} :</strong> <span id="nom-teinte" aria-live="polite"></span></p>${p.teintes.length > 1 ? `<div class="gouttes" role="group" aria-label="Teintes">${p.teintes.map((x, i) => `<button style="--p:${x.hex}" data-i="${i}" aria-label="${esc(x.nom)}"></button>`).join("")}</div>` : ""}${p.id === "teint-second" ? `<a href="nuancier.html">Vous hésitez ? Trouver ma teinte</a>` : ""}</div>
    <div class="achat">${p.stock ? `<span class="compteur"><button data-pas="-1" aria-label="Diminuer la quantité">−</button><output id="qte">1</output><button data-pas="1" aria-label="Augmenter la quantité">+</button></span><button class="bouton plein" id="ajout" data-ajout="${p.id}">Ajouter au panier</button>` : `<button class="bouton" disabled>Épuisé</button>`}<button class="rond fav" style="position:static" data-fav="${p.id}" aria-pressed="${Favoris.tous().includes(p.id)}" aria-label="Favori : ${esc(p.nom)}">${ico.coeur}</button></div>
    <div><details open><summary>Comment l'utiliser</summary><p>${esc(p.usage)}</p></details><details><summary>Composition</summary><p>${esc(p.compo)} Liste complète sur l'emballage. Faites un essai au creux du coude en cas de peau sensible.</p></details><details><summary>Livraison</summary><p>${B.livraison.map(l => `${esc(l.nom)} : ${l.prix ? prix(l.prix) : "gratuit"}, ${esc(l.delai)}.`).join("<br>")}</p></details></div></div></div>
    ${couleur ? `<section class="section" aria-labelledby="t-peau" style="padding-bottom:0"><div class="tete-section"><div><h2 id="t-peau">Sur votre peau</h2><p>La même teinte étalée sur quatre carnations. Le rendu à l'écran reste indicatif.</p></div></div></section><div class="peaux" id="peaux"></div>` : ""}
    <section class="section" aria-labelledby="t-suite"><div class="tete-section"><h2 id="t-suite">Va bien avec</h2></div><div class="grille">${[...PRODUITS.filter(x => x.id !== p.id && x.rayon === p.rayon), ...PRODUITS.filter(x => x.phare && x.rayon !== p.rayon)].slice(0, 4).map(x => carte(x)).join("")}</div></section>`;
  const choisir = (i, anime) => {
    t = i; const x = p.teintes[t]; teindre(x.hex, false); $("#nom-teinte").textContent = x.nom; if (!p.photo || !$("#visuel").innerHTML) $("#visuel").innerHTML = visuel(p, x.hex, true);
    const s = $(".scene"); s.classList.remove("change"); if (anime) { void s.offsetWidth; s.classList.add("change"); }
    $(".fond-trace").hidden = !!p.photo; if (!p.photo) $(".fond-trace").src = Matiere.trace(x.hex, p.fini, 900, 620);
    if ($(".teinte-vue")) { $(".teinte-vue img").src = Matiere.trace(x.hex, p.fini); $(".teinte-vue figcaption").textContent = x.nom; }
    $$(".fiche .gouttes button").forEach((b, j) => b.setAttribute("aria-pressed", j === t));
    if ($("#ajout")) $("#ajout").dataset.t = t;
    if (couleur) { const im = Matiere.trace(x.hex, p.fini); $("#peaux").innerHTML = [1, 4, 7, 10].map(k => TEINTS[k]).map(k => `<figure style="--p:${k.hex};--t:${Couleur.lum(k.hex) > .2 ? "#1a0610" : "#fff"}"><img src="${im}" alt="${esc(x.nom)} sur peau ${esc(k.nom.replace(/ \d/, ""))}"><figcaption>${k.nom.replace(/ \d/, "")}</figcaption></figure>`).join(""); }
    try { history.replaceState(null, "", `?id=${p.id}${t ? "&t=" + t : ""}`); } catch { /* ouverture directe du fichier */ }
  };
  z.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.i) choisir(+b.dataset.i, true);
    if (b.dataset.pas) { q = Math.max(1, Math.min(p.stock, q + +b.dataset.pas)); $("#qte").textContent = q; $("#ajout").dataset.q = q; }
  });
  choisir(t);
};
