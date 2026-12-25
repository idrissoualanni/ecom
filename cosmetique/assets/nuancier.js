window.page = () => {
  const n = new URLSearchParams(location.search).get("ton"), dep = n !== null && TEINTS[+n];
  if (dep) { $("#prof").value = dep.p; $(`#ton [value=${dep.s}]`).checked = true; }
  const regle = { froid: [[1, "Bissap"], [2, "Bougainvillier"], [6, "Prune"]], neutre: [[0, "Piment"], [1, "Bissap"], [4, "Rose thé"]], chaud: [[0, "Piment"], [3, "Mangue mûre"], [5, "Cacao"]] };
  const joues = { froid: 1, neutre: 0, chaud: 2 }; let cle = "";
  const maj = () => {
    const v = +$("#prof").value, s = $("#ton :checked").value, i = Math.round(v), T = TEINTS.find(x => x.p === i && x.s === s), k = T.nom;
    const bas = Math.floor(v), haut = Math.min(3, bas + 1), f = p => TEINTS.find(x => x.p === p && x.s === s).hex;
    const a = $("#accord").style; a.setProperty("--peau", Couleur.mix(f(bas), f(haut), v - bas));
    $("#prof").setAttribute("aria-valuetext", k);
    if (k === cle) return; cle = k;
    const idx = TEINTS.indexOf(T); a.setProperty("--t", Couleur.lum(T.hex) > .2 ? "#1a0610" : "#fff");
    const r = produit("rouge-velours");
    $("#peau").innerHTML = `<div><p>Votre Second Teint</p><p class="grand">${T.nom}</p></div><div><p style="margin-bottom:.8rem">Trois rouges à lèvres qui ressortent sur cette peau. Touchez pour ajouter.</p><div class="traces">${regle[s].map(([j, nom]) => `<button data-ajout="rouge-velours" data-t="${j}" aria-label="Ajouter Rouge Velours, ${nom}"><img src="${Matiere.trace(r.teintes[j].hex, "satin")}" alt=""><span>${nom}</span></button>`).join("")}</div></div><button class="bouton" data-ajout="teint-second" data-t="${idx}">Ajouter ${T.nom}, ${prix(produit("teint-second").prix)}</button>`;
    $("#assortis").innerHTML = carte(produit("teint-second"), { t: idx }) + carte(produit("poudre-libre"), { t: i }) + carte(produit("joues-vives"), { t: i === 3 && s === "froid" ? 3 : joues[s] }) + carte(produit("eclat-soir"), { t: i > 1 ? 1 : 0 });
    const c = $("#assortis .pastilles"); if (idx > 6 && c) $$("button", c).forEach(b => b.setAttribute("aria-pressed", false));
  };
  $("#prof").oninput = maj; $("#ton").onchange = maj; maj();
};
