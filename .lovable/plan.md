# Audit fonctionnel complet — TERANGA STARTUP (lecture seule)

Aucun fichier, donnée, configuration ni déploiement modifié. Ce document est le livrable : si vous l'approuvez, je n'implémente rien, je le copie seulement en rapport téléchargeable (`/mnt/documents/TERANGA-STARTUP-audit-fonctionnel.md`).

Légende : **V** = vérifié dans le code ; **H** = hypothèse à valider auprès de vrais utilisateurs ; **NV** = non vérifié en conditions réelles (pas de session authentifiée ni de lecture des données de production dans cet audit).

## 1. Navigation actuelle (V)
- En-tête : Accueil, Opportunités, Startups, Formations, Ressources, Écosystème, Actualités, À propos (8 entrées) + icônes Admin, Notifications, Mon espace, Déconnexion.
- Pied de page : reprend Opportunités/Startups/Formations/Ressources, puis « Acteurs » (= /ecosysteme, libellé différent), Espace investisseur, Actualités, Tableau de bord, Diagnostic, Favoris, À propos.
- Constat : 8 entrées en tête, c'est trop ; il y a un doublon de libellé (Écosystème/Acteurs). Diagnostic et Favoris ne sont accessibles que par le pied de page ou le tableau de bord.

## 2. Inventaire par module

| Module / route | État | Valeur | Doublon | Décision | Justification / risques |
|---|---|---|---|---|---|
| Accueil `/` | Opérationnel (V), avec blocs démo étiquetés DemoDataBadge | Élevée | — | AMÉLIORER | Remplacer progressivement les démos par du contenu réel publié. Risque : des démos mal comprises (H) |
| Opportunités `/opportunites`, `/opportunites/$id` | Opérationnel (V) : base publiée, favoris, candidatures | Élevée | — | CONSERVER | Cœur du produit. Le nombre d'opportunités publiées reste NV : une liste vide nuit à la valeur |
| Candidatures `/mes-candidatures`, `/admin-candidatures` | Opérationnel (V), statuts gardés côté base | Élevée | — | CONSERVER | Dépend des opportunités publiées et de la fonction review_application |
| Favoris `/favoris` | Opérationnel (V) | Moyenne | Proche du tableau de bord | REGROUPER dans « Mon espace » | Garder la route : des liens et notifications y pointent |
| Startups `/startups`, `/startups/$id` | **Placeholder/démo** (V) : lit `demo-data.ts`, cartes étiquetées démo | Faible tant que c'est fictif | Avec Espace investisseur et Écosystème | REPORTER (masquer de l'en-tête) | Il n'y a pas d'annuaire réel de startups. Le masquer évite de présenter du fictif. Ne pas supprimer la route (lien depuis l'accueil et l'investisseur) |
| Espace investisseur `/investisseur` | **Placeholder/démo** (V), 51 lignes, données démo | Faible actuellement | Avec Startups | REPORTER | Lié aux offres INVEST (non commercialisées). Le rôle investor existe déjà |
| Écosystème `/ecosysteme`, `/ecosysteme/$slug`, `/proposer-structure`, `/admin-annuaire` | Opérationnel (V) : brouillon forcé, modération et audit | Élevée | Libellé « Acteurs » dans le pied de page | CONSERVER + AMÉLIORER (un seul libellé) | Fiches publiées NV (sept brouillons en mémoire, à préserver). À ne pas mélanger avec les profils individuels |
| Formations `/formations` + 10 routes | Opérationnel (V) : 10 cours, quiz, progression propriétaire | Élevée | Ressources (partiel) | CONSERVER | Persistance connectée/isolation A/B NV. Formation 1 non modifiable (mémoire) |
| Ressources `/ressources` | Partiel (V) : ressources internes, mentions « À compléter » | Moyenne | Formations/Actualités | REGROUPER sous « Apprendre » | Garder la route ; les éléments non documentés restent marqués |
| Actualités `/actualites`, `/actualites/$slug`, `/admin-actualites` | Socle opérationnel (V), **0 article publié** au dernier lot | Moyenne (vide pour l'instant) | — | AMÉLIORER (publier de vrais articles) puis CONSERVER | Une page vide dans la navigation donne une impression d'abandon (H). Programmation manuelle seulement |
| Diagnostic `/diagnostic` | Opérationnel (V) : privé, règles expliquées, suggestions d'opportunités | Élevée (H) | — | CONSERVER, plus visible | Peu exposé aujourd'hui (pied de page). Conçu comme un outil d'orientation, jamais un score caché |
| Tableau de bord `/dashboard`, Profil `/profil`, Notifications | Opérationnel (V) | Élevée | Favoris | CONSERVER comme pivot « Mon espace » | Notifications générées par le serveur |
| À propos `/a-propos` | Partiel (V) : « À compléter » volontaire | Moyenne | — | CONSERVER | Il faut les vrais faits du CEO (équipe, contacts) ; ne rien inventer |
| TERANGA ASSIST (widget) | Opérationnel visiteur (V), authentifié NV | Moyenne | — | CONSERVER | Doit refléter la navigation finale : à mettre à jour si des entrées sont masquées |
| Auth `/connexion`, `/inscription`, mot de passe | Opérationnel (V) | Indispensable | — | CONSERVER | Admin jamais sélectionnable |
| Admin `/admin` (+ annuaire, candidatures, actualités) | Opérationnel (V) : has_role côté serveur (16 fonctions testées en simulation) | Interne | Plusieurs pages admin séparées | REGROUPER visuellement sous /admin (sans changer les routes) | Refus réel non-admin côté serveur NV ; UI PASS manuel |
| Growth AI `/growth` | Opérationnel en interne (V) ; réseaux **non connectés**, aucune publication | Interne | — | CONSERVER (admin seulement) | Ne jamais l'exposer au public ni le présenter comme connecté |
| Nos offres | **Non implémenté** (V) : aucune route ni fichier ; politique mémorisée ; tâche ouverte dans la roadmap | Commerciale | — | REPORTER au lot dédié (déjà validé) | Ne pas écraser la mémoire « Commercial policy » ni la ligne de la roadmap. Aucun paywall entrepreneur |

## 3. Éléments réservés à l'administration (V)
/admin, /admin-annuaire, /admin-candidatures, /admin-actualites, /growth : protégés par la route _authenticated, plus has_role côté serveur et dans la base. Ils sont invisibles dans la navigation publique, et l'icône Admin n'apparaît qu'après vérification du rôle.

## 4. Risques si l'on regroupe ou masque
- Masquer ≠ supprimer : il faut garder toutes les routes, car des liens internes, des notifications, la FAQ d'ASSIST et les tests y renvoient (ex. `/favoris`, `/startups/$id` depuis l'accueil).
- Les tests de navigation (`header-admin.test.tsx`, `growth-navigation.test.tsx`) devront être mis à jour si l'en-tête change.
- Le référencement et les liens déjà partagés : ne renommer aucune URL.
- Il faut mettre ASSIST à jour pour ne pas proposer d'entrée masquée.
- Retirer Startups ou Investisseur de l'accueil sans remplacer les blocs démo laisserait des trous dans la page.

