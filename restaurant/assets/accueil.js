window.page = () => {
  /* La table tournante */
  const T = PLATS.filter(p => p.assiette), pas = 360 / T.length, roue = $("#roue"); let k = 0;
  roue.innerHTML = T.map((p, i) => `<div class="place" style="--a:${i * pas}deg"><img src="img/a-${p.assiette}.webp" alt="" draggable="false" ${i ? "" : 'fetchpriority="high"'}></div>`).join("");
  const mod = n => ((n % T.length) + T.length) % T.length;
  const tourner = (n, dit = true) => {
    k = n; roue.style.setProperty("--r", `${-k * pas}deg`); const p = T[mod(k)];
    $("#plat-actif").innerHTML = `<h2>${esc(p.nom)}</h2><p>${esc(p.texte)}</p><div class="ligne"><strong>${prix(p.prix)}</strong>${bouton(p)}</div>`;
    $$(".place").forEach((e, i) => e.classList.toggle("active", i === mod(k)));
    if (dit) peindreEnvies();
  };
  $("#avant").onclick = () => tourner(k - 1); $("#apres").onclick = () => tourner(k + 1);
  const zone = $(".table"); let d = null;
  zone.addEventListener("pointerdown", e => { if (e.button || e.target.closest("button, a")) return; d = { x: e.clientX, y: e.clientY, a: 0 }; zone.setPointerCapture(e.pointerId); });
  zone.addEventListener("pointermove", e => {
    if (!d) return; const bas = matchMedia("(max-width: 860px)").matches, v = bas ? e.clientX - d.x : d.y - e.clientY;
    d.a = v / $(".place").offsetWidth * 51; roue.classList.add("tenue"); roue.style.setProperty("--r", `${-k * pas + d.a}deg`);
  });
  const lache = () => { if (!d) return; const a = d.a; d = null; roue.classList.remove("tenue"); tourner(k - (Math.abs(a) > 7 ? Math.sign(a) * Math.max(1, Math.round(Math.abs(a) / pas)) : 0)); };
  zone.addEventListener("pointerup", lache); zone.addEventListener("pointercancel", lache);
  tourner(0, false);

  $("#nb-plats").textContent = PLATS.length;
  $("#passe").innerHTML = ["homard", "thiof", "saint-jacques", "riz", "huitres", "meringue", "bissap"].map(plat).map(p => `<li><img src="img/p-${p.photo}.webp" alt="" loading="lazy"><h3>${esc(p.nom)}</h3><p>${esc(p.texte)}</p><div class="ligne"><strong>${prix(p.prix)}</strong>${bouton(p)}</div></li>`).join("");
  const M = MENU_SOIR; $("#t-menu").textContent = M.nom; $("#menu-prix").textContent = `${M.plats.length} services, ${prix(M.prix)} par personne`;
  $("#menu").innerHTML = M.plats.map(plat).map(p => `<li>${image(p, true)}<div><h3>${esc(p.nom)}</h3><p>${esc(p.texte)}</p></div></li>`).join("");
};
