# Audit TERANGA STARTUP et plan de finition (budget 100 crédits)

Audit en lecture seule, 12 nov. 2026. Exécuté : 188/188 tests réussis (24 fichiers), TypeScript 0 erreur, lint 0 erreur bloquante mais 1 451 erreurs de mise en forme automatique et des avertissements « fast refresh ». Base de données : 3 comptes, 0 opportunité, 0 candidature, 7 organisations (toutes en brouillon, 0 publiée), 0 proposition, aucun espace de stockage de fichiers.

## État par domaine

| # | Domaine | Statut | Détail |
|---|---|---|---|
| 1 | En-tête et navigation | Terminé et vérifié | Header.tsx : icônes seules dès 1024 px, menu mobile ; captures 1024 à 1920 et 390 px, 7 tests. |
| 2 | Visiteur, inscription/connexion, profil, tableau de bord | Présent, à vérifier | connexion, inscription, mot-de-passe-oublie, reset-password, profil, dashboard. Pas encore d'inscription réelle de bout en bout, ni d'enregistrement de profil relu, ni de test entre deux comptes. |
| 3 | Opportunités, favoris, candidatures | Présent, bloqué par l'absence de données | opportunites.index/$id, favoris, mes-candidatures, admin, admin-candidatures. Aucune opportunité réelle publiée, donc parcours complet non testé. Pièces jointes : **absentes** (aucun stockage privé). |
| 4 | Alertes et échéances | Présent, à vérifier | notifications, synchronisation quotidienne à 06:00 (Dakar) active ; aucune alerte réelle générée. Pas d'email/push (aucun domaine email). |
| 5 | Annuaire et modération | Incomplet | ecosysteme, admin-annuaire, proposer-structure. La migration des propositions publiques est appliquée, mais les tests et la vérification navigateur de la modération restent ouverts (roadmap). Les 7 fiches sont en brouillon : la source de chacune reste à confirmer par vous. |
| 6 | Formations | Formations 1 et 2 : terminées et vérifiées. Catalogue 3 à 10 : **absent**. Progression : **incomplète** | La progression ne survit pas au rechargement (aucune sauvegarde par compte). Quiz de la formation 2 non soumis en navigateur. |
| 7 | Ressources, guides, modèles | Absent | ressources.tsx affiche « Bientôt disponible ». |
| 8 | À propos et contact | Absent | a-propos.tsx affiche « Bientôt disponible » ; aucune coordonnée réelle fournie. Actualités : également « Bientôt disponible ». |
| 9 | TERANGA GROWTH AI | Présent, à vérifier | growth.tsx : génération IA réelle côté serveur, validation humaine, journal. Réseaux sociaux non connectés (volontairement) ; bouton IA et cycle d'approbation non testés dans l'interface. |
| 10 | TERANGA ASSIST (chatbot) | Absent | Aucun code. Il manque l'interface de conversation, la fonction serveur IA, des réponses fondées uniquement sur les contenus réels du site, des limites d'usage et une mention claire de ses limites. |
| 11 | Admin, rôles, sécurité | Présent, à vérifier | Rôle admin via has_role ; protections et accès restreints aux propriétaires sur toutes les tables. Refus d'un non-admin et cloisonnement entre deux comptes jamais testés en session réelle. Startups et Investisseur : pages de démonstration étiquetées. Analyse de sécurité non relancée. |

## Ce qui nécessite une action de votre part
- **Données réelles** : au moins une opportunité officielle (source, lien, date) à publier vous-même, et la confirmation des sources des 7 fiches de l'annuaire.
- **Contenus institutionnels** : texte de présentation, email ou téléphone de contact, mentions légales. Je n'en inventerai aucun.
- **Compte de test** : autoriser la création d'un second compte non-admin pour les tests de cloisonnement.
- **Pièces jointes** : accord pour créer un stockage privé de fichiers (types de fichiers, taille maximale).
- **Formations 3 à 10** : les titres voulus. Sinon, le catalogue n'affichera que celles qui existent.

## Lots proposés (estimations indicatives)

| Lot | Contenu | Crédits |
|---|---|---|
| 1 | Clôturer la modération de l'annuaire (tests, navigateur admin/visiteur), corriger la mise en forme automatique | 8 |
| 2 | Sauvegarde de la progression des formations par compte (base + protections), reprise de lecture, test du quiz de la formation 2 | 12 |
| 3 | Pages Ressources (guides et modèles issus du contenu existant, liens officiels déjà vérifiés) et À propos, avec emplacements de contact signalés « à compléter » | 10 |
| 4 | TERANGA ASSIST : chatbot côté serveur, réponses limitées aux pages et formations du site, accessible et responsive | 18 |
| 5 | Pièces jointes privées aux candidatures (stockage, règles d'accès, validation des fichiers), après votre accord | 14 |
| 6 | Vérification de bout en bout avec un second compte : inscription, profil, favoris, candidature, décision admin, alerte, cloisonnement ; analyse de sécurité | 12 |
| 7 | Catalogue 3 à 10, selon les titres que vous fournirez | 8 |
| Marge | Corrections et imprévus | 18 |

Total : 100. Ordre recommandé : 1 → 2 → 3 → 4 → 6 → 5 → 7. Les lots 5 et 7 attendent vos réponses. Actualités reste hors budget tant qu'aucune source réelle n'existe.

## Détails techniques
- Progression des formations : table propriétaire `learning_progress (user_id, course_slug, lesson_id, completed_at)`, protections propriétaire, fonction serveur authentifiée ; le visiteur garde l'état temporaire de la page.
- Assist : createServerFn appelant le Lovable AI Gateway, contexte construit à partir de `academy*.ts` et des textes des pages, sans données privées, limite de longueur et gestion des erreurs 429/402.
- Pièces jointes : bucket privé, chemins `user_id/application_id/`, règles d'accès stockage propriétaire + admin, liens signés.
- Rien n'est publié ni déployé dans aucun lot.
