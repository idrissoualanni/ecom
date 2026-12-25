window.page = () => {
  const z = $("#commande"); let zone = 0, fini = false;
  const frais = () => { const f = B.livraison[zone].prix; return B.livraisonOfferteDes && Panier.total() >= B.livraisonOfferteDes ? 0 : f; };
  if (!Panier.nombre()) {
    z.innerHTML = `<div><h1>Livraison et paiement</h1><p>Votre panier est vide pour l'instant. Voici comment se passe une commande : vous choisissez vos produits, vous indiquez votre quartier, et vous payez à la réception.</p><div class="zones" style="margin:2rem 0">${B.livraison.map(l => `<label style="cursor:default"><span></span><span>${esc(l.nom)}<small>${esc(l.delai)}</small></span><strong>${l.prix ? prix(l.prix) : "Gratuit"}</strong></label>`).join("")}</div>${B.livraisonOfferteDes ? `<p style="margin-bottom:2rem">Livraison offerte dès ${prix(B.livraisonOfferteDes)} d'achat.</p>` : ""}<a class="bouton plein" href="boutique.html">Voir la boutique</a></div><figure class="commande-photo"><img src="img/look-foulard.webp" alt="Femme noire au foulard rouge, fard et lèvres rouges, les yeux fermés"></figure>`; return;
  }
  z.innerHTML = `<div><h1>Votre commande</h1><form novalidate>
    <div class="deux"><label class="champ"><span>Nom complet</span><input name="nom" autocomplete="name" maxlength="80" aria-describedby="e-nom"><em id="e-nom"></em></label><label class="champ"><span>Téléphone</span><input name="tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="77 000 00 00" aria-describedby="e-tel"><em id="e-tel"></em></label></div>
    <fieldset class="zones"><legend>Livraison</legend>${B.livraison.map((l, i) => `<label><input type="radio" name="zone" value="${i}" ${i ? "" : "checked"}><span>${esc(l.nom)}<small>${esc(l.delai)}</small></span><strong>${l.prix ? prix(l.prix) : "Gratuit"}</strong></label>`).join("")}</fieldset>
    <label class="champ" id="c-adresse"><span>Quartier et repère</span><input name="adresse" autocomplete="street-address" maxlength="160" placeholder="Mermoz, en face de la pharmacie" aria-describedby="e-adresse"><em id="e-adresse"></em></label>
    <label class="champ"><span>Un mot pour nous (facultatif)</span><textarea name="note" rows="3" maxlength="400"></textarea></label>
    <p>Vous payez à la réception, en espèces ou par mobile money.</p><button class="bouton plein">${B.whatsapp ? "Envoyer sur WhatsApp" : "Préparer la commande"}</button></form></div><aside class="recap" id="recap" aria-label="Récapitulatif"></aside>`;
  const recap = () => {
    if (fini) return; if (!Panier.nombre()) return location.reload();
    const f = frais();
    $("#recap").innerHTML = `<h2>Récapitulatif</h2><ul class="lignes">${Panier.lignes().map((x, i) => { const p = produit(x.id), t = p.teintes[x.t]; return `<li style="--c:${t.hex}"><span class="vignette">${visuel(p, t.hex)}</span><div><strong>${esc(p.nom)}</strong><span>${esc(t.nom)}</span>${compteur(x.q, i, p.nom)}</div><b>${prix(p.prix * x.q)}</b></li>`; }).join("")}</ul><dl><dt>Sous-total</dt><dd>${prix(Panier.total())}</dd><dt>Livraison</dt><dd>${f ? prix(f) : "Gratuite"}</dd><dt class="grand-total">Total</dt><dd class="grand-total" id="total">${prix(Panier.total() + f)}</dd></dl>`;
  };
  const F = $("form", z), err = (n, m) => { $("#e-" + n).textContent = m; F.elements[n].setAttribute("aria-invalid", !!m); return !m; };
  F.addEventListener("change", e => { if (e.target.name === "zone") { zone = +e.target.value; $("#c-adresse").hidden = !B.livraison[zone].prix; recap(); } });
  F.addEventListener("input", e => { if (e.target.getAttribute("aria-invalid") === "true") err(e.target.name, ""); });
  F.addEventListener("submit", async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(F)), retrait = !B.livraison[zone].prix, chiffres = d.tel.replace(/\D/g, "");
    const ok = [err("nom", d.nom.trim().length > 1 ? "" : "Indiquez votre nom."), err("tel", chiffres.length >= 9 && chiffres.length <= 15 ? "" : "Indiquez un numéro joignable, 9 chiffres au moins."), err("adresse", retrait || d.adresse.trim().length > 3 ? "" : "Indiquez votre quartier et un repère pour le livreur.")];
    if (ok.includes(false)) { $("[aria-invalid=true]", F).focus(); return; }
    const f = frais(), msg = [`Bonjour ${B.nom}, je souhaite commander :`, "", ...Panier.lignes().map(x => { const p = produit(x.id); return `• ${x.q} × ${p.nom} (${p.teintes[x.t].nom}) : ${prix(p.prix * x.q)}`; }), "", `Livraison : ${B.livraison[zone].nom}, ${f ? prix(f) : "gratuite"}`, `Total : ${prix(Panier.total() + f)}`, "", `Nom : ${d.nom.trim()}`, `Téléphone : ${d.tel.trim()}`, ...(retrait ? [] : [`Adresse : ${d.adresse.trim()}`]), ...(d.note.trim() ? [`Note : ${d.note.trim()}`] : [])].join("\n").replace(/[\u202f\u00a0]/g, " ");
    const lien = `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(msg)}`; if (B.whatsapp) open(lien, "_blank", "noopener");
    fini = true;
    z.innerHTML = `<div><h1 tabindex="-1">${B.whatsapp ? "Il reste à appuyer sur Envoyer" : "Commande prête"}</h1><p>${B.whatsapp ? "WhatsApp s'est ouvert avec votre commande déjà écrite. Elle nous parvient quand vous envoyez le message." : "Cette boutique est en démonstration : rien n'a été envoyé. Voici le message que la boutique recevrait sur WhatsApp."}</p><pre class="message">${esc(msg)}</pre><div class="actions">${B.whatsapp ? `<a class="bouton plein" href="${esc(lien)}" target="_blank" rel="noopener">Rouvrir WhatsApp</a>` : ""}<button class="bouton" id="copie">Copier le message</button><button class="bouton" id="vider">Vider le panier</button></div></div>`;
    $("h1", z).focus(); scrollTo(0, 0);
    $("#copie").onclick = () => navigator.clipboard.writeText(msg).then(() => dire("Message copié."), () => dire("Copie impossible : sélectionnez le texte."));
    $("#vider").onclick = () => { Panier.poser([]); location.href = "boutique.html"; };
  });
  document.addEventListener("panier", recap); recap();
};
