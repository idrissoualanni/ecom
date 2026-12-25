# Kër, boutique en ligne

Boutique d'objets pour la maison : catalogue, panier, commandes, comptes clients et administration. Hébergée sur Cloudflare Workers avec une base D1.

## Lancer en local

Il faut Node.js 22.5 ou plus récent et Wrangler (`npm i -g wrangler`).

```
npm install
npm run db:local
npm run dev
```

Le site s'ouvre sur http://127.0.0.1:8787. Dans un second terminal, `npm test` lance les tests.

## Devenir administrateur

Créez d'abord un compte sur le site, puis :

```
npm run admin -- votre@email.com            # en local
npm run admin -- votre@email.com --remote   # en ligne
```

L'administration est à l'adresse `/admin`.

## Mettre en ligne

```
npm run db:remote
npm run deploy
```

Avant d'ouvrir la boutique : remplacez les produits et photos de démonstration par les vôtres, puis passez `DEMO` à `"0"` dans `wrangler.jsonc`. Cela retire le bandeau et autorise les moteurs de recherche.

Frais de livraison et catégories : `src/util.js`. Conception : [docs/conception.md](docs/conception.md). Photos de démonstration : [Pexels](https://www.pexels.com).

## Sañse, boutique de cosmétiques

Un second site, indépendant, se trouve dans [`cosmetique/`](cosmetique/LISEZ-MOI.md).

## Lekk, restaurant

Un troisième site, indépendant, se trouve dans [`restaurant/`](restaurant/LISEZ-MOI.md).
