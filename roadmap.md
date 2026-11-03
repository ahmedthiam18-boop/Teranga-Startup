# TERANGA STARTUP

- [x] Détection admin du Header via has_role authentifié, cache par identité et reprise sur erreur ; rôle existant confirmé en lecture seule, lien desktop/mobile vers Growth et disparition après déconnexion vérifiés ; 35 tests réussis, lint ciblé 0 erreur/4 avertissements, compilation automatique OK ; panne initiale non reproduite dans une session neuve.
- [x] Header : défaut d’affichage reproduit (actions masquées sous 1280 px, débordement de 177 px à 1280 px) ; lien admin confirmé visible sans ouvrir le menu mobile, navigation desktop repliable sur deux lignes, 7 tests de régression du Header.

- [x] Restore preview and preserve existing authentication.
- [x] Build admin-only Growth AI with strict access, human approval, drafts and immutable audit history.
- [ ] Connect real AI generation; add all requested Growth views and manual analytics.
- [ ] Test admin/non-admin access, approval lifecycle and main pages on desktop/mobile.
- [x] Audit opportunities, favorites and applications; document the next implementation lot without publishing.
- [x] Lot A — socle base opportunités, favoris, candidatures (tables, RLS, transitions, review_application).
- [ ] Lot B — enregistrement atomique, contrôles admin/public, tests et aperçu.
  - [x] Fonction atomique appliquée, annulation complète d'une création invalide vérifiée sans ligne conservée ; 28 tests, lint ciblé, compilation automatique et aperçu admin desktop/mobile OK.
  - [ ] Remplacement réussi de critères existants et parcours d'un vrai non-admin : bloqués par l'absence de données réelles et l'interdiction de créer des données de contrôle ; connexion SQL sans droit SET ROLE.
- [ ] Lot C — lecture publique réelle, recherche, filtres et fiche.
  - [x] Lectures/SSR, normalisation, critères, URLs, dates, pagination hors plage et reprise sur erreur ; tests lecteurs/unitaires en mémoire et parcours liste vide/recherche/page 2/404/admin invalide/mobile réussis ; compilation automatique OK.
  - [ ] Fiche remplie réelle, filtre/pagination sur résultats, publication→lecture et invisibilité de brouillon existant : aucune opportunité réelle disponible, aucune fixture persistante autorisée.
  - [ ] Durcissement identifié du Lot B : invariant de publication et changement de statut atomique (actuellement contrôle serveur puis UPDATE séparé) ; aucune migration ajoutée dans ce lot.
- [ ] Lot D — favoris : boutons/cartes/fiche, page privée et fonctions owner-scoped implémentés ; 5 tests de règles, page vide authentifiée vérifiée. Ajout/relecture/retrait en réel et isolation non-admin bloqués par base vide et second compte absent.
- [ ] Lots D–F — favoris, candidatures, suivi.
- [ ] Lot Candidatures — implémenté, validation complète ouverte.
  - [x] Schéma réel inspecté ; migrations additives 0006/0007 appliquées et présence vérifiée ; unique utilisateur/opportunité conservé, RLS intactes, audit sans écriture utilisateur, garde review réservée aux admins confirmés.
  - [x] Fonctions authentifiées et validations : 86/86 Vitest, bun test ciblé 12/12, lint ciblé propre ; compilation/typecheck automatiques build OK. Lint global : 1152 erreurs de formatage et 10 avertissements préexistants/non corrigés hors périmètre.
  - [x] Aperçu avec session admin existante à 1280/390 px : dashboard → Mes candidatures, listes candidat/admin vides, dossier absent en erreur sûre ; visiteur redirigé connexion, aucun débordement ni erreur runtime. 9 contrôles API réels de refus/lecture vide réussis, aucune ligne créée.
  - [ ] Parcours dossier rempli, critères, soumission/retrait/décision/audit et concurrence en réel : aucune opportunité disponible. Isolation candidat A/B et refus non-admin en session réelle : un seul compte admin, aucun compte créé. Tests de handlers en mémoire ne remplacent pas ces contrôles.
  - [x] Contrôle du 3 nov. 2026 : rien recréé ; 86/86 Vitest, bun test ciblé 12/12 (le test serveur dépend de Vitest), lint ciblé 0, typecheck 0 erreur. Base : 0 opportunité, 0 candidature, 1 compte.
  - [ ] Pièces jointes non implémentées : aucun stockage privé configuré. Aucun statut « informations complémentaires » ajouté (absent du modèle). Aucun envoi externe, changement Growth/Header ni publication.
- [x] Profil (3 nov. 2026) : page existante consolidée — enregistrement limité au nom/téléphone avec confirmation de ligne, indicateur des champs à compléter, reprise sur erreur, date de mise à jour ; bug corrigé (l'exemple +221 77 123 45 67 était refusé). 91/91 Vitest (5 nouveaux), lint ciblé 0, typecheck 0, build OK ; navigateur 1280/390 : accès depuis Mon espace, validation, aucun débordement, visiteur redirigé. Enregistrement réel non exécuté pour ne pas modifier le compte.
- [ ] Profil entrepreneurial (secteur, stade, région, description) : colonnes absentes ; migration additive proposée dans le plan, non appliquée.
- [ ] Annuaire de l'écosystème : aucune table structures/startups/investisseurs ni donnée réelle ; besoin documenté, rien construit.
