# Emails Brevo : configuration et textes à coller

## 1. Ce qu'il faut créer dans Brevo

1. **Deux listes** (Contacts > Listes) : « Checklist abonnements » et « Liste de courses ». Note leurs identifiants.
2. **Deux attributs de contact** (Contacts > Paramètres > Attributs), de type texte : `SOURCE` et `MENU_URL`.
3. **Un modèle de confirmation double opt-in** (Campagnes > Modèles > Nouveau modèle). Le bouton doit pointer vers `{{ doubleoptin }}`. Note son identifiant.
4. **Deux automatisations** (Automatisations > Créer) déclenchées par « Contact ajouté à une liste » :
   - liste « Checklist abonnements » : envoie l'email 1 avec la checklist en pièce jointe ou en lien ;
   - liste « Liste de courses » : envoie l'email 2 avec le lien `{{ contact.MENU_URL }}`.

## 2. Email de confirmation (double opt-in)

**Objet** : Confirme ton adresse pour recevoir ton cadeau

> Hello !
>
> Tu viens de demander à recevoir un email de Tenir le mois. Pour être sûr·e que c'est bien toi, clique sur le bouton ci-dessous :
>
> **[Je confirme mon adresse]** (lien : `{{ doubleoptin }}`)
>
> Si tu n'es pas à l'origine de cette demande, ignore simplement cet email : tu ne recevras rien.
>
> À tout de suite,
> Tenir le mois

## 3. Email 1 : la checklist des abonnements

**Objet** : Ta checklist des abonnements est là

> Hello !
>
> Merci d'avoir confirmé ton adresse. Voici ta checklist des abonnements : [Télécharger la checklist] (lien vers ton fichier).
>
> Le plus simple : bloque 15 minutes cette semaine, ouvre tes derniers relevés bancaires et passe les abonnements un par un. Pour chacun, une seule question : est-ce que je l'ai vraiment utilisé le mois dernier ?
>
> Tu veux aller plus loin ? Le kit Tenir le mois contient aussi le tableau de budget et le défi 30 jours pour économiser 300 € : https://payhip.com/b/P5lVT
>
> À très vite,
> Tenir le mois
>
> Tu reçois cet email parce que tu as demandé la checklist sur notre site. Désinscription : {{ unsubscribe }}

## 4. Email 2 : la liste de courses

**Objet** : Ton menu de la semaine et ta liste de courses

> Hello !
>
> Comme promis, voici ton menu de la semaine avec la liste de courses rangée par rayon et le coût de chaque portion :
>
> **[Ouvrir mon menu et ma liste]** (lien : `{{ contact.MENU_URL }}`)
>
> Garde ce lien sous la main au magasin : il fonctionne aussi sur ton téléphone.
>
> Petit conseil : avant de partir, vérifie tes placards (huile, épices, riz, pâtes). Tu en as peut-être déjà.
>
> Bonne semaine,
> Tenir le mois
>
> Désinscription : {{ unsubscribe }}
