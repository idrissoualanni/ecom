window.page = () => {
  const F = $("#resa"), q = new URLSearchParams(location.search), iso = d => d.toISOString().slice(0, 10);
  // Dakar vit à l'heure UTC toute l'année : on raisonne en UTC, quel que soit l'appareil.
  const mnt = new Date(), jours = Array.from({ length: R.joursAffiches }, (_, i) => new Date(Date.UTC(mnt.getUTCFullYear(), mnt.getUTCMonth(), mnt.getUTCDate() + i)));
  const passee = (j, h) => j === iso(mnt) && h <= new Date(mnt.getTime() + 36e5).toISOString().slice(11, 16);
  const heures = R.services.flatMap(s => s.heures), libre = d => !R.fermeture.includes(d.getUTCDay()) && heures.some(h => !passee(iso(d), h));
  const long = j => { const d = new Date(j + "T00:00Z"); return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
  const e = { n: Math.min(R.couvertsMax, Math.max(1, parseInt(q.get("n")) || 2)), jour: "", h: "" }, voulu = jours.find(d => iso(d) === q.get("jour") && libre(d)); e.jour = iso(voulu || jours.find(libre));
  const radios = (nom, l) => l.map(x => `<label><input type="radio" name="${nom}" value="${x.v}" ${x.off ? "disabled" : ""} ${x.on ? "checked" : ""}><span>${x.t}</span></label>`).join("");
  $("#couverts").innerHTML = radios("n", Array.from({ length: R.couvertsMax }, (_, i) => ({ v: i + 1, t: i + 1, on: i + 1 === e.n })));
  $("#jours").innerHTML = radios("jour", jours.map(d => ({ v: iso(d), t: `<small>${JOURS[d.getUTCDay()].slice(0, 3)}.</small>${d.getUTCDate()}<small>${MOIS_COURTS[d.getUTCMonth()]}</small>`, off: !libre(d), on: iso(d) === e.jour })));
  const peindreHeures = () => { if (e.h && passee(e.jour, e.h)) e.h = ""; $("#heures").innerHTML = R.services.map(s => `<div><p>${esc(s.nom)}</p><div class="choix">${radios("h", s.heures.map(h => ({ v: h, t: heure(h), off: passee(e.jour, h), on: h === e.h })))}</div></div>`).join(""); };
  const recap = () => {
    const v = Envies.tout().map(plat);
    $("#recap").innerHTML = `<h2>Votre table</h2><p class="gros">${e.n} personne${e.n > 1 ? "s" : ""}<br>${long(e.jour)}<br>${e.h ? "à " + heure(e.h) : "heure à choisir"}</p>${v.length ? `<h3>Vos envies</h3><ul>${v.map(p => `<li>${image(p, true)}<span>${esc(p.nom)}</span><button type="button" data-envie="${p.id}" data-nom="${esc(p.nom)}" class="retire"></button></li>`).join("")}</ul><p>Une indication pour la cuisine : vous commanderez à table.</p>` : `<p>Un plat vous tente ? Choisissez-le sur <a href="carte.html">la carte</a>, la cuisine sera prévenue.</p>`}`;
    $$(".retire").forEach(b => { b.textContent = "×"; b.setAttribute("aria-label", "Retirer " + b.dataset.nom); });
  };
  const err = (n, m) => { $("#e-" + n).textContent = m; const c = F.elements[n]; if (c.setAttribute) c.setAttribute("aria-invalid", !!m); return !m; };
  F.addEventListener("change", x => { const { name, value } = x.target; if (!["n", "jour", "h"].includes(name)) return; if (name === "n") e.n = +value; if (name === "jour") { e.jour = value; peindreHeures(); } if (name === "h") { e.h = value; err("h", ""); } recap(); });
  F.addEventListener("input", x => { if (x.target.getAttribute("aria-invalid") === "true") err(x.target.name, ""); });
  F.addEventListener("submit", x => {
    x.preventDefault(); const nom = F.elements.nom.value.trim(), tel = F.elements.tel.value.trim(), c = tel.replace(/\D/g, ""), note = F.elements.note.value.trim();
    if (e.h && passee(e.jour, e.h)) e.h = "";
    const ok = [err("h", e.h ? "" : "Choisissez une heure."), err("nom", nom.length > 1 ? "" : "Indiquez votre nom."), err("tel", c.length >= 9 && c.length <= 15 ? "" : "Indiquez un numéro joignable, 9 chiffres au moins.")];
    if (ok.includes(false)) { (ok[0] ? $("[aria-invalid=true]", F) : $("#heures input:not(:disabled)")).focus(); return; }
    const v = Envies.tout().map(plat), msg = [`Bonjour ${R.nom}, je souhaite réserver une table.`, "", `Le ${long(e.jour)} à ${heure(e.h)}`, `Pour ${e.n} personne${e.n > 1 ? "s" : ""}`, `Au nom de ${nom}, ${tel}`, ...(v.length ? ["", "Nos envies : " + v.map(p => p.nom).join(", ")] : []), ...(note ? ["", "À savoir : " + note] : [])].join("\n");
    const lien = `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(msg)}`; if (R.whatsapp) open(lien, "_blank", "noopener");
    $("#contenu").innerHTML = `<div class="fini"><h1 tabindex="-1">${R.whatsapp ? "Il reste à appuyer sur Envoyer" : "Demande prête"}</h1><p>${R.whatsapp ? "WhatsApp s'est ouvert avec votre demande. La table est réservée quand nous vous répondons." : "Ce site est en démonstration : rien n'a été envoyé. Voici le message que le restaurant recevrait sur WhatsApp."}</p><pre>${esc(msg)}</pre><div class="ligne">${R.whatsapp ? `<a class="bouton citron" href="${esc(lien)}" target="_blank" rel="noopener">Rouvrir WhatsApp</a>` : ""}<button class="bouton" id="copie">Copier le message</button><a class="bouton" href="index.html">Revenir à l'accueil</a></div></div>`;
    scrollTo(0, 0); $("h1").focus(); $("#copie").onclick = () => navigator.clipboard.writeText(msg).then(() => dire("Message copié."), () => dire("Copie impossible : sélectionnez le texte."));
  });
  document.addEventListener("envies", () => { if ($("#recap")) recap(); });
  peindreHeures();
};
