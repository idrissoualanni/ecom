/* LA CARTE. Un plat par ligne. photo : image 4:5 dans img/. assiette : image ronde
   détourée, pour les plats de la table tournante de l'accueil. */
window.CARTE = [
  { titre: "Pour ouvrir", plats: [
    { id: "huitres", nom: "Huîtres du Saloum", texte: "Six pièces ouvertes à la commande, glace pilée et citron.", prix: 9000, photo: "huitres" },
    { id: "saint-jacques", nom: "Saint-Jacques dorées", texte: "Crème douce, nid croustillant, huile d'herbes.", prix: 12500, photo: "saint-jacques" },
    { id: "ravioles", nom: "Ravioles de la mer", texte: "Pâte faite le matin, noix de Saint-Jacques, jeunes pousses.", prix: 11000, photo: "ravioles" } ] },
  { titre: "Le grand plat", plats: [
    { id: "daurade", nom: "Daurade entière au citron", texte: "Grillée sur l'arête, grenade, oignons rouges et sauce au tamarin.", prix: 16000, assiette: "daurade" },
    { id: "agneau", nom: "Côtes d'agneau braisées", texte: "Marinade au piment doux, betterave et purée d'herbes.", prix: 19500, assiette: "agneau" },
    { id: "crevettes", nom: "Gambas au feu", texte: "Saisies dans leur carapace, sésame, sauce sucrée-piquante.", prix: 18000, assiette: "crevettes" },
    { id: "lotte", nom: "Lotte au safran", texte: "Bouillon jaune, ciboulette et champignons poêlés.", prix: 17500, assiette: "lotte" },
    { id: "thiof", nom: "Thiof nacré", texte: "Curry coco, riz noir, haricots verts et brocoli.", prix: 17000, photo: "thiof" },
    { id: "homard", nom: "Demi-homard rôti", texte: "Beurre de corail et tuile soufflée.", prix: 32000, photo: "homard" },
    { id: "riz", nom: "Riz rouge et brochettes", texte: "Le riz du dimanche, poulet grillé et poivrons.", prix: 9500, photo: "riz" } ] },
  { titre: "Pour finir", plats: [
    { id: "chocolat", nom: "Écorce de chocolat", texte: "Chocolat noir, cacao cru et sorbet mangue.", prix: 7000, assiette: "chocolat" },
    { id: "sphere", nom: "La sphère noire", texte: "Dôme au chocolat, fruits et glace coco.", prix: 7500, assiette: "sphere" },
    { id: "meringue", nom: "Nuage et basilic", texte: "Meringue tendre, sorbet au basilic, gel de mûre.", prix: 6500, photo: "meringue" } ] },
  { titre: "À boire", plats: [
    { id: "bissap", nom: "Bissap glacé", texte: "Fleurs d'hibiscus infusées une nuit, menthe.", prix: 2500, photo: "bissap" },
    { id: "martini", nom: "Martini du port", texte: "Cocktail aux fruits rouges, servi très froid. Existe sans alcool.", prix: 6000, photo: "martini" } ] }
];
// Le menu unique du soir, dans l'ordre du service.
window.MENU_SOIR = { nom: "Le tour de table", prix: 45000, plats: ["huitres", "saint-jacques", "daurade", "agneau", "chocolat"] };
