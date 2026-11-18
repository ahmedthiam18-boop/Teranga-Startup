# TERANGA INSIGHTS — tableau de bord décisionnel admin

## Audit (constaté en lecture seule, 18/11/2026)
- **Comptes** : `profiles` (rôle produit entrepreneur/startup/investor/partner, date de création). 3 comptes aujourd'hui. Rôle admin dans `user_roles` avec la vérification `has_role` côté serveur, déjà utilisée par toutes les pages admin.
- **Profils entrepreneurs** : `entrepreneur_profiles` (secteur, stade, région, description, site, public). 0 ligne. **Pas de département ni de commune** dans les données.
- **Diagnostic** : `entrepreneur_diagnostics` (réponses, statut, date de fin). 1 diagnostic terminé.
- **Structures** : `ecosystem_organizations` (7 brouillons, statut, catégorie, région) et `ecosystem_proposals`.
- **Opportunités** : `opportunities` (0 publiée), `favorites` et `applications` avec leur historique `application_events` (0 ligne). **Aucune mesure des consultations.**
- **Formations** : `learning_progress` (leçons terminées, 3 lignes). **Pas d'inscription, de résultat de quiz ni d'attestation** (règle du projet : les quiz restent temporaires et il n'y a pas d'attestation).
- **Commercial** : `commercial_requests`, `commercial_subscriptions` (statuts manuels), `commercial_trials`, `commercial_audit`. **Aucune table de paiements** et aucun prestataire de paiement.
- **Visiteurs** : les statistiques d'audience de l'hébergement existent mais sont à zéro (site non publié). Elles comptent des visites, pas des personnes uniques, et l'application ne peut pas les lire. **Aucun événement de suivi** n'est envoyé par l'application aujourd'hui.
- **Objectif du projet** : « Candidatures soumises à des opportunités publiées chaque mois ». C'est mesurable via `applications.submitted_at` : ce sera l'indicateur vedette.

## Indicateurs : source et fiabilité
Niveaux de fiabilité : **A** = donnée certaine en base ; **B** = déclarative ou partielle ; **C** = indisponible tant que l'instrumentation manque.

| Section | Indicateur | Source | Fiabilité |
|---|---|---|---|
| Vue générale | Comptes, nouveaux comptes par période, croissance | profiles.created_at | A |
| Vue générale | Activité (comptes ayant agi sur la période) | max des dates : candidatures, favoris, progression, diagnostic | B (approximation, pas de journal de connexion) |
| Entrepreneurs | Répartition secteur / région / stade | entrepreneur_profiles | B (déclaratif) |
| Entrepreneurs | Maturité | entrepreneur_diagnostics (règles existantes) | B |
| Entrepreneurs | Complétude du profil | champs remplis / total | A |
| Entrepreneurs | Département / commune | absent | C : nécessite un champ facultatif (décision à valider) |
| Visiteurs | Visites, pages vues, sources, pays, appareils | statistiques de l'hébergement | C dans l'app : affichées dans Lovable seulement ; lien proposé |
| Visiteurs | Visiteurs uniques | aucune | C : pas d'identifiant persistant sans consentement |
| Visiteurs | Typologie | rôle déclaré des comptes connectés seulement | B, étiquetée « déclarée » ; visiteur anonyme = « non déterminé », jamais déduit |
| Structures | Nombre, statut de validation, propositions | ecosystem_organizations, ecosystem_proposals | A |
| Opportunités | Favoris, candidatures, statuts, acceptées | favorites, applications, application_events | A |
| Opportunités | Consultations | absent | C : instrumentation agrégée |
| Formations | Apprenants actifs, leçons terminées, progression par formation | learning_progress | A |
| Formations | Inscriptions, réussite, attestations | absent par conception | Non affiché (expliqué) |
| Commercial | Demandes devis/démo | commercial_requests | A |
| Commercial | Abonnements par statut | commercial_subscriptions | A (statuts manuels) |
| Commercial | Essais demandés / activés / expirés / convertis | commercial_trials | A |
| Commercial | Chiffre d'affaires encaissé | **aucun paiement confirmé** | Affiché « 0 FCFA, aucun paiement enregistré », jamais estimé |
| Acquisition | Comptes -> profils complétés -> actifs/récurrents | profiles, entrepreneur_profiles, activité | A / B |
| Acquisition | Visiteurs -> comptes | absent | C |

