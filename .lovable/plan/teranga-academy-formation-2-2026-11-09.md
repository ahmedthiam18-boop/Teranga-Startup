# TERANGA ACADEMY — Formation 2

## Formation à intégrer
- Remplacer la page d’attente de l’Academy par un catalogue avec la formation 2 « Créer et formaliser son entreprise au Sénégal », accessible depuis l’accueil et `/formations`.
- Créer une page dédiée comprenant six modules : cadrer son activité ; choisir sa forme juridique ; préparer son dossier ; comprendre RCCM et NINEA ; organiser ses obligations après création ; construire son plan de formalisation.
- Chaque module comporte deux leçons, un exercice concret et un quiz corrigé avec explications. Ajouter un quiz de synthèse et une checklist personnelle.
- Les exercices sont pédagogiques, pas des démarches administratives envoyées. Aucun certificat officiel, création d’entreprise réelle ou sauvegarde Cloud ne sera annoncé.
- Pour cette première version, la progression reste dans la session de consultation ; aucune donnée personnelle n’est envoyée ni conservée durablement.

## Informations officielles
- Sources consultées le **9 novembre 2026** : APIX (création d’entreprise), OHADA (sociétés commerciales et droit commercial général), DGID (NINEA et déclaration d’existence).
- Afficher les liens officiels et dates de vérification auprès des leçons concernées et dans une bibliographie.
- Distinguer RCCM, identification NINEA et déclaration d’existence ; préciser que la liste des pièces dépend de la forme juridique et de la situation.
- Ne pas annoncer de frais ni de délai de traitement. Le délai légal de déclaration d’existence de **20 jours**, explicitement confirmé par la DGID, pourra être expliqué avec sa source.
- La fiche historique Sénégal Services sur l’IPRES redirige aujourd’hui vers un portail sans son contenu : ne pas reprendre ses anciennes pièces ni modalités comme vérifiées. Orienter vers une confirmation auprès des organismes sociaux sans détailler de procédure non vérifiée.
- Contenu d’orientation pédagogique, sans avis juridique personnalisé ni garantie de conformité ou de financement.

## Détails techniques
- Contenu typé dans un module Academy indépendant des données fictives ; conserver les autres exemples existants avec leur étiquette de démonstration.
- Réutiliser les boutons, formulaires et couleurs du projet ; créer une page de formation dédiée avec navigation entre leçons, réponses aux exercices et corrections des quiz.
- Ne modifier ni les rôles, ni les règles d’accès, ni les sept fiches de l’annuaire. Corriger uniquement d’éventuelles erreurs bloquant l’aperçu si elles sont confirmées.
- Documenter la structure dans `AGENTS.md` et l’avancement réel dans la roadmap.

## Vérifications
- Tests ciblés sur la correction des quiz, les réponses absentes et le calcul de progression ; exécuter la suite existante et le lint des fichiers modifiés.
- Vérifier le parcours accueil → Academy → formation → leçon → exercice → quiz sur ordinateur et mobile.
- Consulter les résultats automatiques de compilation ; signaler honnêtement toute vérification empêchée ou crédit bloquant une édition.
- Aucune publication, aucun déploiement et aucune migration nécessaires.

<!-- Previous plan retained below. -->

# Proposer une structure : collecte publique et modération privée

## Existant confirmé
- Annuaire public : `/ecosysteme`, `/ecosysteme/$slug`, lecture par `listDirectory` et `getDirectoryEntry`, uniquement fiches publiées et vérifiées.
- Gestion existante : `/admin-annuaire`, contrôle admin serveur par `has_role`, fiches et historique privés.
- Sept organisations sont toujours en brouillon, avec `verified_at = NULL`. Elles ne seront pas modifiées.
- Catégories réutilisées : incubateur, accelerateur, accompagnement, investisseur, financeur, partenaire, startup.

## Parcours proposé
1. Ajouter un lien « Proposer une structure » dans l’annuaire vers un formulaire public dédié, sans compte obligatoire.
2. Demander nom officiel, catégorie, ville, région, site officiel, description factuelle et URL de source. Tous les champs sont requis ; aucun contact, logo, statut ni champ de vérification n’est demandé.
3. Confirmer uniquement la réception pour examen, jamais la validation ou la publication. Aucun accès public à la file de propositions ou aux décisions.
4. Ajouter une section « Propositions reçues » dans Gestion de l’annuaire : filtres en attente/approuvées/rejetées, détail, notes internes et historique.
5. Décision explicite : approuver crée une fiche **en brouillon**, avec source fournie à vérifier et sans date de vérification ; rejeter exige un motif. Une proposition traitée ne peut plus recevoir une seconde décision.
6. La fiche approuvée suit ensuite le processus de vérification/publication existant, sans aucun raccourci.

