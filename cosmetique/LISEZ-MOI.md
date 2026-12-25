# Sañse, site pour boutique de cosmétiques

Ouvrez `index.html` dans un navigateur : il n'y a rien à installer.
(Les polices viennent de Google Fonts ; sans connexion, une police du système les remplace.)

## L'adapter à une boutique

1. **`config.js`** : nom, numéro WhatsApp, adresse, horaires, tarifs de livraison, couleur de départ.
2. **`produits.js`** : le catalogue. Un bloc par produit. Ajoutez `photo: "img/mon-produit.webp"` pour remplacer le dessin par une vraie photo.
3. Dans les fichiers `.html`, remplacez « Sañse » dans les balises `<title>`.

Tant que `whatsapp` est vide, le site affiche un bandeau de démonstration et n'envoie rien.

## Comment les commandes arrivent

Le site n'a pas de base de données. À la fin de la commande, WhatsApp s'ouvre avec le message déjà écrit ; la cliente appuie sur Envoyer. Le stock de `produits.js` se met donc à jour à la main.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `assets/essayage.js`, `levres-data.js` | Essayage du rouge à lèvres sur les deux portraits |
| `assets/matiere.js` | Peinture en relief (mat, satiné, brillant) |
| `assets/art.js` | Dessin d'un produit qui n'a pas de photo |
| `assets/site.js` | Couleur du site, panier, favoris, en-tête |

Produits, prix et compositions sont des exemples à remplacer.
Toutes les photos viennent de Pexels et montrent des produits d'autres fabricants : remplacez-les par celles de vos produits avant de vendre.

- Portraits : 15079472, 18656574, 18495395, 12008356, 6948180
- Produits : 4416763, 3373740, 14438267, 7256120, 7256102, 40402951, 2417855, 5631081, 3373745, 7256118, 2639947, 29100882, 6801173, 4154194, 8140898, 6682948, 12851257, 16244100, 8054404, 1653085, 15574229

## Mise en ligne

Dans ce dossier : `wrangler deploy`. Le site est caché de Google tant que la ligne `<meta name="robots" content="noindex">` reste dans les pages.