## Étapes
1. **Agrégats côté base (migration additive)** : une fonction admin `insights_summary(période, région, secteur, type de compte)`, protégée par `has_role` et non exécutable par les visiteurs. Elle ne renvoie que des nombres. Les groupes de moins de 3 personnes sont masqués (« < 3 ») pour éviter la ré-identification.
2. **Fonction serveur** `getInsights` : authentification obligatoire, contrôle admin explicite, validation des filtres.
3. **Page `/admin-insights`** (protégée) : lien depuis l'administration et le menu admin existant, avec un onglet par section 1 à 8. Filtres période / région / secteur / type de compte. Chaque indicateur porte un badge de fiabilité (A/B/C) et sa source ; les indicateurs C affichent « Donnée non collectée » au lieu d'un chiffre. Graphiques avec le composant de graphiques déjà présent dans le projet, si disponible.
4. **Exports** : CSV (natif) et un export ouvrable dans Excel (CSV UTF-8 avec BOM, sans dépendance). PDF via la mise en page d'impression du navigateur (« Imprimer / enregistrer en PDF »). Agrégats uniquement.
5. **Instrumentation minimale (étape séparée, à valider)** :
   - Événements anonymes `project.opportunity_viewed` (identifiant de l'opportunité) et `project.application_submitted`, via le suivi intégré de Lovable : sans donnée personnelle, consultables par l'outil d'analyse. Ces chiffres apparaîtront dans le rapport Lovable, pas dans la page admin, faute d'accès serveur à ce flux.
   - Option base de données : un compteur journalier agrégé des consultations d'opportunités (opportunité, jour, nombre), sans identifiant visiteur ; il alimenterait la section Opportunités.
6. **Paiements** : aucun travail. La structure future (paiement confirmé = montant, offre, date, référence) n'est notée que comme prérequis du chiffre d'affaires.
7. **Tests** : refus visiteur et non-admin, filtres invalides rejetés, masquage des petits groupes, chiffre d'affaires = 0 sans paiement, aucun champ personnel (email, nom, identifiant) dans la réponse, format CSV.

## Validation
- Un non-admin et un visiteur reçoivent un refus côté serveur (testé directement, pas seulement par l'interface).
- Chaque chiffre affiché est recalculé à la main par une requête en lecture et correspond.
- Aucun nom, email ou identifiant dans la page ni dans les exports.
- Les modules existants sont inchangés (diff limité aux nouveaux fichiers, au lien de menu et à une migration).
- Build, tests et rendu desktop/mobile vérifiés ; aucune donnée créée et aucune publication.

## Risques
- Peu de données aujourd'hui : la page sera presque vide, ce qui est normal ; tout volume affiché est réel.
- L'activité est approximative tant qu'il n'existe pas de journal de connexion.
- Les visiteurs uniques et la conversion visiteurs -> comptes restent indisponibles sans un consentement explicite et un identifiant anonyme. **Décision à valider** : accepter ce manque (proposé) ou ajouter un bandeau de consentement.
- Département / commune : nécessite un champ de profil facultatif, qui toucherait le module profil (hors périmètre sauf accord).

## Décisions à valider
1. Seuil de masquage des petits groupes : 3 (proposé).
2. Instrumentation : événements Lovable seulement, ou aussi le compteur agrégé en base.
3. Ajout d'un champ département/commune au profil (plus tard, hors de ce lot).

## Périmètre estimé
1 migration (fonction agrégée et compteur optionnel), environ 4 nouveaux fichiers (fonctions, page, export, tests), 1 lien de menu. Effort moyen à élevé.