## Sécurité et détails techniques
- Migration additive : table de propositions distincte et table d’événements immuables, droits explicites et RLS admin-only pour toute lecture.
- Dépôt via fonction publique à arguments strictement limités, sans droits directs d’écriture sur les tables ; validation en navigateur, serveur et base. Aucun champ public permettant de choisir statut, auteur, notes, décision ou fiche cible.
- Décision via fonction SQL transactionnelle : `has_role(auth.uid(), 'admin')`, verrou de proposition, transition depuis « en attente » seulement, création du brouillon et audit dans une même transaction. Auteur de la fiche = administrateur authentifié.
- Limitation des longueurs, URLs http(s) sans identifiants, texte brut sans HTML, requêtes paramétrées ; protection contre doublons de soumission et soumissions répétées. Aucun téléchargement automatique de source ni API externe.
- Les notes internes et motifs sont accessibles uniquement aux administrateurs ; modifications de notes journalisées par fonction dédiée. Aucun droit de modification/suppression directe du journal.
- Réutiliser les composants de formulaire, catégories, routes et contrôles d’accès existants ; ne changer ni les rôles ni les politiques des tables existantes.

## Vérifications et limites
- Tests ciblés : validation, champs supplémentaires interdits, URLs dangereuses/injections, dépôt anonyme, refus non-admin, décisions et rejet avec motif, double décision/approbation idempotente, absence de publication automatique et audit privé.
- Exécuter suite Vitest et lint ciblé ; consulter les résultats automatiques de typage/compilation sans lancer de build manuel.
- Contrôles réels de droits et métadonnées de migration ; comparaison des sept brouillons avant/après.
- Navigateur 1280/390 : formulaire public, validation, accès admin à la file et redirection visiteur. Aucun faux compte ou proposition persistante créé pour tester. Le parcours rempli approbation/rejet et le refus avec un véritable second compte resteront explicitement non vérifiés si aucune proposition réelle n’existe.
- Rien publié ni déployé ; pas d’envoi externe. Rapporter les fichiers, migration, tests réellement passés et limites.

<!-- Historical plan below, retained for reference. -->

# Lot suivant : Opportunités, Favoris et Candidatures

## 1. Audit de l'existant (vérifié)

