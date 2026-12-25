window.page = () => {
  $("#carte").innerHTML = CARTE.map((s, i) => `<section aria-labelledby="s${i}"><h2 id="s${i}">${esc(s.titre)}</h2><ul>${s.plats.map(p => `<li data-plat="${p.id}">${image(p, true)}<div><h3>${esc(p.nom)}</h3><p>${esc(p.texte)}</p></div><strong>${prix(p.prix)}</strong>${bouton(p)}</li>`).join("")}</ul></section>`).join("");
  const vue = $("#vue"); let id;
  const montrer = n => { if (n === id) return; id = n; const p = plat(n); vue.className = p.assiette ? "vue ronde" : "vue"; vue.innerHTML = `<img src="img/${p.assiette ? "a-" + p.assiette : "p-" + p.photo}.webp" alt=""><p>${esc(p.nom)}</p>`; $$("[data-plat]").forEach(l => l.classList.toggle("vu", l.dataset.plat === n)); };
  ["pointerover", "focusin"].forEach(t => $("#carte").addEventListener(t, e => { const l = e.target.closest("[data-plat]"); if (l) montrer(l.dataset.plat); }));
  montrer("agneau");
};
