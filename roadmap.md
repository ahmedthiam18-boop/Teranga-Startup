# TERANGA STARTUP

- [ ] Fiabiliser la détection admin du Header et vérifier le lien desktop/mobile sans modifier les permissions.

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
- [ ] Lots D–F — favoris, candidatures, suivi.
