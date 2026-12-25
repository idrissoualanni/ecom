/* RÉGLAGES DU RESTAURANT : tout ce qui change d'un restaurant à l'autre est ici. */
window.RESTO = {
  nom: "Lekk",
  // Numéro WhatsApp qui reçoit les réservations, avec l'indicatif, sans + ni espace
  // (exemple : "221770000000"). Vide = démonstration, rien n'est envoyé.
  whatsapp: "",
  ville: "Dakar",
  adresse: "Adresse du restaurant à compléter",
  devise: "F",
  couvertsMax: 10,          // au-delà, le client est invité à écrire
  joursAffiches: 21,        // nombre de jours proposés à la réservation
  fermeture: [1],           // jours fermés : 0 dimanche, 1 lundi, … 6 samedi
  services: [
    { nom: "Déjeuner", heures: ["12:00", "12:30", "13:00", "13:30"] },
    { nom: "Dîner", heures: ["19:00", "19:30", "20:00", "20:30", "21:00"] }
  ]
};