Compte admin : ahmedthiam18@gmail.com existe et a le rôle `admin` dans `user_roles` (c'est le seul compte).

| Élément | État actuel |
|---|---|
| `/opportunites` (liste) | Filtres sur 6 fiches **fictives** provenant de `src/lib/demo-data.ts` (`isDemo: true`) |
| `/opportunites/:id` | Fiche démo : critères listés en texte, score de compatibilité fictif (`matchScore` codé en dur), bouton « Candidater (bientôt disponible) » désactivé |
| `OpportunityCard`, `MatchScore`, `StatusBadge`, `DemoDataBadge` | Branchés sur les données démo ; le statut est calculé à partir de la date limite |
| `/favoris` | Page « bientôt disponible », aucune sauvegarde |
| Candidatures | Inexistantes (ni page, ni table) |
| `/dashboard` | Profil réel (rôle, e-mail) + 3 exemples d'opportunités démo, explicitement signalés |
| `/diagnostic` | Page « bientôt disponible » |
| `/investisseur` | Page de présentation, sans données métier |
| `/admin` | Page « bientôt disponible » (gestion des opportunités non construite) |
| Partenaire / structure | Rôle `partner` dans le profil uniquement, aucun écran dédié |

Base de données : seules `profiles`, `user_roles` et les 9 tables `growth_*` existent. **Aucune table opportunités, favoris ou candidatures.** Les fonctions `has_role` et `profiles_guard` sont réutilisables.

## 2. Réel ou démonstration

- Les vraies opportunités vivront dans une table `opportunities` créée et publiée **uniquement par un admin**, avec la source et la date de vérification.
- Les fiches démo restent dans le code, toujours badgées « Démo », et sont affichées **seulement quand aucune vraie opportunité n'est publiée**, dans une section séparée.
- On ne pourra jamais ajouter aux favoris une fiche démo, ni candidater à une fiche démo (identifiants `demo-*` refusés à la saisie et par la base, qui n'accepte que les UUID existants).
- Le score de compatibilité fictif est retiré des vraies fiches. Il est remplacé par une auto-vérification de l'éligibilité, sans pourcentage inventé.

## 3. Modèle de données proposé

```text
opportunities (admin écrit, public lit si publiée)
  id uuid PK, title, organization, type (enum), sector, region,
  summary, amount_text, deadline date, official_url, source,
  verified_at, status enum(draft|published|archived),
  created_by, created_at, updated_at
opportunity_criteria
  id, opportunity_id FK cascade, label, position
favorites
  user_id uuid, opportunity_id FK cascade, created_at
  PK (user_id, opportunity_id)
applications
  id uuid PK, user_id, opportunity_id FK restrict,
  status enum(draft|submitted|under_review|accepted|rejected|withdrawn),
  pitch text, criteria_answers jsonb, submitted_at,
  reviewed_by, review_note, created_at, updated_at
  UNIQUE (user_id, opportunity_id)
application_events (historique en lecture seule)
  id, application_id, from_status, to_status, actor_id, note, created_at
```

Les identifiants utilisateur sont de simples UUID, sans clé étrangère vers `auth.users` (règle du projet).

## 4. Sécurité (RLS et règles côté serveur)

- `opportunities` et `opportunity_criteria` : tout le monde lit si `status = 'published'` ; un admin lit et écrit tout (`has_role`).
- `favorites` : un utilisateur connecté ne peut lire, ajouter ou supprimer que ses propres lignes (`user_id = auth.uid()`) ; pas de modification ; uniquement sur une opportunité publiée.
- `applications` :
  - Le candidat lit les siennes. Il crée seulement un brouillon sur une opportunité publiée et non clôturée.
  - Il modifie seulement ses brouillons, peut soumettre (`draft → submitted`) ou retirer (`submitted → withdrawn`).
  - Le candidat ne peut jamais choisir `under_review`, `accepted` ou `rejected`.
- Un déclencheur côté base fige `user_id`, horodate les étapes, applique les transitions autorisées et écrit `application_events`.
- Les décisions admin passent par une fonction `review_application` (vérification du rôle admin, motif obligatoire en cas de refus).
- `application_events` : lecture par le propriétaire de la candidature et par les admins ; aucune écriture directe.
- Les droits d'accès sont accordés table par table au strict nécessaire (lecture publique seulement pour les opportunités publiées).

## 5. Parcours

**Entrepreneur / startup :**

```text
consulter (liste réelle + filtres) -> fiche -> vérifier l'éligibilité (cases par critère)
-> ajouter aux favoris -> préparer un brouillon de candidature -> soumettre
-> suivre le statut et l'historique dans « Mes candidatures » et sur le tableau de bord
```

- Un visiteur non connecté voit les fiches. Le bouton « Se connecter pour sauvegarder / candidater » revient à la fiche après connexion.
- Le lien officiel de l'organisme reste affiché : Teranga oriente et n'affirme pas transmettre le dossier à l'organisme.

**Admin :** `/admin` gère les opportunités (créer, modifier, publier, archiver), consulte les candidatures reçues et change leur statut avec une note.

**Investisseur / partenaire :** aucune fonctionnalité nouvelle dans ce lot (rien n'existe aujourd'hui). Ils peuvent consulter et mettre en favori comme les autres comptes connectés. Les espaces dédiés sont reportés.

## 6. Ordre d'implémentation (petits lots)

1. **Lot A — Socle base de données** : migration des tables, statuts, droits, déclencheurs, `review_application` ; contrôles directs en base des refus d'accès.
2. **Lot B — Administration des opportunités** : formulaire admin dans `/admin` (vérifié côté serveur), brouillon puis publication. Prérequis pour avoir des données réelles.
3. **Lot C — Lecture publique** : `/opportunites` et la fiche lisent les opportunités publiées ; repli démo séparé ; balises de partage par fiche.
4. **Lot D — Favoris** : bouton cœur sur les cartes et la fiche, page `/favoris` réelle avec rappel des dates limites et états vide/chargement/erreur.
5. **Lot E — Éligibilité et candidatures** : auto-vérification, brouillon, soumission, retrait, page « Mes candidatures », historique.
6. **Lot F — Suivi admin et tableau de bord** : liste des candidatures et décisions admin ; tableau de bord affichant favoris, candidatures et échéances réels.

Chaque lot se termine par la compilation, les tests et un parcours Playwright.

## 7. Tests à ajouter

- Unitaires (Vitest) : règles de transition des candidatures (refus des statuts réservés à l'admin, soumission seulement depuis un brouillon), refus des identifiants `demo-*`, calcul du statut de date limite, validation des formulaires (motif obligatoire en cas de refus).
- En base (requêtes sous deux comptes) : A ne voit pas les favoris ou candidatures de B ; un non-admin ne peut ni publier une opportunité ni accepter une candidature ; aucun brouillon d'opportunité n'est visible publiquement.
- Parcours Playwright : connexion admin → publication d'une opportunité → compte entrepreneur → favori → brouillon → soumission → décision admin → statut visible côté entrepreneur.

## 8. Risques et dépendances

- **Un seul compte existe (l'admin).** Pour tester le côté entrepreneur et l'isolation entre comptes, il faut au moins un deuxième compte (inscription via l'application) ; je ne le créerai pas sans accord.
- Aucune vraie opportunité n'existe : les lots C à F n'affichent du réel qu'une fois que l'admin en a saisi via le lot B. Les états vides doivent donc être soignés.
- Pièces jointes (CV, dossiers) : volontairement hors lot. Elles demanderaient un espace de stockage privé avec ses propres règles d'accès ; à décider ensuite.
- Notifications par e-mail : hors lot (aucun envoi configuré).
- Changement du score de compatibilité : retiré des vraies fiches pour ne rien inventer ; un vrai calcul viendra plus tard avec le diagnostic.
- Aucune publication du site à aucun moment.

## Avancement
- Lot A terminé : tables, sécurité, transitions et `review_application` en place ; contrôles en direct (visiteur + admin) réussis. Isolation entre deux comptes non-admin à tester dès qu'un second compte existe (script `supabase/tests/opportunities_rls.sql`).
- Lot B : fonction SQL `save_admin_opportunity` appliquée (invoker, contrôle admin, verrou de ligne, transaction unique champs + critères). Tests unitaires et lint ciblé réussis ; compilation automatique OK ; aperçu `/admin` vérifié avec le compte existant sur ordinateur/mobile, formulaire vide refusé, aucun débordement ni erreur runtime.
- Vérification complète encore ouverte : remplacement de critères existants et accès d'un vrai compte non-admin. Le test SQL transactionnel est conservé dans `scripts/db-checks/opportunity_admin_atomic.sql`, mais son exécution est bloquée : la connexion de contrôle ne peut pas prendre le rôle `authenticated`. Aucun compte ni aucune donnée de contrôle conservée. Le Lot C a été poursuivi à la demande du propriétaire, sans clôturer ces vérifications du Lot B.
- Contrôles directs supplémentaires réussis (`scripts/db-checks/opportunity_admin_no_rows.py`) : appel admin atteignant la contrainte SQL, annulation intégrale de la création après critère invalide, refus de l'appel anonyme, lectures publiques vides. RLS existantes relues en base et inchangées. Une lecture vide ne prouve pas à elle seule l'invisibilité d'un brouillon existant ; ce contrôle reste ouvert. Le dernier résultat de compilation automatique est `build OK` ; aucun build manuel n'a été lancé.
- Lot C stabilisé techniquement : lecteurs publics filtrés published, critères triés et limités à leur parent, URLs sans identifiants, dates explicites, filtres normalisés, pagination hors limites récupérable, erreurs avec reprise. SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY lus uniquement côté serveur, clé publique opaque traitée sans bearer de clé. Tests unitaires lecteurs via doubles en mémoire ; aucune fixture persistante.
- Contrôles actuels : SSR liste vide HTTP 200, recherche et retour depuis page 2, fiches UUID absentes/demo HTTP 404, /admin authentifié formulaire invalide et critères non enregistrés, mobile sans débordement, aucune erreur runtime. Base sans opportunité : création valide, édition, publication, fiche remplie réelle et invisibilité d'un brouillon existant restent non testées. Audit : règles de publication vérifiées côté serveur mais lecture/écriture du statut non atomique et édition publiée à durcir en base dans un lot dédié ; aucune permission modifiée.
- Lot D commencé : boutons favoris sur cartes/fiches réelles, /favoris privé, lectures et mutations authentifiées owner-scoped, refus demo/masqué, suppression possible sans exposer les contenus archivés. Page vide vérifiée avec la session admin ; ajout/relecture/retrait réels et isolation entre deux comptes restent bloqués par l'absence d'opportunités et de compte non-admin. Candidatures non modifiées.
- Vérifications exécutées : bunx vitest run 64/64 ; bun test src/test/public-opportunities.test.ts src/test/opportunity-admin.test.ts 24/24 ; lint ciblé sans erreur/avertissement ; compilation/typecheck automatiques build OK. Aucun build/typecheck manuel, commit manuel ou publication.

### Lot Candidatures — état actuel vérifié (3 novembre 2026)
- Inspection en lecture seule des tables, RLS, contraintes et fonctions réelles : six statuts existants, UNIQUE(user_id, opportunity_id), propriétaire candidat et lecture admin via has_role ; audit en lecture seule. Aucun stockage configuré, aucune opportunité, un seul compte admin.
- Ajouts : `/mes-candidatures`, `/mes-candidatures/$id`, `/admin-candidatures`, bouton Candidater sur fiche réelle, lien depuis Mon espace et gestion admin. Motivation adaptée au type, coordonnées du profil courant sans copie ni ouverture de profiles aux admins, critères déclaratifs, brouillon puis soumission explicite, retrait limité aux états autorisés, décisions via review_application.
- Migrations additives `0006_application_atomic_candidate_flow.sql` et `0007_application_review_authority_guard.sql` appliquées et vérifiées : sauvegarde/soumission invoker avec verrou propriétaire et garde d’ouverture verrouillant l’opportunité ; validation JSON/motivation ; review-mode protégé par has_role indépendant. Aucun champ/statut/RLS supprimé ni permission élargie. Rollback documenté dans les migrations : retirer seulement les nouvelles fonctions/gardes dans une intervention approuvée ; aucun retour arrière exécuté.
- Tests : Vitest 86/86 ; bun test ciblé 12/12 ; lint ciblé sans erreur/avertissement. Lint global échoue : 1152 erreurs de formatage, 10 avertissements ; pas de refonte hors périmètre. Compilation/typecheck automatiques build OK, aucun lancement manuel conformément aux règles de l’environnement.
- Navigateur : session admin réelle, vues 1280/390, listes vides et liens, refus visiteur et dossier absent, aucun débordement ni runtime. Neuf contrôles API réels de refus/lecture vide ; absence d’écriture du journal et RLS vérifiées directement. Aucune candidature/opportunité/compte créé.
- Restent ouverts : dossier rempli, soumission/retrait/décision/audit et concurrence en réel (base sans opportunité), isolation A/B et non-admin réel (second compte absent). Tests de validations/handlers en mémoire couvrent les règles mais ne prouvent pas la RLS inter-comptes ni le journal en situation réelle. Lot non coché terminé ; aucun fichier Growth/Header changé, aucune publication ni commit manuel.


## État Candidatures (3 nov. 2026)
Code candidat/admin en place et vérifié par tests/lint/typecheck. Parcours réel bloqué : aucune opportunité publiée, un seul compte. Pièces jointes en attente d’un stockage privé.

## État Profil et annuaire (3 nov. 2026)
- Schéma réel : `profiles` = id, full_name, email, phone, role (product_role), created_at, updated_at. RLS : lecture/modification de son propre profil uniquement ; trigger `profiles_guard` fige id, role, email, created_at. Aucune table startups/organizations/partners/investors.
- Fait et testé : page `/profil` (nom, téléphone), voir roadmap.
- Proposition non appliquée — migration additive : table `entrepreneur_profiles` (user_id PK = auth.uid(), sector, stage, region, description, website, is_public bool default false) avec RLS propriétaire ; pas de colonnes ajoutées à `profiles` pour ne pas élargir sa surface privée. Justification : profil entrepreneurial sans toucher aux permissions existantes.
- Annuaire : nécessite une table `organizations` (nom, type, région, site officiel, source, verified_at, status draft/published) gérée par admin, lecture publique `published` seulement, comme `opportunities`. Aucune donnée réelle disponible : rien construit, aucune organisation inventée.

- 3 nov. 2026 : `entrepreneur_profiles` créée (lien 1:1 via profiles.id → auth.users en cascade). Les privilèges par défaut accordaient tout aux visiteurs ; corrigé par 0009 (colonnes publiques seulement). Annuaire toujours non construit.

## Annuaire de l’écosystème (3 nov. 2026)
- Fait et testé : table ecosystem_organizations (0010), pages publiques /ecosysteme et /ecosysteme/$slug, gestion admin /admin-annuaire.
- Ouvert : parcours réel de création→publication et contrôle non-admin en session (aucune donnée ni compte de test autorisé).
- 3 nov. 2026 : file de vérification ajoutée (0011, 0012) ; publication impossible sans contrôle complet et validation admin journalisée. Ouvert : parcours réel avec une vraie fiche, contrôle non-admin en session, page de candidats.
- 3 nov. 2026 : 7 brouillons documentés (sources officielles fournies par le propriétaire) en attente de vérification ; aucun validé ni publié.
