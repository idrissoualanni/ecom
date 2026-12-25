/* Socle commun : en-tête, pied de page, envies gardées pour la réservation. */
const R = window.RESTO, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const prix = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u202f") + "\u00a0" + R.devise;
const PLATS = CARTE.flatMap(s => s.plats), plat = id => PLATS.find(p => p.id === id);
const image = (p, petit) => p.assiette ? `<img class="ronde" src="img/a-${p.assiette}${petit ? "-s" : ""}.webp" alt="" loading="lazy">` : `<img src="img/p-${p.photo}${petit ? "-s" : ""}.webp" alt="" loading="lazy">`;
const Envies = {
  tout() { try { return JSON.parse(localStorage.getItem("envies") || "[]").filter(plat); } catch { return []; } },
  basculer(id) { const e = this.tout(), i = e.indexOf(id); i < 0 ? e.push(id) : e.splice(i, 1); try { localStorage.setItem("envies", JSON.stringify(e)); } catch { /* navigation privée */ } peindreEnvies(); return i < 0; }
};
const bouton = p => `<button class="envie" data-envie="${p.id}" data-nom="${esc(p.nom)}"></button>`;
function peindreEnvies() {
  const e = Envies.tout();
  $$("[data-envie]").forEach(b => { const o = e.includes(b.dataset.envie); b.setAttribute("aria-pressed", o); b.setAttribute("aria-label", `${o ? "Retirer de" : "Ajouter à"} mes envies : ${b.dataset.nom}`); b.textContent = o ? "Dans mes envies" : "J'en veux"; });
  $$("[data-nb]").forEach(n => n.textContent = e.length ? ` (${e.length})` : "");
  document.dispatchEvent(new Event("envies"));
}
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"], MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], MOIS_COURTS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const heure = h => h.replace(":", " h ").replace(/ 00$/, "");
function coque() {
  const ici = (location.pathname.split("/").pop() || "index").replace(".html", ""), li = (h, t) => `<a href="${h}.html" ${ici === h ? 'aria-current="page"' : ""}>${t}</a>`;
  const ouvert = JOURS.map((j, i) => i).filter(i => !R.fermeture.includes(i)), horaires = R.services.map(s => `${s.nom} de ${heure(s.heures[0])} à ${heure(s.heures.at(-1))}`).join("<br>");
  document.body.insertAdjacentHTML("afterbegin", `<a class="saut" href="#contenu">Aller au contenu</a>${R.whatsapp ? "" : `<p class="demo">Site de démonstration : carte et prix d'exemple, aucune réservation n'est envoyée.</p>`}
  <header class="tete"><a class="logo" href="index.html" aria-label="${esc(R.nom)}, accueil">${esc(R.nom)}</a><nav aria-label="Principale">${li("carte", "La carte")}<a class="bouton citron" href="reserver.html" ${ici === "reserver" ? 'aria-current="page"' : ""}><span>Réserver<b data-nb></b></span></a></nav></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer class="pied"><p class="pied-nom">${esc(R.nom)}</p><div><h2>Nous trouver</h2><p>${esc(R.adresse)}<br>${esc(R.ville)}</p></div><div><h2>Horaires</h2><p>${horaires}</p><p>${R.fermeture.length ? `Fermé le ${R.fermeture.map(i => JOURS[i]).join(" et le ")}` : "Ouvert tous les jours"}</p></div><div><h2>Venir</h2><p><a href="carte.html">Lire la carte</a><br><a href="reserver.html">Réserver une table</a>${R.whatsapp ? `<br><a href="https://wa.me/${esc(R.whatsapp)}" target="_blank" rel="noopener">Écrire sur WhatsApp</a>` : ""}</p></div></footer><div id="avis" role="status"></div>`);
}
let minut;
function dire(t) { const a = $("#avis"); a.textContent = t; a.classList.add("vu"); clearTimeout(minut); minut = setTimeout(() => a.classList.remove("vu"), 2600); }
document.addEventListener("click", e => { const b = e.target.closest("[data-envie]"); if (b) dire(Envies.basculer(b.dataset.envie) ? `${b.dataset.nom} : noté pour votre réservation.` : `${b.dataset.nom} : retiré.`); });
document.addEventListener("DOMContentLoaded", () => { coque(); window.page?.(); peindreEnvies(); });
