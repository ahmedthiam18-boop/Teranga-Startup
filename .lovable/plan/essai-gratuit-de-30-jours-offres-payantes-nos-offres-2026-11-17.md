# Essai gratuit de 30 jours — offres payantes « Nos offres »

## Constats (code inspecté)
- `commercial_subscriptions` existe avec le statut `essai`, mais est rattaché à une **organisation (texte)**, pas à un compte utilisateur : impossible aujourd'hui de savoir quel compte a droit à quoi, ni d'empêcher un second essai.
- Toute écriture passe par une fonction admin (`has_role` admin) avec journal d'audit ; aucune écriture utilisateur.
- Les formulaires publics créent seulement des demandes `devis` / `demonstration` (pas de choix d'offre par un compte connecté).
- Aucune fonctionnalité payante n'est aujourd'hui réellement réservée dans l'application : « bénéficier des fonctionnalités de l'offre » ne peut être qu'un **droit enregistré** (statut lisible), pas un déblocage technique, tant que ces fonctionnalités n'existent pas.
- Notifications internes existantes (générées côté serveur, dédupliquées) et planificateur déjà activé (synchronisation des notifications) : les alertes J-7/J-3/J-1 sont faisables **dans l'application** ; aucun email (non configuré).

## Parcours proposé
```text
Compte connecté -> choisit une offre payante -> "Demander l'essai 30 jours" (case explicite)
  -> statut "essai demandé" (aucun avantage)
  -> admin active manuellement (confirmation + note) -> essai actif, J0 = activation, fin = J0+30
  -> alertes in-app J-7, J-3, J-1
  -> échéance : statut "essai expiré", avantages payants suspendus, compte et données intacts
  -> conversion : uniquement par activation admin explicite après accord/paiement hors plateforme
```
Choix proposé : activation **manuelle par l'admin** (cohérent avec la politique « activation explicite, manuelle, auditée »). Alternative à valider : activation immédiate automatique à la demande.

## Règles de sécurité serveur
1. Seul le rôle authentifié peut demander ; `user_id` dérivé de la session, jamais du client.
2. Offre éligible vérifiée en base : active, publique, payante (exclut FREE, offres « sur devis » et sponsoring ponctuel — **à valider**).
3. Aucun déclencheur sur l'inscription ou le profil ; test explicite qui le garantit.
4. Dates calculées uniquement par la base (`trial_started_at = now()`, `trial_ends_at = +30 jours`) ; client ne fournit aucune date ni statut.
5. Anti-abus — **décision à valider** : un seul essai par compte, toutes offres confondues, pour toujours (index unique partiel). Option plus souple : un essai par famille (PRO / INVEST). Pas d'empreinte appareil/IP (données personnelles).
6. Une seule demande en cours par compte ; verrou de ligne contre double soumission.
7. Expiration idempotente côté base (tâche planifiée + recalcul à la lecture), qui ne supprime rien et passe seulement le statut à `expire`.
8. Conversion `actif` réservée aux admins avec confirmation, date, note et audit (règle existante conservée).
9. L'utilisateur lit uniquement sa propre ligne ; notes internes jamais exposées.

## Changements prévus
**Migration additive `0025_commercial_trials`**
- Colonnes nullables sur `commercial_subscriptions` : `user_id uuid`, `trial_requested_at`, `trial_started_at`, `trial_ends_at`, `converted_at`, `source` ('admin' | 'trial_request').
- Statut supplémentaire `essai_demande` (contrainte élargie, valeurs existantes conservées).
- Index unique partiel anti-répétition sur `user_id` où un essai a été demandé.
- Politique de lecture propriétaire (colonnes sûres via fonction dédiée, sans notes).
- Fonctions : `request_commercial_trial(offer_key, consent)`, `get_my_commercial_trial()`, extension de l'action admin (activer essai / convertir / clore), `expire_commercial_trials()` + `sync` des alertes J-7/J-3/J-1 vers `notifications` (catégorie commerciale, clé de dédoublonnage par essai et palier), planifiée quotidiennement.

**Code**
- `src/lib/commercial/model.ts` : éligibilité, constantes 30 jours / paliers, schémas.
- `src/lib/commercial/functions.ts` : fonctions serveur authentifiées demande/lecture ; admin : activation essai, conversion, filtres.
- `src/routes/nos-offres.tsx` : bouton « Essayer 30 jours » sur offres éligibles (connexion requise, mention : aucun prélèvement, paiement explicite pour continuer, données conservées).
- `src/routes/_authenticated/admin-offres.tsx` : onglet « Essais » (demandés, actifs avec jours restants, expirés, convertis) et actions confirmées.
- Affichage du statut d'essai côté utilisateur : petit bloc sur `/nos-offres` (pas de modification du tableau de bord, autre module).

## Tests à ajouter
- `src/test/commercial-trial.test.ts` : calcul J+30 et paliers J-7/J-3/J-1 ; éligibilité (FREE, devis, sponsoring refusés).
- `src/test/commercial-server.test.ts` : visiteur refusé, user_id venant du contexte, consentement requis, second essai refusé, non-admin ne peut ni activer ni convertir.
- Contrôle base en lecture : aucun déclencheur sur création de compte.
- Navigateur : bouton visiteur → connexion ; admin onglet Essais vide. Pas de création de vraie demande sans accord.

## Hors périmètre
Paiement, facturation, email, déblocage technique de fonctionnalités inexistantes, tableau de bord, autres modules, publication.

## Risques
- Rattachement compte ↔ organisation : les abonnements existants restent sans `user_id` (aucune donnée aujourd'hui).
- La suspension des « avantages » reste déclarative tant qu'aucune fonctionnalité payante n'est codée.
- Alertes visibles seulement si l'utilisateur ouvre l'application.

## Décisions à valider
1. Activation manuelle admin (proposé) ou automatique.
2. Anti-abus : un essai par compte à vie (proposé) ou par famille d'offres.
3. Offres éligibles : PRO ×3 et INVEST ×2 (proposé) ; exclure INSTITUTION et sponsoring.

## Périmètre estimé
1 migration, 4 fichiers modifiés, 1 test ajouté + 1 étendu ; effort moyen (une session).
