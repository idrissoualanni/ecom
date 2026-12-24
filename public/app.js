"use strict";
document.documentElement.classList.add("js");
const toast = document.getElementById("toast"); let timer;
function say(msg, link){
  toast.textContent = msg;
  if(link){ const a = document.createElement("a"); a.href = "/panier"; a.textContent = "Voir le panier"; toast.append(" ", a); }
  toast.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove("on"), 4000);
}
document.addEventListener("submit", async e => {
  const f = e.target;
  if(f.matches("[data-once]")){ const b = f.querySelector("button.wide"); setTimeout(() => { b.disabled = true; b.textContent = "Envoi en cours"; }); return; }
  if(!f.matches("[data-add]")) return;
  e.preventDefault();
  const b = f.querySelector("button"); b.disabled = true;
  try{
    const r = await fetch(f.action, {method:"POST", body:new URLSearchParams(new FormData(f)), headers:{"X-Requested-With":"fetch"}}), d = await r.json();
    if(d.count){ const n = document.getElementById("count"); n.textContent = d.count; n.hidden = false; n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop"); }
    say(d.message, r.ok);
  }catch{ say("Connexion interrompue. Réessayez."); }
  b.disabled = false;
});
document.addEventListener("change", async e => {
  const auto = e.target.closest("[data-auto]");
  if(auto){
    if(auto.method === "get") for(const i of auto.elements) if(i.name && !i.value) i.disabled = true;
    auto.requestSubmit(); return;
  }
  if(e.target.dataset.total){ document.getElementById("ship").textContent = e.target.dataset.ship; document.getElementById("sumtotal").textContent = e.target.dataset.total; }
  if(e.target.name === "photo" && e.target.files[0]){
    // Réduit la photo dans le navigateur avant l'envoi.
    const input = e.target, img = document.getElementById("preview");
    try{
      const bmp = await createImageBitmap(input.files[0]), k = Math.min(1, 1100 / Math.max(bmp.width, bmp.height)), cv = document.createElement("canvas");
      cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bmp, 0, 0, cv.width, cv.height);
      const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .82)), dt = new DataTransfer();
      dt.items.add(new File([blob], "photo.jpg", {type:"image/jpeg"})); input.files = dt.files;
      img.src = URL.createObjectURL(blob); img.hidden = false;
    }catch{ say("Cette image ne peut pas être lue. Choisissez un JPEG, un PNG ou un WebP."); input.value = ""; }
  }
});
// Au retour arrière, le navigateur peut restaurer une page figée : on la recharge.
addEventListener("pageshow", e => { if(e.persisted) location.reload(); });
