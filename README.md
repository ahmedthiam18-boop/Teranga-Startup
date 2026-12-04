# Teranga Startup

Crée le véritable MVP full-stack de TERANGA STARTUP, plateforme de l’écosystème entrepreneurial sénégalais. Signature « Informer. Former. Orienter. Connecter. » Promesse « Votre projet mérite les bonnes connexions. » Construis maintenant l’étape 1 : architecture propre, design system et landing page premium, avec routes/pages cohérentes pour les fonctionnalités MVP futures. Style moderne, humain, professionnel, inspiré du Sénégal et de l’innovation africaine : vert, blanc, or/jaune, touches orange, espaces généreux, cartes arrondies, responsive mobile/tablette/desktop, composants React + TypeScript + Tailwind + shadcn/ui. Landing : header avec navigation Accueil, Opportunités, Startups, Formations, Ressources, Écosystème, Actualités, À propos, Se connecter, Créer un compte ; hero avec titre, sous-titre « Trouvez les opportunités, les financements, les formations et les partenaires qui correspondent réellement à votre projet. », recherche « Que recherchez-vous ? » (financement, appel à projets, formation, investisseur, incubateur), CTA Trouver une opportunité et Créer mon profil ; blocs Opportunités, Formations, Écosystème, Connexions ; parcours Créer son profil → diagnostic → opportunités → éligibilité → candidature ; aperçus d’opportunités, startups, Academy, ressources et acteurs. Prépare routes /opportunites, /opportunites/:id, /startups, /startups/:id, /formations, /ressources, /ecosysteme, /actualites, /a-propos, /connexion, /inscription, /dashboard, /profil, /diagnostic, /favoris, /notifications, /investisseur, /admin. Réutilise composants Header, Footer, OpportunityCard, StartupCard, SearchBar, MatchScore, DemoDataBadge, EmptyState. Ajoute données fictives clairement étiquetées « Donnée de démonstration » et ne les présente jamais comme de vraies opportunités. Prépare architecture Supabase (auth, PostgreSQL, storage, RLS) sans prétendre que le backend est configuré ni exposer de secrets. Le produit final doit être une vraie application évolutive, pas seulement une landing page ; avance progressivement en privilégiant les fonctionnalités réellement opérationnelles. Commence par cette première étape avec une forte qualité visuelle.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/54091272-97b9-452e-b170-b8557eddd36b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
