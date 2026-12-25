window.page = () => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches, rouge = produit("rouge-velours");
  let modele = "awa", t = Math.max(0, rouge.teintes.findIndex(x => x.hex === lire("teinte", "")));

  /* Vitrine : les produits d'abord */
  $("#volets").innerHTML = [["rouge-velours", 0], ["serum-bissap", 0], ["cils-tama", 0], ["poudre-libre", 2], ["eau-thiouraye", 0]].map(([id, n], i) => {
    const p = produit(id);
    return `<article class="volet"><a href="produit.html?id=${id}" tabindex="-1" aria-hidden="true"><img src="${esc(p.photo)}" alt="" ${i ? "" : 'fetchpriority="high"'}></a><div class="etiquette"><h2><a href="produit.html?id=${id}">${esc(p.nom)}</a></h2><strong>${prix(p.prix)}</strong><button class="ajout-rond" data-ajout="${id}" data-t="${n}" aria-label="Ajouter ${esc(p.nom)} au panier">+</button></div></article>`;
  }).join("");

  /* Essayage */
  $("#rouges").innerHTML = rouge.teintes.map((x, i) => {
    const c = Couleur, u = "r" + i;
    return `<button role="radio" data-i="${i}" aria-label="${esc(x.nom)}"><svg viewBox="0 0 64 150" aria-hidden="true"><defs><linearGradient id="${u}"><stop offset="0" stop-color="${c.fonce(x.hex, .5)}"/><stop offset=".22" stop-color="${c.clair(x.hex, .5)}"/><stop offset=".36" stop-color="${x.hex}"/><stop offset=".75" stop-color="${x.hex}"/><stop offset="1" stop-color="${c.fonce(x.hex, .5)}"/></linearGradient><linearGradient id="${u}m"><stop offset="0" stop-color="#6d5a66"/><stop offset=".25" stop-color="#fffafd"/><stop offset=".5" stop-color="#b9a7b3"/><stop offset=".85" stop-color="#e6dae1"/><stop offset="1" stop-color="#6d5a66"/></linearGradient><linearGradient id="${u}l"><stop offset="0" stop-color="#14050c"/><stop offset=".22" stop-color="#8a5a70"/><stop offset=".36" stop-color="#2b0d1b"/><stop offset="1" stop-color="#14050c"/></linearGradient><clipPath id="${u}c"><path d="M0 0H64V92H0Z"/></clipPath></defs>
    <g clip-path="url(#${u}c)"><g class="balle"><path d="M14 110V48C14 27 32 10 50 5V110Z" fill="url(#${u})"/><path d="M14 50C14 27 32 10 50 5 51 28 36 48 14 50Z" fill="${c.clair(x.hex, .28)}"/></g></g><path d="M9 88H55V118H9Z" fill="url(#${u}m)"/><path d="M3 112H61V150H3Z" fill="url(#${u}l)"/></svg></button>`;
  }).join("");
  const essai = (n, garder) => {
    t = n; const x = rouge.teintes[t]; teindre(x.hex, garder); Essayage($("#levres"), modele, x.hex, rouge.fini);
    $$("#rouges button").forEach((b, i) => { b.setAttribute("aria-checked", i === t); b.tabIndex = i === t ? 0 : -1; });
    $("#essai-ajout").textContent = `Ajouter ${x.nom}, ${prix(rouge.prix)}`; $("#essai-ajout").dataset.ajout = rouge.id; $("#essai-ajout").dataset.t = t;
  };
  $("#rouges").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { essai(+b.dataset.i, true); peindre(rouge.teintes[t].hex); } });
  $("#rouges").addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); essai((t + d + rouge.teintes.length) % rouge.teintes.length, true); $$("#rouges button")[t].focus(); });
  $(".modeles").addEventListener("click", e => {
    const m = e.target.dataset.modele; if (!m || m === modele) return; modele = m;
    $$(".modeles button").forEach(b => b.setAttribute("aria-pressed", b.dataset.modele === m));
    const im = $("#photo img"); $("#levres").style.visibility = "hidden";
    im.srcset = `img/portrait-${m}-s.webp 760w, img/portrait-${m}.webp 1400w`; im.src = `img/portrait-${m}.webp`;
    im.alt = m === "awa" ? "Portrait d’une femme noire, le visage posé sur la main" : "Portrait rapproché d’une femme noire, les yeux baissés";
    im.decode().catch(() => {}).then(() => { $("#photo").className = "photo " + m; $("#levres").style.visibility = ""; essai(t, false); });
  });
  essai(t, false);

  /* Rayons */
  $("#etagere").innerHTML = RAYONS.map(r => { const n = PRODUITS.filter(p => p.rayon === r.id).length; return `<a href="boutique.html?rayon=${r.id}"><img src="img/p-${r.photo}.webp" alt="" loading="lazy"><span>${r.nom}<br><small>${n} produits</small></span></a>`; }).join("");

  /* Matière */
  const c = $("#toile"), T = new Matiere.Toile(c, 10, 10); let hex = rouge.teintes[t].hex, anim, vide = true;
  const couleurs = [...rouge.teintes.slice(0, 5).map(x => x.hex), "#B8622F", "#28327D"];
  $("#gouttes").innerHTML = couleurs.map(h => { const x = rouge.teintes.find(y => y.hex === h); return `<button style="--p:${h}" data-h="${h}" aria-label="${x ? esc(x.nom) : h === "#28327D" ? "Indigo" : "Cuivre"}"></button>`; }).join("");
  function peindre(h) { hex = h; $$("#gouttes button").forEach(b => b.setAttribute("aria-pressed", b.dataset.h === h)); }
  const echelle = () => Math.min(1.25, devicePixelRatio || 1);
  function demo() {
    cancelAnimationFrame(anim); T.efface(); vide = false;
    const W = T.w, H = T.h, ch = $$("#gouttes button").map(b => b.dataset.h), i0 = Math.max(0, ch.indexOf(hex)), L = Math.min(H * .25, W * .24);
    const traits = [[.05, .2, .72], [.15, .5, .72], [.03, .8, .7]].map((p, i) => [ch[(i0 + i) % ch.length], ...p]);
    let k = 0, i = 0; const pas = () => {
      if (!i) T.pinceau(traits[k][0], L);
      const [, x, y, w] = traits[k], bloc = calme ? 80 : 4;
      for (let j = 0; j < bloc && i <= 80; j++, i++) { const s = i / 80; T.vers(...Matiere.tilde(s, W * x, H * y, W * w, H * .055), .75 + .25 * Math.sin(Math.PI * Math.min(1, s * 1.6 + .1))); }
      if (i > 80) { T.fin(); i = 0; k++; }
      T.rendu(); if (k < traits.length) calme ? pas() : anim = requestAnimationFrame(pas);
    }; pas();
  }
  let larg = 0;
  new ResizeObserver(() => { const r = c.parentElement.getBoundingClientRect(), w = Math.round(r.width * echelle()), h = Math.round(r.height * echelle()); if (Math.abs(w - larg) < 4) return; const avant = larg; larg = w; T.taille(w, h); if (avant) demo(); }).observe(c.parentElement);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); demo(); } }, { threshold: .25 }).observe(c);
  let prevu = false; const rendre = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; T.rendu(); }); } };
  const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * T.w, (e.clientY - r.top) / r.height * T.h]; };
  let trace = false;
  c.addEventListener("pointerdown", e => { cancelAnimationFrame(anim); trace = true; c.setPointerCapture(e.pointerId); T.pinceau(hex, Math.min(T.h * .2, T.w * .2)); T.vers(...pos(e)); });
  c.addEventListener("pointermove", e => { const [x, y] = pos(e); if (trace) (e.getCoalescedEvents?.() || [e]).forEach(k => T.vers(...pos(k))); else if (e.pointerType === "mouse") T.lum = [x / T.w, y / T.h]; else return; rendre(); });
  ["pointerup", "pointercancel"].forEach(n => c.addEventListener(n, () => { if (trace) T.fin(); trace = false; }));
  $("#gouttes").addEventListener("click", e => { const h = e.target.dataset.h; if (h) { peindre(h); demo(); } });
  $("#finis").addEventListener("change", e => { T.fini = e.target.value; rendre(); });
  $("#efface").onclick = () => { cancelAnimationFrame(anim); T.efface(); };
  peindre(hex);

  /* Sélections */
  const choix = [["rouge-velours", 1], ["joues-vives", 1], ["serum-bissap", 0], ["laque-pirogue", 1], ["eau-frangipane", 0], ["creme-karite", 0], ["palette-marche", 0], ["teint-second", 7]];
  $("#phares").innerHTML = choix.map(([id, n], i) => carte(produit(id), { t: n, classe: i ? "" : "grande" })).join("");
  $("#colonnes").innerHTML = TEINTS.map((x, i) => `<a href="nuancier.html?ton=${i}" style="--p:${x.hex};--t:${Couleur.lum(x.hex) > .2 ? "#1a0610" : "#fff"}"><span>${x.nom}</span></a>`).join("");
  const lot = (bouton, ids, texte) => { bouton.textContent = `${texte}, ${prix(ids.reduce((s, [id]) => s + produit(id).prix, 0))}`; bouton.onclick = () => { if (ids.map(([id, n]) => Panier.ajouter(id, n)).some(Boolean)) $("#panier").showModal(); }; };
  const soir = [["gelee-nettoyante", 0, "Nettoyer"], ["serum-bissap", 0, "Hydrater"], ["creme-karite", 0, "Nourrir"]];
  $("#rituel").innerHTML = soir.map(([id, , g]) => { const p = produit(id); return `<li>${visuel(p)}<div><h3>${g}</h3><p><a href="produit.html?id=${id}">${esc(p.nom)}</a>. ${esc(p.usage)}</p></div></li>`; }).join("");
  lot($("#rituel-ajout"), soir, "Ajouter les trois");
  const rougeP = [["rouge-velours", 0], ["joues-vives", 0], ["laque-pirogue", 4]];
  $("#look").innerHTML = rougeP.map(([id, n]) => { const p = produit(id); return `<li>${visuel(p, p.teintes[n].hex)}<a href="produit.html?id=${id}&t=${n}"><strong>${esc(p.nom)}</strong>${esc(p.teintes[n].nom)}</a><b>${prix(p.prix)}</b></li>`; }).join("");
  lot($("#look-ajout"), rougeP, "Ajouter le look");
};
