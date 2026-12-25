window.page = () => {
  const u = new URLSearchParams(location.search), sans = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const e = { rayon: RAYONS.some(r => r.id === u.get("rayon")) ? u.get("rayon") : "", couleur: u.get("couleur") || "", q: u.get("q") || "", tri: u.get("tri") || "", favoris: u.has("favoris") };
  const familles = [["rouge", "Rouges", "#C2142E"], ["rose", "Roses", "#D2568A"], ["orange", "Orangés", "#E2602B"], ["dore", "Dorés", "#DDA63A"], ["brun", "Bruns", "#74432B"], ["vert", "Verts", "#2F7F55"], ["bleu", "Bleus et violets", "#3A3F95"], ["noir", "Noirs", "#1D1620"]];
  const famille = hex => {
    const [r, g, b] = Couleur.rgb(hex).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m;
    if (M < .2) return "noir";
    let h = d ? (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0; const s = d / M;
    if (h >= 12 && h < 45 && (M < .74 || s < .6)) return "brun";
    if (h >= 325 && s > .8) return "rouge";
    if (h < 12 || h >= 344) return M > .7 && s < .65 ? "rose" : M < .45 && h < 12 ? "brun" : "rouge";
    return h < 24 ? "orange" : h < 62 ? "dore" : h < 175 ? "vert" : h < 296 ? "bleu" : M > .6 ? "rose" : "bleu";
  };
  $("#rayons").insertAdjacentHTML("beforeend", [{ id: "", nom: "Tout" }, ...RAYONS].map(r => `<label><input type="radio" name="rayon" value="${r.id}"><span>${r.nom}</span></label>`).join(""));
  $("#arc").innerHTML = familles.map(f => `<button style="--p:${f[2]}" data-f="${f[0]}" aria-label="${f[1]}" title="${f[1]}"></button>`).join("");
  $("#q").value = e.q; $("#tri").value = e.tri;
  function peindre() {
    const mots = sans(e.q).split(/\s+/).filter(Boolean), fav = Favoris.tous();
    let l = PRODUITS.filter(p => (!e.rayon || p.rayon === e.rayon) && (!e.favoris || fav.includes(p.id)) && mots.every(m => sans([p.nom, p.resume, p.texte, p.compo, RAYONS.find(r => r.id === p.rayon).nom, ...p.teintes.map(t => t.nom)].join(" ")).includes(m)))
      .map(p => { const t = e.couleur ? p.teintes.findIndex(x => famille(x.hex) === e.couleur) : p.id === "teint-second" ? 7 : 0; return { p, t }; }).filter(x => x.t >= 0);
    if (e.tri) l.sort((a, b) => (e.tri === "asc" ? 1 : -1) * (a.p.prix - b.p.prix)); else l.sort((a, b) => !!b.p.phare - !!a.p.phare);
    const r = RAYONS.find(x => x.id === e.rayon);
    $("#titre").textContent = e.favoris ? "Mes favoris" : r ? r.nom : "Toute la boutique"; document.title = `${$("#titre").textContent} | ${B.nom}`;
    $("#grille").innerHTML = l.map(x => carte(x.p, { t: x.t })).join("") || `<div class="vide" style="grid-column:1/-1">${dessin("pot", "#B9A4AE")}<p>${e.favoris && !fav.length ? "Vous n'avez pas encore de favori. Touchez le cœur d'un produit pour le garder ici." : "Aucun produit ne correspond à ces filtres."}</p></div>`;
    $("#compte").textContent = l.length ? `${l.length} produit${l.length > 1 ? "s" : ""}` : "";
    $("#raz").hidden = !(e.rayon || e.couleur || e.q || e.favoris);
    $$("#rayons input").forEach(i => i.checked = i.value === e.rayon); $$("#arc button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === e.couleur));
    const v = new URLSearchParams(); for (const k of ["rayon", "couleur", "q", "tri"]) if (e[k]) v.set(k, e[k]); if (e.favoris) v.set("favoris", 1);
    try { history.replaceState(null, "", location.pathname + (v.size ? "?" + v : "")); } catch { /* ouverture directe du fichier */ }
  }
  $("#rayons").onchange = x => { e.rayon = x.target.value; peindre(); };
  $("#arc").onclick = x => { const f = x.target.dataset.f; if (f) { e.couleur = e.couleur === f ? "" : f; const c = familles.find(y => y[0] === f)[2]; if (e.couleur) teindre(c); peindre(); } };
  $("#q").oninput = x => { e.q = x.target.value; peindre(); };
  $("#tri").onchange = x => { e.tri = x.target.value; peindre(); };
  $("#raz").onclick = () => { Object.assign(e, { rayon: "", couleur: "", q: "", favoris: false }); $("#q").value = ""; peindre(); };
  peindre(); if (u.has("chercher")) $("#q").focus();
};
