"""
Génère data/nutrition.json à partir de la table Ciqual 2025 de l'ANSES.

Source : Anses. 2025. Table de composition nutritionnelle des aliments Ciqual,
version du 3 novembre 2025 (https://ciqual.anses.fr/, page « Téléchargement des données »,
fichier Table_Ciqual_2025_FR_2025_11_03.xlsx). DOI : 10.57745/RDMHWY.

Usage : python3 scripts/build-nutrition.py chemin/vers/Table_Ciqual_2025_FR_2025_11_03.xlsx
(nécessite openpyxl). Le fichier Excel n'est pas versionné : seul le résultat l'est.

Règles :
- valeurs pour 100 g de partie comestible, telles que publiées par Ciqual ;
- « traces », « - » et « < x » sont comptés 0 (on ne surestime jamais un apport) ;
- un ingrédient sans équivalent Ciqual ou sans poids connu n'est pas compté, et c'est signalé.
"""
import json
import sys

import openpyxl

# id de l'ingrédient : (code Ciqual, groupe, code Ciqual de l'aliment cuit pour le rendement)
# Groupes : feculent (rendement cru -> cuit), feculent-pain (équivalence en énergie),
# legumineuse, legume, vpo (viande, volaille, poisson, charcuterie), vpo-os (avec os),
# oeuf, laitage, autre (matières grasses, sauces, condiments, épices).
MAPPING = {
    "pates": ("9810", "feculent", "9811"),
    "spaghetti": ("9810", "feculent", "9811"),
    "riz": ("9100", "feculent", "9104"),
    "semoule": ("9681", "feculent", "9683"),
    "boulgour": ("9690", "feculent", "9691"),
    # Pas de « nouilles aux œufs cuites » dans Ciqual : rendement des pâtes sèches aux œufs.
    "nouilles": ("9863", "feculent", ("9821", "9822")),
    "lentilles-vertes": ("20585", "legumineuse", "20587"),
    "lentilles-corail": ("20535", "legumineuse", "20589"),
    "pois-casses": ("20515", "legumineuse", "20506"),
    "pois-chiches": ("20532", "legumineuse", None),
    "haricots-rouges": ("20524", "legumineuse", None),
    "haricots-blancs": ("20511", "legumineuse", None),
    "mais": ("20066", "legume", None),
    "tomates-concassees": ("20137", "legume", None),
    "coulis-tomate": ("20260", "legume", None),
    "concentre-tomate": ("20068", "legume", None),
    "lait-coco": ("18041", "autre", None),
    "thon": ("26039", "vpo", None),
    "sardines": ("26034", "vpo", None),
    "flocons-avoine": ("32140", "feculent-pain", None),
    "pesto": ("11179", "autre", None),
    "bouillon": ("11041", "autre", None),
    "farine": ("9435", "autre", None),
    "huile": ("17440", "autre", None),
    "huile-olive": ("17270", "autre", None),
    "vinaigre": ("11220", "autre", None),
    "sauce-soja": ("11104", "autre", None),
    "moutarde": ("11013", "autre", None),
    "sel": ("11058", "autre", None),
    "poivre": ("11015", "autre", None),
    "curry": ("11005", "autre", None),
    "paprika": ("11049", "autre", None),
    "cumin": ("11042", "autre", None),
    "herbes-provence": ("11060", "autre", None),
    "muscade": ("11048", "autre", None),
    "ras-el-hanout": (None, "autre", None),
    "oeufs": ("22000", "oeuf", None),
    "lait": ("19041", "laitage", None),
    "beurre": ("16400", "autre", None),
    "creme": ("19410", "autre", None),
    "emmental": ("12118", "laitage", None),
    "mozzarella": ("19590", "laitage", None),
    "feta": ("12060", "laitage", None),
    "yaourt": ("19593", "laitage", None),
    "fromage-blanc": ("19646", "laitage", None),
    "pate-brisee": ("23410", "feculent-pain", None),
    "pate-pizza": ("37001", "feculent-pain", None),
    "tortillas": ("7815", "feculent-pain", None),
    "pain-mie": ("7111", "feculent-pain", None),
    "poulet-filet": ("36017", "vpo", None),
    "poulet-cuisses": ("36002", "vpo-os", None),
    "viande-hachee": ("6250", "vpo", None),
    "lardons": ("28720", "vpo", None),
    "jambon": ("28900", "vpo", None),
    "saucisses": ("30110", "vpo", None),
    "colin": ("26006", "vpo", None),
    "epinards": ("20083", "legume", None),
    "petits-pois": ("20084", "legume", None),
    "haricots-verts": ("20070", "legume", None),
    "brocoli": ("20204", "legume", None),
    "poelee-legumes": ("20262", "legume", None),
    "pommes-de-terre": ("4008", "feculent", "4003"),
    "patate-douce": ("4101", "feculent", "4102"),
    "carottes": ("20009", "legume", None),
    "oignons": ("20034", "legume", None),
    "ail": ("11000", "autre", None),
    "courgettes": ("20020", "legume", None),
    "poireaux": ("20039", "legume", None),
    "chou-fleur": ("20016", "legume", None),
    "chou": ("20069", "legume", None),
    "courge": ("20138", "legume", None),
    "champignons": ("20056", "legume", None),
    "tomates": ("20276", "legume", None),
    "poivrons": ("20041", "legume", None),
    "salade": ("25604", "legume", None),
    "concombre": ("20019", "legume", None),
    "citron": ("2028", "autre", None),
    "persil": ("11014", "autre", None),
}

