# Tenir le mois

Le site Tenir le mois (https://www.tenirlemois.fr) : un générateur de menus « à ton budget réel », des conseils budget et
courses, la série « Mon budget en vrai » et la présentation du kit.

- **Next.js 16** (App Router, Cache Components) · **React 19** · **TypeScript** strict
- **Tailwind CSS 4** et composants style **shadcn/ui** (Radix)
- Articles en **MDX** dans `content/`, données du générateur en **JSON** dans `data/`
- Emails via l'**API Brevo** (double opt-in), appelée côté serveur
- Mesure d'audience **sans cookie** (Vercel Web Analytics)
- Tests **Vitest**, **ESLint** et **Prettier**

---

## 1. Installation

Il te faut **Node.js 20.9 ou plus récent** (la version LTS conseillée sur [nodejs.org](https://nodejs.org)).

```bash
git clone https://github.com/samir28100/budget-zen.git
cd budget-zen
npm install
cp .env.example .env.local   # puis renseigne les variables (voir section 6)
```

## 2. Lancer le site en local

```bash
npm run dev
```

Ouvre ensuite [http://localhost:3000](http://localhost:3000). Les modifications s'affichent en direct.

Autres commandes utiles :

| Commande                         | Ce qu'elle fait                                              |
| -------------------------------- | ------------------------------------------------------------ |
| `npm test`                       | Lance les tests Vitest (algorithme du générateur et données) |
| `npm run lint`                   | Vérifie le code avec ESLint                                  |
| `npm run typecheck`              | Vérifie les types TypeScript                                 |
| `npm run format`                 | Met en forme le code avec Prettier                           |
| `npm run build` puis `npm start` | Construit et lance la version de production                  |
| `npm run check`                  | Tout d'un coup : types, lint, tests et build                 |

La page interne `/design-system` montre les couleurs et les composants (elle n'est pas indexée).

## 3. Organisation du projet

```
app/                  Pages (une URL = un dossier), sitemap, robots, images Open Graph
  actions/            Server Action d'inscription email (Brevo)
components/           Composants d'interface (ui/, generator/, content/, layout/, marketing/)
content/
  conseils/           Articles MDX
  mon-budget-en-vrai/ Épisodes MDX
  pages/              Mentions légales et confidentialité (MDX)
data/
  ingredients.json    Ingrédients et prix
  recipes.json        Recettes
lib/
  generator/          L'algorithme du générateur (logique pure, sans React)
  content.ts          Lecture des articles
  brevo.ts            Appels à l'API Brevo
  site.ts             Réglages du site (URL, lien Payhip, réseaux sociaux)
tests/                Tests Vitest
docs/emails-brevo.md  Configuration Brevo et textes des emails
```

## 4. Mettre à jour les prix et les recettes

### Les prix (`data/ingredients.json`)

Chaque ingrédient ressemble à ceci :

```json
{
  "id": "pates",
  "name": "Pâtes (penne, coquillettes…)",
  "aisle": "epicerie-salee",
  "unit": "g",
  "pack": { "size": 500, "label": "paquet de 500 g" },
  "price": 0.85,
  "estimated": true,
  "priceDate": "2026-12",
  "store": "Enseigne discount (estimation)",
  "diet": { "vegetarian": true, "porkFree": true, "lactoseFree": true }
}
```

Pour remplacer une estimation par un vrai relevé :

1. mets le prix du **paquet entier** dans `price` (en euros, avec un point : `0.85`) ;
2. vérifie que `pack.size` et `pack.label` correspondent au paquet relevé ;
3. passe `estimated` à `false`, mets le mois du relevé dans `priceDate` (`AAAA-MM`) et l'enseigne dans `store`.

Le mois affiché sous le générateur (« Prix moyens estimés, relevés en … ») est calculé automatiquement à
partir du `priceDate` le plus récent.

Champs utiles à connaître :

- `unit` : `g`, `ml` ou `piece`. Les quantités des recettes sont exprimées dans cette unité.
- `pantry: true` : produit de **fond de placard** (huile, sel, épices, bouillon). Il est compté au prorata
  de ce qui est utilisé et affiché à part dans la liste de courses.
- `diet` : si l'ingrédient contient de la viande ou du poisson (`vegetarian: false`), du porc
  (`porkFree: false`) ou du lactose (`lactoseFree: false`). Le régime de chaque recette en est **déduit
  automatiquement**.
- `aisle` (rayon) : `fruits-legumes`, `boucherie-volaille`, `cremerie`, `boulangerie`, `surgeles`,
  `epicerie-salee`, `epicerie-sucree`, `condiments-epices`.

### Les recettes (`data/recipes.json`)

```json
{
  "id": "dahl-lentilles",
  "name": "Dahl de lentilles corail",
  "family": "legumineuses",
  "minutes": 25,
  "batchFriendly": true,
  "ingredients": [
    { "id": "lentilles-corail", "qtyPerServing": 70 },
    { "id": "lait-coco", "qtyPerServing": 60 }
  ],
  "steps": ["Fais revenir l'oignon…", "Ajoute les lentilles…"]
}
```

- `qtyPerServing` : quantité **pour une portion adulte**, dans l'unité de l'ingrédient.
- `minutes ≤ 20` : la recette est proposée en mode **express**.
- `batchFriendly: true` : elle se garde quelques jours et peut être proposée en mode **batch cooking**.
- `family` : sert à varier les plats (`pates`, `riz-cereales`, `legumineuses`, `oeufs`, `soupe`,
  `gratin-four`, `volaille`, `viande`, `poisson`, `salade-complete`, `galette-tarte`).

Chaque recette a aussi automatiquement sa fiche sur `/recettes/<id>` (avec données structurées Recipe).

**Après chaque modification, lance `npm test`** : les tests vérifient que chaque ingrédient cité existe,
que les identifiants sont uniques et que le générateur respecte toujours budgets et contraintes.

### Comment marche l'algorithme

Le code est dans `lib/generator/` (point d'entrée : `generateWeek` dans `index.ts`).

1. Il filtre les recettes selon les contraintes et le temps de cuisine.
2. Il répartit les 7 jours en « plats » : en batch cooking, un plat couvre 2 ou 3 repas (restes prévus).
3. Il cherche la meilleure combinaison (recherche locale avec plusieurs essais) : sous le budget, sans
   répéter de recette, en variant les familles, et en limitant les paquets entamés de produits frais.
   Le coût est toujours calculé **au paquet entier**, ce qui favorise les ingrédients partagés.
4. Si le budget est impossible, il calcule le panier le moins cher possible et propose le **budget minimum
   réaliste** (arrondi aux 5 € supérieurs).

Chaque menu a un **code** (`/menu/<code>`) qui contient les réglages et une graine : le même code redonne
toujours le même menu. Les 3 menus types de l'accueil sont définis dans `lib/sample-menus.ts`.

## 5. Ajouter un article

1. Crée un fichier dans `content/conseils/`, par exemple `content/conseils/mon-nouvel-article.mdx`.
   Le nom du fichier devient l'URL : `/conseils/mon-nouvel-article`.
2. Commence par l'en-tête (frontmatter) :

   ```mdx
   ---
   title: "Le titre de l'article"
   description: "Une phrase de 20 à 200 caractères, reprise dans Google et sur les réseaux."
   date: 2027-01-15
   category: budget # budget, alimentation ou epargne
   ---
   ```

   Champs facultatifs : `updated: 2027-02-01` (date de mise à jour) et `draft: true` (brouillon visible en
   local mais pas en production).

3. Écris le texte en Markdown : `## Intertitre`, `**gras**`, listes, tableaux, liens `[texte](/conseils/...)`.
4. Composants disponibles dans les articles :
   - `<Astuce>…</Astuce>` et `<Attention>…</Attention>` : encadrés ;
   - `<ACompleter />` ou `<ACompleter>indication</ACompleter>` : champ surligné à remplir ;
   - `<MenuSemaine code="hnpjpryi" />` : un menu complet calculé en direct par le générateur (le code se
     trouve dans l'URL d'un menu, après `/menu/`).
5. Les deux appels à l'action (« Génère ton menu » et « Reçois la checklist gratuite ») sont ajoutés
   automatiquement à la fin de chaque article.

Pour un épisode de **Mon budget en vrai**, même principe dans `content/mon-budget-en-vrai/`, avec ces champs :

```mdx
---
title: "Mon budget en vrai, épisode 2 : janvier"
description: "…"
date: 2027-01-31
episode: 2
month: janvier 2027
---
```

Règle éditoriale : aucun chiffre attribué à une source sans la source. En attendant, écris
`[SOURCE À AJOUTER]`.

## 6. Variables d'environnement

| Variable                     | Où la trouver                                                    | Obligatoire        |
| ---------------------------- | ---------------------------------------------------------------- | ------------------ |
| `NEXT_PUBLIC_SITE_URL`       | L'adresse du site, `https://www.tenirlemois.fr` (sans `/` final) | Oui en production  |
| `BREVO_API_KEY`              | Brevo > SMTP & API > Clés API                                    | Pour les emails    |
| `BREVO_DOI_TEMPLATE_ID`      | Identifiant du modèle d'email de confirmation                    | Pour les emails    |
| `BREVO_DOI_TEMPLATE_MENU_ID` | Modèle de confirmation pour la liste de courses (optionnel)      | Pour les emails    |
| `BREVO_LIST_CHECKLIST_ID`    | Identifiant de la liste « Checklist »                            | Pour les emails    |
| `BREVO_LIST_MENU_ID`         | Identifiant de la liste « Liste de courses »                     | Pour les emails    |
| `REDIS_URL`                  | Créée par Vercel en reliant une base Redis (voir plus bas)       | Pour les compteurs |

Sans les variables Brevo, le site fonctionne, mais les formulaires affichent « L'envoi d'emails n'est pas
encore activé ». La configuration complète de Brevo et les textes des emails sont dans
[`docs/emails-brevo.md`](docs/emails-brevo.md).

### Les compteurs publics (page d'accueil)

Deux totaux sont stockés dans une base Redis gratuite (Redis Cloud, 30 Mo, via la Marketplace Vercel) :

- **menus** : chaque menu ou plan fin de mois réellement composé ajoute 1. Le navigateur envoie seulement
  l'outil utilisé et le numéro aléatoire du menu, gardé 24 h pour ne pas compter deux fois le même ;
- **visites** : chaque arrivée sur le site (lien externe, moteur de recherche, adresse tapée) ajoute 1. Les
  pages vues ensuite pendant la visite ne recomptent pas. Rien n'est envoyé ni stocké dans le navigateur.

Rien de personnel : ni IP, ni cookie. Chaque chiffre n'apparaît qu'à partir de 300 (menus sous le
générateur, visites en bas de l'accueil). Les pages sont régénérées au plus une fois par heure, donc la base
est lue au plus une fois par heure.

Pour l'activer : dans le projet Vercel, onglet **Storage > Create Database**, choisis **Redis** (offre gratuite),
relie-la au projet pour Production, Preview et Development, puis redéploie. Vercel crée `REDIS_URL` tout seul.
Une base Upstash marche aussi (variables `KV_REST_API_URL` et `KV_REST_API_TOKEN`). Sans base, le site marche
normalement et les compteurs ne s'affichent pas.

Pour tester la connexion directe contre un Redis local : `REDIS_TEST_URL=redis://127.0.0.1:6379 npm test`
(la base de test est vidée : n'y mets jamais l'URL de production).

## 7. Déployer sur Vercel

1. Crée un compte sur [vercel.com](https://vercel.com) avec ton compte GitHub.
2. **Add New… > Project**, choisis le dépôt `budget-zen`, puis **Import**. Vercel détecte Next.js tout seul :
   ne change rien aux réglages de build.
3. Avant de cliquer sur **Deploy**, ouvre **Environment Variables** et ajoute les variables de la
   section 6 (avec ta vraie URL pour `NEXT_PUBLIC_SITE_URL`).
4. Clique sur **Deploy**. Une minute plus tard, le site est en ligne.
5. Dans le projet Vercel, onglet **Analytics**, clique sur **Enable** pour activer la mesure d'audience
   sans cookie.
6. Pour ton nom de domaine : **Settings > Domains**, ajoute-le et suis les instructions DNS. Pense ensuite à
   mettre à jour `NEXT_PUBLIC_SITE_URL` et à redéployer.
7. Ensuite, chaque `git push` sur `main` redéploie automatiquement le site.

Une fois en ligne, déclare le site dans la [Google Search Console](https://search.google.com/search-console)
et soumets l'adresse du sitemap : `https://ton-domaine/sitemap.xml`.

## 8. Avant la mise en ligne : la check-list

- [x] Remplir les champs `[À COMPLÉTER]` des mentions légales et de la politique de confidentialité
      (`content/pages/`).
- [ ] Remplir ou retirer l'épisode 1 de « Mon budget en vrai » (en attendant, ajoute `draft: true`).
- [ ] Relire la description du kit sur `/kit` (`app/kit/page.tsx`).
- [ ] Remplacer les prix estimés par tes relevés (`data/ingredients.json`).
- [ ] Configurer Brevo et renseigner les variables d'environnement.
- [ ] Vérifier les liens TikTok, Instagram, Facebook et Reddit dans `lib/site.ts`.
