# TERANGA STARTUP — déploiement manuel Node.js sur Plesk

Cette cible est distincte de l’aperçu Lovable. Aucune fonctionnalité métier,
configuration Cloud ou migration n’est modifiée. Aucun déploiement automatique.

## Préparer le serveur

1. Activer l’extension **Node.js** pour le domaine Plesk. Sélectionner **Node.js
   22.12 ou plus récent** (Node.js 24 LTS convient aussi), mode **production**.
2. Copier les sources, configurations, assets et migrations dans la racine de
   l’application, par exemple `httpdocs/teranga`. Ne pas copier `.git`,
   `node_modules` ni les fichiers d’environnement dans un répertoire public.
3. Configurer la **racine de l’application** sur ce dossier et le **fichier de
   démarrage** sur `app.cjs`.
4. Installer les dépendances avec `npm install --include=dev` depuis cette racine
   (ou le gestionnaire déjà utilisé par le projet). Les dépendances de
   développement sont nécessaires à la compilation, pas au serveur compilé.
5. Exécuter `npm run build:plesk`. Cette commande utilise
   `vite.plesk.config.ts` et produit `.output/server/index.mjs` ainsi que
   `.output/public`. Ne pas utiliser `npm run build` pour Plesk : cette commande
   conserve la cible Lovable.
6. Après compilation, définir la **racine des documents** sur
   `httpdocs/teranga/.output/public` (adapter le préfixe à votre dossier réel).
   Elle doit rester un sous-dossier de la racine de l’application. Les fichiers
   serveur et d’environnement ne doivent jamais être servis par le domaine.
7. Utiliser **Redémarrer l’application** dans Plesk. Passenger gère la connexion
   au serveur Node ; ne pas lancer simultanément un second processus sur le
   même port. Hors Passenger, `npm start` lance le même serveur et respecte
   `PORT`/`HOST` (ou `NITRO_PORT`/`NITRO_HOST`).

## Variables d’environnement

- Renseigner les variables dans **Node.js → Variables d’environnement** de
  Plesk, sans publier leurs valeurs. Les variables déjà définies dans Plesk
  sont prioritaires.
- Les trois variables publiques `VITE_SUPABASE_URL`,
  `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` doivent être
  disponibles **avant la compilation** : elles sont intégrées au navigateur.
- Conserver les variables serveur `SUPABASE_URL`,
  `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_ID` au démarrage.
- Si vous choisissez un fichier local plutôt que Plesk, le placer sous le nom
  `.env` dans la **racine de l’application**, jamais dans `.output/public`.
  `app.cjs` le charge avec Node.js ; `.env.plesk` n’est pas chargé automatiquement.
  Ne pas ajouter ces fichiers à Git.
- Ne pas inventer de clé privée. `LOVABLE_API_KEY` et
  `SUPABASE_SERVICE_ROLE_KEY` ne sont pas fournies par cette adaptation ; les
  fonctions qui en dépendent ne sont pas garanties sur cet hébergement.
  Les clés privées gérées par Lovable Cloud ne sont pas récupérables depuis
  son interface pour une copie vers Plesk.
- Ne pas utiliser `LOVABLE_DB_MIGRATION_URL` pour démarrer le site. Cette
  adaptation n’exécute aucune migration et conserve le backend Cloud existant.

## Vérifier avant ouverture au public

Activer HTTPS et autoriser votre domaine dans les paramètres de connexion du
backend Cloud (URL du site et redirections de connexion). Vérifier l’accueil,
une URL directe comme `/a-propos`, les assets, puis la connexion et une lecture
privée avec un compte autorisé. Vérifier qu’une requête vers `/.env` ne renvoie
jamais le fichier. Ne pas utiliser `vite preview` comme serveur de production.

Le démarrage et la disponibilité réelle sur **votre** serveur Plesk nécessitent
ce déploiement manuel ; ils ne sont pas validés par l’aperçu Lovable.
