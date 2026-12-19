# Portions des recettes : méthode, sources et audit

Objectif : qu'une portion adulte du générateur nourrisse vraiment un adulte, sur la base de
données officielles françaises. Aucun chiffre n'est inventé : quand une donnée manque, elle est
signalée plus bas.

## Sources

| Donnée                                                       | Source                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Énergie, protéines, fibres de chaque ingrédient, cru et cuit | Anses, **table Ciqual 2025** (version du 3 novembre 2025), https://ciqual.anses.fr/ — fichier `Table_Ciqual_2025_FR_2025_11_03.xlsx`, DOI 10.57745/RDMHWY                                                                                                                                                                                                                          |
| Portion adulte de viande, poisson, œufs                      | PNNS, mangerbouger.fr : « Réduire la viande » (« environ 100 g de viande ou de poisson (ou 2 œufs), c'est-à-dire la portion d'un adulte ») et « Aller vers les poissons gras et maigres » (« une portion de poisson équivaut à 100 g »)                                                                                                                                            |
| Portion de légumes                                           | PNNS, « Augmenter les fruits et légumes » : portion adulte de 80 à 100 g, au moins 3 portions de légumes par jour                                                                                                                                                                                                                                                                  |
| Composition du plat principal                                | PNNS, brochure « 50 petites astuces pour manger mieux et bouger plus » (sept. 2025), astuce 8 : « une bonne portion de légumes et une autre de féculents ou de légumes secs […] accompagnés de volaille, de poisson, d'œufs ou de viande »                                                                                                                                         |
| Limites hebdomadaires                                        | PNNS / Anses : viande hors volaille ≤ 500 g par semaine, charcuterie ≤ 150 g par semaine, légumes secs au moins 2 fois par semaine                                                                                                                                                                                                                                                 |
| Repères alimentaires de l'Anses                              | Avis et rapport « Actualisation des repères du PNNS » (2016-2017), repris par les pages du PNNS ci-dessus                                                                                                                                                                                                                                                                          |
| Poids des féculents et légumes secs                          | **Non chiffré par le PNNS ni par l'Anses.** Complété par le GEM-RCN, _Recommandation Nutrition_ v2.0 (juillet 2015), annexe 2.2 « grammages des portions », colonne adultes : féculents cuits 200 à 250 g, légumes secs cuits 200 à 250 g, légumes cuits 150 g, cuisse de volaille avec os 140 à 180 g, tolérance ±10 %. https://www.economie.gouv.fr/daj/recommandation-nutrition |

## Règle appliquée à chaque recette (par portion adulte)

Code : `lib/nutrition/` (constantes et sources dans `references.ts`). Test : `tests/nutrition.test.ts`.
Le générateur (`allowedRecipes`) et le planificateur de fin de mois écartent toute recette qui
ne la respecte pas.

1. **Protéines** : au moins 0,9 portion de référence, en additionnant
   viande, volaille, poisson, charcuterie (100 g crus = 1), cuisse avec os (160 g = 1),
   œufs (2 = 1), légumes secs (200 g cuits = 1), laitages (leurs protéines rapportées à celles
   de 100 g de colin cru, 16,3 g, la portion PNNS la moins protéinée du catalogue).
2. **Féculent ou légumes secs** : au moins 0,9 × 200 g cuits. Le poids cuit vient du rendement
   Ciqual (énergie crue / énergie cuite : pâtes ×2,18, riz ×2,26, lentilles vertes ×2,62…).
   Pain, tortillas, pâtes à tarte et flocons d'avoine comptent pour leur énergie, rapportée à
   celle de 200 g de pâtes cuites (Ciqual 9811).
3. **Légumes** : au moins 0,9 × 150 g (crus). Pommes de terre et patates douces comptent comme
   féculents, pas comme légumes.

**Gros appétit** : féculents et légumes secs × 1,25 (de 200 à 250 g cuits, haut de la fourchette
GEM-RCN). Le reste ne change pas, et le prix est recalculé avec les mêmes paquets.

