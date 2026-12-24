# Conception de la boutique Kër

## 1. Cadrage et règles de gestion

Vendre des objets pour la maison en ligne, à Dakar et en régions, avec paiement en espèces à la livraison. Le site est conçu d'abord pour écran PC et reste utilisable sur téléphone.

| Règle | Énoncé | Où |
|---|---|---|
| RG1 | Le prix et le stock viennent toujours du serveur | `readCart` |
| RG2 | Le stock ne passe jamais sous zéro | contrainte `CHECK`, transaction |
| RG3 | On peut commander sans compte | `POST /commander` |
| RG4 | Livraison : Dakar 2 000 F, régions 4 000 F, offerte dès 75 000 F | `src/util.js` |
| RG5 | Un formulaire envoyé deux fois ne crée qu'une commande | `orders.token` unique |
| RG6 | Une commande garde le nom et le prix de l'article au moment de l'achat | `order_items` |
| RG7 | Annuler une commande remet les articles en stock, une seule fois | `POST /admin/commandes/:id` |
| RG8 | Un produit déjà vendu se masque, il ne se supprime pas | `products.active` |
| RG9 | Seul un administrateur accède à `/admin` | contrôle sur `/admin/*` |

Hors périmètre pour l'instant : paiement en ligne (Wave, Orange Money), emails, mot de passe oublié, avis clients, codes promo.

## 2. Cas d'utilisation

```mermaid
flowchart LR
  V([Visiteur]) --> A[Chercher et filtrer] & B[Gérer son panier] & C[Commander] & D[Suivre une commande] & E[Créer un compte]
  Cl([Client]) --> F[Voir ses commandes] & G[Modifier ses coordonnées]
  Ad([Administrateur]) --> H[Traiter les commandes] & I[Gérer produits, photos et stocks]
```

## 3. Données

```mermaid
erDiagram
  users ||--o{ sessions : ouvre
  users |o--o{ orders : passe
  orders ||--|{ order_items : contient
  products ||--o{ order_items : "est vendu dans"
  products }o--o| images : "est illustré par"
```

Le détail des colonnes est dans `migrations/0001_schema.sql`.

## 4. Comportement

```mermaid
sequenceDiagram
  actor C as Client
  participant W as Serveur
  participant D as Base D1
  C->>W: Valider la commande
  W->>D: Relire prix et stocks
  alt stock modifié
    W-->>C: Panier ajusté, à vérifier
  else stock suffisant
    W->>D: Transaction : commande, articles, stock
    W-->>C: Numéro de commande
  end
```

```mermaid
stateDiagram-v2
  [*] --> nouvelle
  nouvelle --> confirmee
  confirmee --> expediee
  expediee --> livree
  nouvelle --> annulee
  confirmee --> annulee
  expediee --> annulee
  livree --> [*]
  annulee --> [*]
```

## 5. Architecture

```mermaid
flowchart LR
  N[Navigateur] --> CF[Cloudflare Worker : Hono] --> D1[(Base D1)]
  N --> S[Fichiers statiques : images, CSS, JS]
```

- **Pages rendues par le serveur** : rapides, lisibles par les moteurs de recherche, et le parcours d'achat marche sans JavaScript.
- **Une seule dépendance** (Hono) et un seul hébergeur, avec une offre gratuite pour démarrer.
- **Photos ajoutées par l'admin en base** : évite un service de stockage de plus. À déplacer vers R2 si le catalogue dépasse quelques centaines de photos.
- **Sécurité** : mots de passe dérivés avec PBKDF2, sessions hachées en base, cookies `HttpOnly`, contrôle d'origine, politique CSP, limite d'essais.

## 6. Tests

`test/boutique.test.mjs` couvre RG1 à RG9, la recherche, les accès interdits et l'envoi de photos.
