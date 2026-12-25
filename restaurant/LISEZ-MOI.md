# Lekk, site pour restaurant

Ouvrez `index.html` dans un navigateur : il n'y a rien à installer.
(Les polices viennent de Google Fonts ; sans connexion, une police du système les remplace.)

## L'adapter à un restaurant

1. **`config.js`** : nom, numéro WhatsApp, adresse, jours de fermeture, heures des services, nombre maximum de personnes.
2. **`menu.js`** : la carte et le menu du soir. Un bloc par plat.
   - `photo: "thiof"` utilise `img/p-thiof.webp` (grande, format 4:5) et `img/p-thiof-s.webp` (petite).
   - `assiette: "agneau"` utilise `img/a-agneau.webp` et `img/a-agneau-s.webp` : une assiette vue du dessus, détourée, fond transparent. Ces plats sont sur la table tournante de l'accueil.
3. Dans les fichiers `.html`, remplacez « Lekk » dans les `<title>` et descriptions, et relisez les textes de l'accueil : le poisson choisi le matin et la braise sont des promesses d'exemple, à garder seulement si elles sont vraies.

Tant que `whatsapp` est vide, le site affiche un bandeau de démonstration et n'envoie rien.

## Comment les réservations arrivent

Le site n'a pas de base de données. WhatsApp s'ouvre avec le message déjà écrit et le client appuie sur Envoyer. Le site ne connaît pas les tables déjà prises : c'est votre réponse qui confirme.

## « Le meilleur restaurant du monde »

La phrase est écrite comme la fierté de la maison. N'ajoutez une étoile, un classement ou un avis client que s'il est réel.

## Photos

Plats, prix et photos sont des exemples. Les photos viennent de Pexels et montrent les plats d'autres cuisines : remplacez-les par les vôtres.

13304044, 8696559, 12622394, 29978688, 20923043, 34178400, 6953375, 39285900, 39332811, 5490148, 28191271, 13915043, 10875230, 37228408, 17010906, 36630804, 32738698, 38431749

## Mise en ligne

Dans ce dossier : `wrangler deploy`. Le site est caché de Google tant que la ligne `<meta name="robots" content="noindex">` reste dans les pages.
