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
  - [ ] Stabilisation demandée : lectures/SSR, tests des filtres/liens/dates, contrôles admin et pages desktop/mobile sans données persistantes ; Lot D conditionné à ce contrôle.
- [ ] Lots D–F — favoris, candidatures, suivi.
