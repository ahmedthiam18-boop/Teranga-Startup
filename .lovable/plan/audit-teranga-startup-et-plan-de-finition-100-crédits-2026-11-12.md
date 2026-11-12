# Audit TERANGA STARTUP et plan de finition (100 crédits)

Audit en lecture seule, 12 nov. 2026. Ce qui a été lancé : 188/188 tests réussis (24 fichiers) et TypeScript sans erreur. Le lint ne signale aucune erreur de fond, mais 1 451 erreurs de mise en forme corrigeables automatiquement et des avertissements « fast refresh ». Base de données : 3 comptes, 0 opportunité, 0 candidature, 7 organisations (toutes en brouillon, aucune publiée), 0 proposition, aucun stockage de fichiers. Aucun domaine ni email configuré ; rien n'est publié.

## État par domaine

| Domaine | Statut | Détail |
|---|---|---|
| En-tête et navigation | Terminé et vérifié | Header.tsx : captures de 1024 à 1920 px et à 390 px, 7 tests. |
| Visiteur, inscription, connexion, profil | Présent, non testé de bout en bout | connexion, inscription, mot-de-passe-oublie, reset-password, profil. Aucun enregistrement réel relu, aucun test entre deux comptes. |
| Diagnostic | Présent, non testé en réel | /diagnostic : la sauvegarde et la reprise n'ont jamais été vérifiées avec des données. |
| Tableau de bord | Présent, à vérifier | /dashboard : seul l'état vide a été vérifié. |
| Opportunités, favoris, candidatures | Présents, bloqués faute de données | opportunites, favoris, mes-candidatures, admin, admin-candidatures : aucune opportunité réelle publiée. |
| Pièces jointes | Absentes | Aucun stockage privé de fichiers. |
| Alertes et échéances | Présentes, non testées en réel | /notifications et synchronisation quotidienne à 06:00 (heure de Dakar) active. Pas d'email ni de notification push. |
| Annuaire, modération, formulaire public | Incomplet | ecosysteme, admin-annuaire, proposer-structure. Le formulaire public et la modération (tests, navigateur) ne sont pas vérifiés. Les sources des 7 brouillons restent à confirmer par vous. |
| TERANGA GROWTH AI | Présent, à vérifier | Génération IA réelle et validation humaine en place. Le bouton IA et le circuit d'approbation n'ont pas été testés dans l'interface. Aucun réseau social connecté (volontaire). |
| Formations 1 et 2 | Terminées et vérifiées | Quiz de la formation 2 non soumis dans le navigateur. La progression est perdue au rechargement. |
| Formations 3 à 10 | Absentes | |
| Ressources, À propos, Actualités | Absents | Pages « Bientôt disponible ». Aucune coordonnée réelle fournie. |
| TERANGA ASSIST | Absent | Il manque tout : la fenêtre de discussion, la fonction IA côté serveur, des réponses limitées aux contenus du site et la mention de ses limites. |
| Données de démonstration | Encore présentes, étiquetées | Pages Startups et Investisseur, aperçus de l'accueil. |
| Rôles et sécurité | Présents, à vérifier | Rôle admin vérifié côté serveur, règles d'accès en place sur toutes les tables. Refus d'un non-admin et cloisonnement entre comptes jamais testés en session réelle ; analyse de sécurité non relancée. |

## Ce qui dépend de vous
- **Opportunités :** au moins une opportunité officielle à publier (source, lien, date).
- **Annuaire :** la confirmation des sources des 7 brouillons.
- **À propos :** le texte de présentation et les coordonnées réelles.
- **Tests :** l'accord pour créer un second compte de test, non administrateur.
- **Pièces jointes :** l'accord pour un stockage privé (types de fichiers, taille maximale).
- **Formations 3 à 10 :** les titres voulus.
- **Lancement :** votre feu vert pour publier.

## Lots (total 86 crédits + 14 de réserve)

| Lot | Zones | Résultat attendu | Dépendance | Tests | Crédits |
|---|---|---|---|---|---|
| 1. Clôture annuaire et nettoyage | ProposalModeration, admin-annuaire, proposer-structure, mise en forme automatique | Formulaire public et modération vérifiés ; lint propre | aucune | test des propositions, navigateur visiteur et admin | 8 |
| 2. Progression des formations | nouvelle table de progression, composants des formations | Progression sauvegardée par compte et reprise de lecture | aucune | test des règles, navigateur 1280/390, quiz formation 2 | 12 |
| 3. Ressources et À propos | ressources.tsx, a-propos.tsx | Guides et modèles tirés des formations, liens officiels déjà vérifiés, contacts marqués « à compléter » | vos textes et contacts | navigateur | 9 |
| 4. TERANGA ASSIST | fonction IA côté serveur, fenêtre de discussion | Oriente vers les pages et formations existantes, sans données privées | Lovable AI déjà disponible | tests refus et erreurs, navigateur | 16 |
| 5. Parcours complet et sécurité | corrections seulement si besoin | Tout le parcours testé avec deux comptes ; analyse de sécurité | second compte, une opportunité réelle | navigateur, lectures en base | 12 |
| 6. Pièces jointes privées | stockage, mes-candidatures, admin-candidatures | Fichiers visibles seulement par le candidat et l'admin | votre accord | tests de validation et d'accès | 14 |
| 7. Catalogue 3 à 10 | formations.tsx, academy.ts | Cartes « en préparation », sans contenu inventé | vos titres | 1 test | 5 |
| 8. Préparation du lancement | titres et descriptions des pages, contrôle final | Prêt à publier, sur votre accord uniquement | votre feu vert | build, navigateur | 10 |

Ordre : 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8. Pour économiser, on peut traiter 1 et 2 dans une même demande, puis 3 et 7 ensemble. Actualités reste hors budget tant qu'il n'y a pas de source réelle. Aucun lot ne publie ni ne déploie.

## Détails techniques
- Progression : table `learning_progress (user_id, course_slug, lesson_id, completed_at)`, règles d'accès propriétaire, fonction serveur authentifiée.
- Assist : createServerFn + Lovable AI Gateway, contexte issu de `academy*.ts` et des textes des pages, gestion des erreurs 429/402.
- Pièces jointes : bucket privé, chemins `user_id/application_id/`, règles propriétaire + admin, liens signés.