**Sportif** : protéines de la portion × 1,1 / 0,83 ≈ 1,33 (Anses : référence adulte 0,83 g/kg/j ;
Afssa 2007, résumé par le Cerin en 2011 : sportif d'endurance entraîné ≈ 1,1 g/kg/j). Le
supplément vient des sources les moins chères (légumes secs, œufs, poulet, thon) ou d'un fromage
blanc nature (Ciqual 19646). Détail recette par recette : `docs/generateur-retours-utilisateurs.md`.

**Profils par adulte** : avec 1 sportif + 1 normal, chaque ligne de la recette est la moyenne des
deux profils, pondérée par les portions de la semaine (enfants : portion normale × 0,6).

**Affichage** : aucune calorie n'est affichée. Une mention discrète renvoie vers `/portions`.

## Données manquantes ou approchées

- **Poids à la pièce inconnu** : salade, concombre, persil, citron, cube de bouillon. Non comptés
  (les légumes de la recette doivent atteindre 150 g sans eux).
- **Ras el hanout** : absent de Ciqual 2025, non compté (1 à 2 g par portion).
- **Œuf** : Ciqual ne donne pas le poids d'un œuf. Pour l'énergie seulement, hypothèse de 50 g
  écalé ; la règle des protéines compte les œufs à l'unité (2 œufs = 1 portion PNNS).
- **Tortilla** : poids absent de nos données, hypothèse de 40 g à vérifier sur l'étiquette.
- **Liquides** : 1 ml compté 1 g (effet sur l'énergie seulement).
- Les valeurs Ciqual « traces », « - » et « < x » sont comptées 0.
- Pâte brisée (230 g) et pâte à pizza (260 g) : poids de l'étiquette du paquet.

## Mettre à jour

```
python3 scripts/build-nutrition.py chemin/vers/Table_Ciqual_2025_FR_2025_11_03.xlsx
npx prettier --write data/nutrition.json && npm test
```

Un nouvel ingrédient doit être ajouté à `MAPPING` dans le script ; le test échoue sinon.

## Audit de décembre 2026

63 recettes sur 64 étaient sous les repères pour au moins un groupe (seul le chili con carne
était conforme). Prix moyen d'une portion : 1,10 € avant, 1,41 € après (+0,31 €).

Budget minimum des menus types (même graine que la page, prix au paquet entier) :

| Menu type (budget affiché)                     | Budget minimum avant | après | avec « gros appétit » |
| ---------------------------------------------- | -------------------- | ----- | --------------------- |
| Solo, midi et soir (express) (30 €)            | 24 €                 | 30 €  | 31 €                  |
| Couple, midi et soir (batch) (40 €)            | 24 €                 | 28 €  | 31 €                  |
| Famille 2+2, midi et soir (batch) (60 €)       | 34 €                 | 39 €  | 41 €                  |
| Étudiant, 7 dîners (20 €)                      | 20 €                 | 20 €  | 20 €                  |
| Végétarien solo, midi et soir (express) (30 €) | 27 €                 | 31 €  | 32 €                  |
| Végétarien couple, midi et soir (50 €)         | 26 €                 | 30 €  | 33 €                  |
| Famille 2+2, 7 dîners (50 €)                   | 20 €                 | 22 €  | 24 €                  |
| Couple sans four, midi et soir (45 €)          | 33 €                 | 42 €  | 44 €                  |

Le menu « Végétarien solo à 30 € » ne tenait plus (31 € minimum) : il devient « Végétarien solo à 35 € », avec une redirection permanente de l'ancienne adresse.

### Corrections, recette par recette

| Recette                                                                                                           | Avant : ce qui manquait (par portion adulte)  | Correction                                                                                                                           | Prix/portion avant | après  | écart   |
| ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------ | ------- |
| Boulettes de bœuf à la tomate et pâtes                                                                            | légumes 120 g                                 | 100 g coulis de tomate → 130                                                                                                         | 1,37 €             | 1,42 € | +0,05 € |
| Boulgour aux légumes rôtis, pois chiches et feta (avant : Boulgour aux légumes rôtis et feta)                     | protéines 28 %                                | 30 g feta → 40; + 120 g pois chiches en conserve                                                                                     | 1,10 €             | 1,55 € | +0,45 € |
| Burritos haricots rouges et riz                                                                                   | protéines 79 %, légumes 40 g                  | 90 g haricots rouges en conserve → 130; 40 g maïs en conserve → 60; + 90 g tomates                                                   | 1,17 €             | 1,55 € | +0,38 € |
| Chili con carne                                                                                                   | conforme                                      | —                                                                                                                                    | 1,56 €             | 1,56 € | +0,00 € |
| Chili sin carne                                                                                                   | protéines 60 %                                | 120 g haricots rouges en conserve → 200                                                                                              | 1,18 €             | 1,42 € | +0,24 € |
| Chou braisé aux saucisses                                                                                         | féculents 59 %                                | 120 g pommes de terre → 200                                                                                                          | 1,31 €             | 1,41 € | +0,10 € |
| Colin au citron, riz et brocoli                                                                                   | féculents 68 %, légumes 120 g                 | 60 g riz long → 90; 120 g brocoli surgelé → 150                                                                                      | 1,64 €             | 1,75 € | +0,11 € |
| Colin au curry et lait de coco                                                                                    | féculents 68 %, légumes 110 g                 | 80 g épinards hachés surgelés → 120; 60 g riz long → 90                                                                              | 1,65 €             | 1,77 € | +0,12 € |
| Couscous de légumes et pois chiches                                                                               | protéines 40 %                                | 80 g pois chiches en conserve → 180                                                                                                  | 0,84 €             | 1,14 € | +0,30 € |
| Croque-monsieur, salade et tomates (avant : Croque-monsieur et salade)                                            | féculents 77 %, légumes 0 g                   | 100 g pain de mie complet → 120; 40 g jambon blanc → 50; + 150 g tomates                                                             | 1,33 €             | 1,84 € | +0,51 € |
| Cuisses de poulet rôties, pommes de terre et haricots verts (avant : Cuisses de poulet rôties et pommes de terre) | légumes 30 g                                  | + 150 g haricots verts surgelés                                                                                                      | 1,32 €             | 1,60 € | +0,28 € |
| Curry de pois chiches aux épinards                                                                                | protéines 65 %                                | 130 g pois chiches en conserve → 200                                                                                                 | 1,01 €             | 1,22 € | +0,21 € |
| Dahl de lentilles corail                                                                                          | légumes 120 g                                 | 70 g lentilles corail → 75; 80 g tomates concassées → 110                                                                            | 0,79 €             | 0,86 € | +0,07 € |
| Galettes de flocons d'avoine aux carottes                                                                         | protéines 75 %, féculents 55 %, légumes 100 g | 50 g flocons d'avoine → 85; 1 × œufs → 1,5; 80 g carottes → 130; 15 g emmental râpé → 20                                             | 0,88 €             | 1,17 € | +0,29 € |
| Gratin de chou-fleur et pommes de terre (avant : Gratin de chou-fleur)                                            | protéines 72 %, féculents 0 %                 | 250 g chou-fleur → 200; + 200 g pommes de terre; 30 g emmental râpé → 45                                                             | 1,00 €             | 1,28 € | +0,28 € |
| Gratin de courgettes au riz                                                                                       | protéines 67 %, féculents 56 %                | 50 g riz long → 85; 0,5 × œufs → 1                                                                                                   | 1,10 €             | 1,29 € | +0,18 € |
| Gratin de pommes de terre aux poireaux (avant : Gratin de pommes de terre)                                        | protéines 21 %, légumes 0 g                   | + 150 g poireaux; + 45 g emmental râpé                                                                                               | 0,82 €             | 1,54 € | +0,72 € |
| Gratin de pâtes au jambon et brocoli (avant : Gratin de pâtes au jambon)                                          | légumes 0 g                                   | + 150 g brocoli surgelé                                                                                                              | 1,11 €             | 1,41 € | +0,30 € |
| Hachis parmentier aux carottes (avant : Hachis parmentier)                                                        | légumes 30 g                                  | + 120 g carottes                                                                                                                     | 1,55 €             | 1,69 € | +0,14 € |
| Haricots blancs à la tomate et œuf au plat                                                                        | légumes 130 g                                 | 100 g tomates concassées → 120                                                                                                       | 0,99 €             | 1,03 € | +0,03 € |
| Lentilles, carottes et saucisses                                                                                  | légumes 110 g                                 | 80 g carottes → 120                                                                                                                  | 1,16 €             | 1,20 € | +0,05 € |
| Minestrone                                                                                                        | protéines 30 %, féculents 68 %                | 60 g haricots blancs en conserve → 180                                                                                               | 0,78 €             | 1,14 € | +0,36 € |
| Nouilles sautées au poulet                                                                                        | protéines 80 %, légumes 130 g                 | 80 g filets de poulet → 100; 80 g chou vert → 100                                                                                    | 1,43 €             | 1,68 € | +0,25 € |
| Nouilles sautées aux légumes et à l'œuf                                                                           | protéines 50 %                                | 1 × œufs → 2                                                                                                                         | 0,83 €             | 1,08 € | +0,25 € |
| Omelette aux champignons, pommes de terre et salade (avant : Omelette aux champignons et salade)                  | féculents 0 %, légumes 70 g                   | 70 g champignons de paris → 150; + 200 g pommes de terre                                                                             | 1,44 €             | 2,09 € | +0,65 € |
| Omelette aux pommes de terre et salade de tomates (avant : Omelette aux pommes de terre)                          | féculents 74 %, légumes 30 g                  | 150 g pommes de terre → 200; 30 g oignons jaunes → 50; + 100 g tomates                                                               | 0,87 €             | 1,19 € | +0,32 € |
| One pot pasta tomate, légumes et haricots blancs (avant : One pot pasta tomate et légumes)                        | protéines 0 %                                 | 100 g pâtes → 80; + 200 g haricots blancs en conserve                                                                                | 0,67 €             | 1,23 € | +0,57 € |
| Parmentier de lentilles                                                                                           | protéines 89 %                                | 60 g lentilles vertes → 70                                                                                                           | 0,76 €             | 0,79 € | +0,03 € |
| Patates douces rôties, pois chiches, épinards et yaourt (avant : Patates douces rôties, pois chiches et yaourt)   | protéines 54 %, légumes 0 g                   | 80 g pois chiches en conserve → 160; + 150 g épinards hachés surgelés                                                                | 1,07 €             | 1,58 € | +0,51 € |
| Pizza maison tomate, champignons, mozzarella                                                                      | protéines 51 %, féculents 62 %, légumes 100 g | 0,33 × pâte à pizza → 0,5; 50 g coulis de tomate → 60; 50 g mozzarella → 62,5; + 20 g emmental râpé; 50 g champignons de paris → 100 | 1,27 €             | 2,00 € | +0,73 € |
| Poulet au curry, courgettes et riz (avant : Poulet au curry et riz)                                               | féculents 79 %, légumes 40 g                  | + 110 g courgettes; 70 g riz long → 90                                                                                               | 1,51 €             | 1,82 € | +0,31 € |
| Poulet aux légumes et semoule                                                                                     | féculents 56 %                                | 90 g filets de poulet → 100; 50 g semoule de blé → 90                                                                                | 1,45 €             | 1,62 € | +0,17 € |
| Poulet basquaise et riz                                                                                           | féculents 68 %                                | 60 g riz long → 90                                                                                                                   | 1,81 €             | 1,86 € | +0,05 € |
| Pâtes au pesto, haricots verts et haricots blancs (avant : Pâtes au pesto et haricots verts)                      | protéines 0 %, légumes 100 g                  | + 20 g emmental râpé; 100 g haricots verts surgelés → 150; + 125 g haricots blancs en conserve                                       | 0,53 €             | 1,19 € | +0,66 € |
| Pâtes carbonara aux petits pois (avant : Pâtes carbonara)                                                         | légumes 0 g                                   | + 150 g petits pois surgelés                                                                                                         | 0,99 €             | 1,26 € | +0,27 € |
| Pâtes courgettes, pois chiches et feta (avant : Pâtes courgettes et feta)                                         | protéines 33 %                                | 35 g feta → 50; + 100 g pois chiches en conserve                                                                                     | 0,95 €             | 1,39 € | +0,43 € |
| Pâtes crème épinards et œuf mollet (avant : Pâtes crème épinards)                                                 | protéines 25 %, légumes 120 g                 | 120 g épinards hachés surgelés → 150; + 1,5 × œufs                                                                                   | 0,75 €             | 1,18 € | +0,43 € |
| Pâtes poulet et champignons                                                                                       | protéines 80 %, légumes 100 g                 | 80 g filets de poulet → 100; 70 g champignons de paris → 100; 30 g oignons jaunes → 50                                               | 1,66 €             | 2,06 € | +0,40 € |
| Pâtes à la tomate et au thon                                                                                      | protéines 50 %, légumes 130 g                 | 90 g coulis de tomate → 120; 50 g thon au naturel → 100                                                                              | 0,97 €             | 1,55 € | +0,58 € |
| Quiche aux poireaux                                                                                               | protéines 71 %, féculents 67 %, légumes 120 g | 0,25 × pâte brisée → 0,35; 120 g poireaux → 150; 0,75 × œufs → 1; 15 g emmental râpé → 25                                            | 1,08 €             | 1,38 € | +0,31 € |
| Quiche lorraine et salade de tomates (avant : Quiche lorraine)                                                    | féculents 67 %, légumes 0 g                   | 0,25 × pâte brisée → 0,35; + 150 g tomates; + 3 ml vinaigre de vin; + 5 ml huile de tournesol                                        | 1,22 €             | 1,67 € | +0,45 € |
| Risotto aux champignons et œuf poché (avant : Risotto aux champignons)                                            | protéines 34 %, légumes 110 g                 | 80 g riz long → 90; 80 g champignons de paris → 120; 20 g emmental râpé → 30; + 1 × œufs                                             | 0,91 €             | 1,47 € | +0,57 € |
| Riz cantonais                                                                                                     | protéines 80 %, féculents 85 %, légumes 70 g  | 75 g riz long → 90; 1 × œufs → 1,5; 30 g jambon blanc → 40; 50 g petits pois surgelés → 100; 20 g oignons jaunes → 50                | 0,90 €             | 1,29 € | +0,39 € |
| Riz sauté aux légumes et à l'œuf                                                                                  | protéines 50 %, féculents 85 %                | 75 g riz long → 90; 1 × œufs → 2                                                                                                     | 0,79 €             | 1,07 € | +0,27 € |
| Salade de lentilles, œuf et carottes                                                                              | féculents 78 %, légumes 75 g                  | 60 g lentilles vertes → 75; 60 g carottes → 120; 15 g oignons jaunes → 30                                                            | 0,55 €             | 0,68 € | +0,13 € |
| Salade de pommes de terre au thon et tomates (avant : Salade de pommes de terre au thon)                          | légumes 15 g                                  | + 135 g tomates                                                                                                                      | 1,17 €             | 1,48 € | +0,31 € |
| Salade de riz, thon et maïs                                                                                       | protéines 50 %, féculents 79 %, légumes 130 g | 70 g riz long → 90; 50 g thon au naturel → 100; 80 g tomates → 100                                                                   | 1,00 €             | 1,62 € | +0,61 € |
| Saucisses, purée et petits pois                                                                                   | légumes 80 g                                  | 80 g petits pois surgelés → 150                                                                                                      | 1,33 €             | 1,45 € | +0,13 € |
| Shakshuka (œufs pochés à la tomate)                                                                               | féculents 38 %                                | 50 g pain de mie complet → 120                                                                                                       | 1,39 €             | 1,57 € | +0,18 € |
| Soupe carottes, lentilles corail et cumin                                                                         | protéines 47 %, féculents 77 %                | 35 g lentilles corail → 75                                                                                                           | 0,51 €             | 0,65 € | +0,14 € |
| Soupe de pois cassés                                                                                              | légumes 90 g                                  | 60 g carottes → 120                                                                                                                  | 0,51 €             | 0,58 € | +0,07 € |
| Soupe poireaux et pommes de terre, œufs durs (avant : Soupe poireaux et pommes de terre)                          | protéines 0 %                                 | 120 g pommes de terre → 150; + 2 × œufs; 40 g pain de mie complet → 60                                                               | 0,67 €             | 1,26 € | +0,59 € |
| Spaghetti aux sardines, tomate et citron (avant : Pâtes aux sardines et citron)                                   | protéines 45 %, légumes 0 g                   | 45 g sardines à l'huile → 100; + 150 g tomates concassées                                                                            | 0,80 €             | 1,51 € | +0,71 € |
| Spaghetti bolognaise                                                                                              | protéines 80 %                                | 80 g bœuf haché 5 % → 100                                                                                                            | 1,37 €             | 1,58 € | +0,21 € |
| Spaghetti bolognaise aux lentilles                                                                                | protéines 53 %                                | 40 g lentilles corail → 75                                                                                                           | 0,66 €             | 0,79 € | +0,13 € |
| Taboulé aux pois chiches                                                                                          | protéines 40 %, légumes 80 g                  | 80 g pois chiches en conserve → 180; 80 g tomates → 150                                                                              | 1,08 €             | 1,54 € | +0,46 € |
| Tarte thon, tomate et moutarde                                                                                    | féculents 67 %, légumes 100 g                 | 0,25 × pâte brisée → 0,35; 100 g tomates → 150                                                                                       | 1,39 €             | 1,60 € | +0,20 € |
| Tortilla aux courgettes et pommes de terre (avant : Frittata aux courgettes)                                      | féculents 0 %, légumes 120 g                  | 120 g courgettes → 150; + 200 g pommes de terre                                                                                      | 1,19 €             | 1,50 € | +0,31 € |
| Velouté de butternut aux lentilles corail (avant : Velouté de butternut)                                          | protéines 0 %, féculents 31 %                 | + 75 g lentilles corail                                                                                                              | 0,73 €             | 1,00 € | +0,27 € |
| Velouté de chou-fleur aux lentilles corail (avant : Velouté de chou-fleur)                                        | protéines 25 %, féculents 60 %                | + 40 g lentilles corail; 15 g emmental râpé → 30                                                                                     | 0,80 €             | 1,09 € | +0,28 € |
| Wraps houmous et crudités                                                                                         | protéines 45 %, légumes 60 g                  | 90 g pois chiches en conserve → 180; 60 g carottes → 150                                                                             | 1,11 €             | 1,48 € | +0,38 € |
| Wraps poulet, crudités et yaourt                                                                                  | protéines 89 %, féculents 77 %, légumes 60 g  | 2 × tortillas de blé → 3; 80 g filets de poulet → 90; 60 g tomates → 150                                                             | 1,69 €             | 2,19 € | +0,50 € |
| Émincé de poulet à la moutarde, haricots verts et riz (avant : Émincé de poulet à la moutarde et haricots verts)  | féculents 0 %                                 | + 90 g riz long                                                                                                                      | 1,73 €             | 1,88 € | +0,15 € |
| Œufs cocotte aux épinards                                                                                         | féculents 38 %, légumes 120 g                 | 120 g épinards hachés surgelés → 150; 50 g pain de mie complet → 120                                                                 | 1,09 €             | 1,32 € | +0,23 € |
