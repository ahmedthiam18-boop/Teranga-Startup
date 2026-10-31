# TERANGA GROWTH AI

## Résultat attendu
Ajouter au projet existant un espace Growth AI réservé aux administrateurs, en conservant l’identité et les parcours actuels.

## Premier lot : module Growth AI
- Rétablir l’aperçu et conserver AuthProvider et les rôles existants.
- Créer les dix vues demandées : vue d’ensemble, commande IA, stratégie, studio, calendrier, validations, acquisition, communauté, analytics et paramètres.
- Générer de vraies propositions en français adaptées au Sénégal et aux trois réseaux, avec objectif, audience, canal, ton et type de tâche.
- Enregistrer les brouillons, campagnes, dates, décisions, demandes de correction et historique. Toute édition d’un contenu approuvé annule son approbation.
- Imposer le contrôle humain ALL dans les accès et les transitions côté serveur. Aucune connexion sociale ni exécution externe dans ce lot : les éléments approuvés restent prêts, jamais faussement « exécutés ».
- Afficher seulement les indicateurs réellement disponibles et permettre un import manuel explicitement classé réel, estimation ou objectif.

## Vérification et suite
- Tester les règles de validation, les refus d’accès et les parcours accessibles avec un vrai compte administrateur si disponible.
- Vérifier les pages principales et la navigation sur téléphone et ordinateur.
- Auditer opportunités, favoris et candidatures, puis documenter le lot suivant sans le construire simultanément ni publier.

## Détails techniques
- Ajouter les neuf tables demandées après inspection : growth_settings, growth_tasks, growth_content, growth_calendar_items, growth_campaigns, growth_approvals, growth_audit_logs, growth_integrations, growth_metrics.
- RLS administrateur stricte via le rôle existant ; historique et décisions non modifiables par le client ; opérations sensibles via fonctions authentifiées et transactions avec audit.
- Lovable AI côté serveur, génération en flux, aucun secret dans le navigateur. Budget publicitaire 0 FCFA ; l’usage de Lovable AI peut consommer les crédits du workspace.
- Les réseaux restent « non connectés ». Le calendrier prépare des dates de brouillon, pas des publications automatiques.

## Hypothèse
Un compte disposant déjà du rôle admin est nécessaire pour vérifier l’intégralité du parcours administrateur. Aucun rôle ne sera attribué automatiquement.