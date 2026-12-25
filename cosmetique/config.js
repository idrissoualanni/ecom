/* ------------------------------------------------------------------
   RÉGLAGES DE LA BOUTIQUE
   Tout ce qui change d'une boutique à l'autre est ici.
   ------------------------------------------------------------------ */
window.BOUTIQUE = {
  nom: "Sañse",
  phrase: "Maquillage et soins pensés pour les peaux noires et mates.",

  // Numéro WhatsApp qui reçoit les commandes, avec l'indicatif, sans + ni espace.
  // Exemple : "221770000000". Vide = mode démonstration, rien n'est envoyé.
  whatsapp: "",

  ville: "Dakar",
  adresse: "Adresse de la boutique à compléter",
  horaires: "Lundi au samedi, 10 h à 20 h",
  instagram: "", // adresse complète de la page, ou vide pour masquer le lien

  devise: "F",
  livraison: [
    { nom: "Dakar", prix: 1500, delai: "sous 24 h" },
    { nom: "Banlieue (Pikine, Guédiawaye, Rufisque)", prix: 2500, delai: "sous 48 h" },
    { nom: "Autres régions", prix: 4000, delai: "2 à 4 jours" },
    { nom: "Retrait en boutique", prix: 0, delai: "le jour même" }
  ],
  livraisonOfferteDes: 40000, // 0 pour désactiver

  // Couleur du site à la première visite.
  teinte: "#C2142E"
};