# Poids d'une pièce, seulement quand il est connu (étiquette du paquet). Sinon : signalé.
PIECE_GRAMS = {
    "pate-brisee": (230, "étiquette du paquet : rouleau de 230 g"),
    "pate-pizza": (260, "étiquette du paquet : rouleau de 260 g"),
    "oeufs": (50, "hypothèse à vérifier : œuf moyen écalé, ~50 g (le poids n'est pas dans Ciqual)"),
    "tortillas": (40, "hypothèse à vérifier : 40 g par tortilla (poids absent de nos données)"),
}

COLUMNS = {
    "kcal": "Energie, Règlement UE N° 1169/2011 (kcal/100 g)",
    "protein": "Protéines, N x facteur de Jones (g/100 g)",
    "fiber": "Fibres alimentaires (g/100 g)",
}


def number(value):
    text = str(value if value is not None else "").strip().replace(",", ".")
    if text in ("", "-", "traces") or text.startswith("<"):
        return 0.0
    return float(text)


def main(path):
    sheet = openpyxl.load_workbook(path, read_only=True).worksheets[0]
    rows = list(sheet.iter_rows(values_only=True))
    header = [str(h).replace("\n", " ").replace(" 100 g)", "/100 g)") for h in rows[0]]
    header = [h.replace("1169 2011", "1169/2011") for h in header]
    col = {k: header.index(v) for k, v in COLUMNS.items()}
    code_i, name_i, group_i = header.index("alim_code"), header.index("alim_nom_fr"), 4
    foods = {str(r[code_i]): r for r in rows[1:]}

    def food(code):
        r = foods[code]
        return {
            "code": code,
            "name": r[name_i],
            "ciqualGroup": r[group_i],
            "kcal": number(r[col["kcal"]]),
            "protein": number(r[col["protein"]]),
            "fiber": number(r[col["fiber"]]),
        }

    out = {}
    for iid, (code, group, cooked) in MAPPING.items():
        entry = {"group": group}
        if code is None:
            entry["missing"] = "aucun aliment équivalent dans la table Ciqual 2025"
        else:
            f = food(code)
            entry["ciqual"] = {"code": f["code"], "name": f["name"], "group": f["ciqualGroup"]}
            entry["per100g"] = {"kcal": f["kcal"], "protein": f["protein"], "fiber": f["fiber"]}
            if cooked:
                raw_code, cooked_code = cooked if isinstance(cooked, tuple) else (code, cooked)
                raw, done = food(raw_code), food(cooked_code)
                # Rendement à la cuisson : rapport des énergies cru / cuit (la cuisson à l'eau
                # n'ajoute que de l'eau). Ex. pâtes : 364 / 167 = ×2,18.
                entry["cookedYield"] = round(raw["kcal"] / done["kcal"], 3)
                entry["cookedYieldFrom"] = [
                    {"code": raw["code"], "name": raw["name"], "kcal": raw["kcal"]},
                    {"code": done["code"], "name": done["name"], "kcal": done["kcal"]},
                ]
        if iid in PIECE_GRAMS:
            grams, source = PIECE_GRAMS[iid]
            entry["gramsPerPiece"] = grams
            entry["gramsPerPieceSource"] = source
        out[iid] = entry

    reference = food("9811")  # pâtes cuites : référence d'énergie pour pain, pâtes à tarte…
    colin = food("26006")  # 100 g de colin : la portion PNNS la moins riche en protéines
    result = {
        "source": "Anses. 2025. Table de composition nutritionnelle des aliments Ciqual (version du 3 novembre 2025). https://ciqual.anses.fr/ — DOI 10.57745/RDMHWY",
        "cookedPasta": {"code": reference["code"], "name": reference["name"], "kcal": reference["kcal"]},
        "referenceFish": {"code": colin["code"], "name": colin["name"], "protein": colin["protein"]},
        "ingredients": out,
    }
    with open("data/nutrition.json", "w", encoding="utf-8") as fh:
        json.dump(result, fh, ensure_ascii=False, indent=2)
        fh.write("\n")


if __name__ == "__main__":
    main(sys.argv[1])