## 5. Navigation simplifiée proposée
```text
En-tête (5) : Opportunités | Apprendre ▾ (Formations, Ressources) | Écosystème | Actualités | À propos
Bouton : Faire mon diagnostic   ·   Connexion / Mon espace ▾ (Tableau de bord, Profil, Candidatures, Favoris, Notifications)
Admin (rôle seulement) : Administration ▾ (Opportunités/candidatures, Annuaire, Actualités, Growth AI)
Masqués jusqu'à des données réelles : Startups, Espace investisseur (routes conservées)
Plus tard : Nos offres (lien dans le pied de page, une fois le lot réalisé)
```

## 6. Priorités recommandées
1. Contenu réel : opportunités publiées, premiers articles, fiches d'écosystème validées (compléter les pages vides avant tout).
2. Simplifier la navigation (section 5), mettre à jour ASSIST et les tests de navigation.
3. Vérifier avec une vraie session : refus non-admin côté serveur, isolation A/B, persistance de la progression.
4. Compléter « À propos » avec les faits fournis par le CEO.
5. Lot « Nos offres » selon la politique mémorisée.
6. Startups/Investisseur : décider après des entretiens utilisateurs (H) s'il faut construire un vrai annuaire de startups avec consentement.

## 7. À ne surtout pas supprimer
Opportunités et candidatures (gardes en base), Formations 1–10 et la progression, Diagnostic, Écosystème avec la modération et les sept brouillons, Actualités et leurs fonctions éditoriales, Growth AI et ses garde-fous d'approbation, rôles/RLS/audit, l'étiquetage DemoDataBadge, la mémoire de politique commerciale et la tâche « Offres » de la roadmap, ainsi que toutes les URL existantes.

## 8. Hypothèses à valider auprès d'utilisateurs (H)
L'intérêt du diagnostic comme porte d'entrée ; la compréhension des étiquettes démo ; le besoin réel d'un annuaire de startups côté investisseurs ; le libellé « Apprendre » face à « Formations » ; la fréquence d'usage des favoris.
