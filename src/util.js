export const CATEGORIES = {mobilier:"Mobilier", table:"Table", lumiere:"Lumière", textile:"Textile", deco:"Déco", cuisine:"Cuisine", rangement:"Rangement"};
export const ZONES = {dakar:{label:"Dakar", fee:2000, delay:"sous 48 heures"}, regions:{label:"Régions", fee:4000, delay:"sous 3 à 5 jours"}};
export const FREE_FROM = 75000;
export const STATUS = {nouvelle:"Nouvelle", confirmee:"Confirmée", expediee:"Expédiée", livree:"Livrée", annulee:"Annulée"};
export const NEXT = {nouvelle:["confirmee","annulee"], confirmee:["expediee","annulee"], expediee:["livree","annulee"], livree:[], annulee:[]};
export const MAX_QTY = 20;

export const shippingFor = (subtotal, zone) => subtotal >= FREE_FROM ? 0 : ZONES[zone].fee;
export const money = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0F";
export const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const slugify = s => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
export const date = t => new Date(t).toLocaleDateString("fr-FR", {day:"numeric", month:"long", year:"numeric", timeZone:"Africa/Dakar"});
export const phoneKey = s => s.replace(/\D/g, "").slice(-9);
export const validPhone = s => /^\+?\d{9,15}$/.test(s.replace(/[\s.-]/g, ""));

// Panier : cookie "idxquantité.idxquantité"
export function parseCart(raw){
  const cart = new Map();
  for(const part of (raw || "").split(".").slice(0, 40)){
    const m = /^(\d{1,9})x(\d{1,2})$/.exec(part);
    if(m && +m[2] > 0) cart.set(+m[1], Math.min(+m[2], MAX_QTY));
  }
  return cart;
}
export const formatCart = cart => [...cart].map(([id, n]) => `${id}x${n}`).join(".");
