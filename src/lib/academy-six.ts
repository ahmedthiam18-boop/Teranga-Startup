import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseSixPassPercent = 70;
export const courseSix = {
  number: 6,
  title: "Marketing digital et réseaux sociaux",
  description:
    "Construisez une présence en ligne utile, créez des contenus accessibles et transformez les échanges en premières demandes clients, avec une approche organique sans budget publicitaire obligatoire.",
  audience:
    "Entrepreneurs et petites activités au Sénégal, débutants ou déjà présents sur un réseau, qui veulent organiser leur visibilité et leur relation client en ligne.",
  duration: "8 à 10 heures (durée indicative)",
  prerequisites:
    "Formations 3 à 5 recommandées : reprenez votre cible et votre proposition de valeur, vos capacités et limites budgétaires, et vos décisions de financement. Aucun financement obtenu ni compte publicitaire n’est requis ; un téléphone et une offre décrite suffisent pour les exercices.",
  skills: [
    "Écrire un objectif digital, un parcours client et un indicateur de suivi",
    "Justifier un canal principal et un canal de contact selon ses moyens",
    "Préparer trois piliers éditoriaux et un calendrier réalisable",
    "Produire une photo et un script vidéo avec droits et consentements vérifiés",
    "Rédiger une réponse client, une offre transparente et un suivi consenti",
    "Calculer des indicateurs documentés et décider d’un test, sans publicité obligatoire",
  ],
  modules: [
    {
      id: "digital-strategie",
      title: "Construire une stratégie digitale simple",
      lessons: [
        {
          id: "digital-objectif",
          title: "Transformer ses acquis en objectif digital",
          objective: "Rédiger un objectif observable et choisir un indicateur utile à l’activité.",
          paragraphs: [
            "Reprenez les conclusions de la formation 3 : cible prioritaire, besoin observé et proposition de valeur. Reprenez aussi la capacité de service et l’enveloppe disponible de la formation 4, puis les engagements éventuels examinés en formation 5. Il ne s’agit pas de refaire l’étude de marché, les tableaux ou le dossier de financement : ces décisions servent à limiter une action digitale à ce que vous pouvez réellement livrer.",
            "Séparez visibilité et résultat commercial. Être vu peut aider, mais un abonnement n’est pas une commande. Écrivez : auprès de qui, pour quel besoin, quelle action souhaitée, sur quelle période et comment l’observer. Exemple d’objectif de travail : rendre l’offre compréhensible pendant un test de 30 jours et relever les demandes concernant une disponibilité réelle. Une valeur cible éventuelle est une hypothèse à réviser, pas une promesse de ventes.",
            "Cas fil rouge entièrement fictif : AWA SACS, atelier pédagogique à Saint-Louis, fabrique des sacs en tissu. Ses conclusions antérieures retiennent des clients cherchant un sac pratique et une petite capacité de fabrication. Son objectif digital est de tester si une démonstration de rangement suscite des questions pertinentes sur ses modèles. Ni l’atelier, ni ses clients, ni ses résultats ne sont réels. Il démarre sans achat publicitaire ; le temps, la connexion et le matériel restent des ressources à comptabiliser.",
          ],
          takeaway:
            "Choisissez une action client mesurable et compatible avec vos moyens ; les abonnés ne sont pas une garantie de ventes.",
          sources: [],
        },
        {
          id: "digital-parcours",
          title: "Relier message, parcours client et point de contact",
          objective: "Dessiner un parcours en quatre étapes et repérer un obstacle à chaque étape.",
          paragraphs: [
            "Dessinez quatre étapes : découverte, compréhension, demande, achat puis suivi. Pour chaque passage, posez une question : que voit la personne ? que doit-elle comprendre ? quelle action peut-elle faire ? qui répond ? Un contenu doit résoudre une hésitation précise plutôt que répéter seulement « achetez ». Votre proposition de valeur devient une phrase simple : pour cette cible, ce produit rend cet usage possible, avec une preuve honnête.",
            "Dans le cas fictif, une photo montre les dimensions utiles du sac ; une courte vidéo montre ce qui y tient ; un message invite à demander les modèles disponibles ; une réponse précise conditions et disponibilité avant toute commande. Si vous ne desservez qu’une zone, dites-le. Une page qui attire des personnes hors de la zone n’est pas forcément utile. Vérifiez que le lien de contact fonctionne et que les horaires de réponse annoncés correspondent à votre capacité réelle.",
            "Définissez dès le départ une demande qualifiée : par exemple une personne qui exprime un besoin correspondant à l’offre, précise sa zone et demande une disponibilité ou un devis. Ce n’est ni toute réaction ni tout message. Demandez uniquement les informations nécessaires pour répondre ; ne relevez pas des données sensibles pour qualifier un prospect. Dans vos notes pédagogiques, utilisez des identifiants fictifs, jamais les coordonnées d’un client réel.",
          ],
          takeaway:
            "Chaque contenu mène vers une étape claire, avec un point de contact et une réponse que vous pouvez assurer.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "À partir de vos conclusions précédentes, écrivez un objectif pour 30 jours, la cible, la phrase de valeur et l’indicateur retenu. Dessinez découverte → compréhension → demande → achat/suivi et identifiez un obstacle à chaque passage.",
        guide:
          "Corrigé indicatif du cas fictif : démonstration du rangement → dimensions et modèles compréhensibles → demande de disponibilité par le canal choisi → offre confirmée puis suivi consenti. L’indicateur est le nombre de demandes qualifiées observées sur la période, sans nombre de ventes promis. Un lien cassé, une zone inconnue ou une réponse impossible sont des obstacles à corriger avant de chercher plus de portée.",
      },
      quiz: [],
    },
    {
      id: "digital-canaux",
      title: "Choisir les canaux avec ses moyens",
      lessons: [
        {
          id: "digital-choix-reseaux",
          title: "Comparer Facebook, Instagram, LinkedIn et TikTok",
          objective:
            "Justifier un canal principal sans présumer où se trouvent tous les clients sénégalais.",
          paragraphs: [
            "Ne déduisez pas le réseau d’une cible à partir de son âge ou d’une statistique non vérifiée. Réutilisez vos observations de formation 3 et demandez où les personnes découvrent et comparent des offres similaires. Comparez présence observée de la cible, formats que vous pouvez produire, temps de réponse, accessibilité et possibilité de passer à une demande. Commencer par un canal principal est un choix pédagogique de concentration, pas une règle universelle.",
            "Facebook peut servir à publier depuis une Page et à participer à des communautés si leurs règles l’autorisent. Instagram peut mettre en valeur usages et fabrication par des images et vidéos. LinkedIn est une piste à examiner pour des relations professionnelles ou une offre destinée à des organisations : une Page peut présenter l’entreprise et ses contenus. TikTok est à envisager si votre cible y est observée et si vous pouvez produire des vidéos utiles régulièrement ; suivre une tendance n’est pas une stratégie ni une garantie de diffusion.",
            "Pour AWA SACS, cas fictif, Instagram peut être testé pour montrer les usages ; une activité fictive vendant un service à des organisations pourrait préférer LinkedIn. Aucun de ces choix n’est une recommandation personnalisée ni une affirmation sur les usages au Sénégal. Testez, puis gardez ou abandonnez selon les demandes utiles et l’effort. Les comptes, formats, outils de mesure et disponibilités varient selon région, type de compte et mises à jour : consultez les aides officielles datées en ressources, sans attendre un menu identique à celui du cours.",
          ],
          takeaway:
            "Le bon canal est celui qui relie une cible observée à une action réalisable, pas celui qui paraît le plus populaire.",
          sources: [],
        },
        {
          id: "digital-whatsapp-profil",
          title: "Organiser le contact avec WhatsApp Business et un profil clair",
          objective:
            "Préparer une fiche de profil et un circuit de réponse respectueux des contacts.",
          paragraphs: [
            "Sur le canal choisi, préparez nom exact de l’activité, offre compréhensible, zone servie, contact réellement utilisable et conditions de réponse réalistes. Utilisez vos propres informations vérifiées, pas un faux badge, partenaire ou témoignage. Sécurisez les accès avec un mot de passe unique et une protection supplémentaire disponible, puis limitez les personnes autorisées. Cette formation ne crée ni ne connecte vos comptes et ne publie aucun contenu.",
            "WhatsApp Business peut être envisagé comme canal de conversation si les clients veulent l’utiliser. L’application et la plateforme technique pour entreprises sont des produits distincts ; cette formation ne demande ni API ni abonnement. Selon les outils réellement disponibles sur votre compte, une présentation de l’offre et une organisation manuelle des demandes peuvent suffire. Les fonctionnalités, conditions et prix des produits sont à vérifier dans l’aide officielle avant adoption ; le cours ne promet aucun outil disponible ni gratuit partout.",
            "La politique officielle WhatsApp Business, consultée le 12 novembre 2026, demande une identité professionnelle exacte et le respect des demandes d’arrêt. Pour vos messages promotionnels, retenez la règle prudente du cours : accord explicite préalable, finalité annoncée et possibilité simple de se désinscrire. Un échange de service n’est pas une autorisation illimitée de promotion. N’achetez pas de listes, n’ajoutez pas des clients à un groupe qui expose leurs numéros sans accord, et ne transférez pas des conversations privées dans vos publications.",
          ],
          takeaway:
            "Un canal de contact sert une conversation attendue ; une liste de numéros n’est pas une audience consentante.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Comparez les cinq canaux sur cible observée, format, temps, contact et limite. Choisissez un principal et un contact, puis rédigez une fiche de profil et un exemple de demande d’accord pour recevoir vos nouvelles offres.",
        guide:
          "Corrigé indicatif : AWA SACS pourrait tester Instagram et répondre par WhatsApp seulement si les personnes le souhaitent ; LinkedIn ou TikTok restent des pistes non retenues sans preuve d’usage. La fiche indique offre, zone et contact vérifiés. Exemple pédagogique d’accord : « Souhaitez-vous recevoir nos nouveautés sur ce canal ? Vous pouvez arrêter à tout moment en nous le disant. » Ne pas précocher l’accord ni traiter l’achat comme un consentement automatique.",
      },
      quiz: [],
    },
    {
      id: "digital-editorial",
      title: "Planifier et rédiger des contenus utiles",
      lessons: [
        {
          id: "digital-piliers-calendrier",
          title: "Construire des piliers éditoriaux et un calendrier",
          objective:
            "Choisir trois piliers et remplir un calendrier avec objectif, format et responsable.",
          paragraphs: [
            "Un pilier éditorial est un sujet récurrent lié à une question client : comprendre l’usage, voir la fabrication, lever une objection, connaître les conditions. Pour commencer, retenez trois piliers que vous pouvez alimenter avec des faits. Dans le cas fictif AWA SACS : usages et entretien ; fabrication et matériaux réellement connus ; choix du modèle et conditions de commande. Ne publiez pas une propriété écologique ou une certification que vous ne pouvez pas prouver.",
            "Préparez un tableau : date choisie, pilier, question, message, format, appel à l’action, responsable, droits vérifiés et indicateur. Choisissez une fréquence que vous pouvez tenir sans sacrifier fabrication et réponse. Deux publications dans une semaine peuvent être un exemple pédagogique, pas une fréquence optimale universelle. Réservez un créneau pour produire ensemble plusieurs contenus, puis un autre pour répondre et examiner les demandes.",
            "Adaptez un même sujet : une photo explique les dimensions, une vidéo montre l’usage, un texte répond à une question. Ne copiez pas mécaniquement tous les formats sur tous les réseaux ; relisez longueur, lisibilité et droits à chaque destination. Les fonctions de programmation et les formats proposés changent : utilisez un calendrier sur papier ou un outil déjà disponible, sans installer un service payant pour suivre le cours.",
          ],
          takeaway:
            "Un calendrier lie question client, preuve, format et action ; sa régularité doit rester soutenable.",
          sources: [],
        },
        {
          id: "digital-redaction-story",
          title: "Écrire une accroche, une histoire et un appel à l’action",
          objective: "Rédiger un contenu court qui montre un usage sans inventer une preuve.",
          paragraphs: [
            "Une structure simple : question ou situation, explication concrète, preuve disponible, action suivante. Parlez du problème avec des mots compréhensibles, pas seulement des qualités de votre entreprise. Choisissez français, wolof ou une autre langue selon vos clients observés et votre capacité à produire un message correct ; faites relire si nécessaire. Une promesse de livraison ou de qualité doit correspondre à vos conditions réelles.",
            "Le storytelling raconte un fait, une intention ou un processus sans les confondre. Exemple fictif : « Pour emporter carnet et petite gourde, nous testons un modèle de sac avec une poche séparée. Voici comment il se range. Demandez les dimensions et modèles disponibles. » C’est une démonstration pédagogique, pas le témoignage d’un client réel. Si vous racontez une vraie histoire client, obtenez son consentement pour les détails et l’image, puis limitez ce qui est exposé.",
            "Un appel à l’action demande une étape précise : consulter les dimensions, poser une question ou demander un devis. Évitez l’accumulation « aimez, partagez, achetez, abonnez-vous » sans priorité. Présentez clairement offre, prix réel s’il est communiqué, éventuels frais et limites, sans fausse urgence ni stock fictif. N’inventez pas de réduction ou de partenariat ; une coopération rémunérée ou un avantage reçu doit être présenté avec transparence et selon les règles applicables.",
          ],
          takeaway:
            "Un contenu convaincant explique une situation et une preuve, puis propose une seule prochaine étape claire.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez trois piliers et quatre lignes de calendrier sur deux semaines de test. Rédigez un texte de démonstration et un texte répondant à une objection, chacun avec un appel à l’action. N’utilisez aucun faux témoignage.",
        guide:
          "Corrigé indicatif : piliers usage/fabrication/choix ; lignes liées à une question précise, avec format, responsable et indicateur. Texte d’usage : montrer ce qui tient dans le sac puis inviter à demander les dimensions. Objection : expliquer la zone réellement servie et les modalités à confirmer, sans délai inventé. Une accroche forte ne justifie ni faux avis ni promesse de résultat.",
      },
      quiz: [],
    },
    {
      id: "digital-production",
      title: "Créer des visuels et vidéos accessibles et responsables",
      lessons: [
        {
          id: "digital-photo-video",
          title: "Produire avec un téléphone et garder une marque lisible",
          objective: "Préparer une photo et un script vidéo compréhensibles sur un petit écran.",
          paragraphs: [
            "Photographiez le produit réel, propre et visible, avec lumière naturelle, fond simple et téléphone stable. Montrez l’échelle utile, les détails et les limites, plutôt qu’un filtre qui change couleur ou état. Gardez quelques couleurs cohérentes, une écriture lisible et une place stable pour le nom si nécessaire. Votre identité de marque n’a pas besoin d’un logiciel supplémentaire ; utilisez les outils déjà à votre disposition.",
            "Préparez une vidéo courte : une question, une démonstration, une conclusion et une action. Exemple fictif AWA SACS : montrer le sac vide, placer les objets, montrer la fermeture puis proposer de demander les dimensions. La durée doit servir l’explication, pas un prétendu secret d’algorithme. Filmez dans un lieu sûr ; évitez clients, documents, adresses ou plaques identifiables en arrière-plan sans nécessité et autorisation.",
            "Vérifiez sur un petit écran avec son coupé : texte lisible, sous-titres relus, contraste suffisant, voix claire si présente. Ajoutez une description utile ou un texte alternatif lorsque le canal le permet et ne transmettez pas l’information uniquement par couleur ou musique. Préparez aussi une image ou une version légère si votre audience rencontre une connexion limitée. Dimensions d’export, zones masquées et outils de sous-titrage changent : prévisualisez dans le canal réel et consultez son aide actuelle.",
          ],
          takeaway:
            "La qualité utile vient d’un produit visible, d’un message lisible et d’une démonstration fidèle, pas d’un équipement coûteux.",
          sources: [],
        },
        {
          id: "digital-droits-consentement",
          title: "Vérifier droits, consentement et données personnelles",
          objective: "Compléter un registre des autorisations avant toute utilisation commerciale.",
          paragraphs: [
            "Une image trouvée en ligne n’est pas libre d’utilisation. Utilisez vos créations ou une licence qui autorise précisément l’usage commercial prévu ; conservez source, licence, date, éventuelle attribution et restrictions. Le crédit au créateur ne remplace pas l’autorisation. Vérifiez aussi les droits des musiques et des œuvres visibles dans l’image. Une musique autorisée sur un réseau ne l’est pas automatiquement sur un autre ou dans une publicité.",
            "La documentation officielle Meta consultée le 12 novembre 2026 distingue l’usage personnel non commercial de certaines musiques sous licence ; TikTok décrit une bibliothèque destinée aux usages commerciaux avec ses propres conditions. Ce ne sont pas des autorisations générales pour tout morceau ou toute réutilisation. Consultez conditions du titre, région, usage et plateforme avant publication. Une voix originale sans musique peut être une solution simple, à condition d’avoir les droits et autorisations sur le reste du contenu.",
            "Avant image ou témoignage d’une personne réelle, demandez un consentement explicite indiquant contenu, finalité commerciale, canaux et durée envisagée ; conservez une trace et un moyen de demander le retrait. Évitez les images identifiables de mineurs dans vos exercices ; toute utilisation réelle nécessite une vérification renforcée des autorisations et du cadre applicable. Au Sénégal, consultez la Commission de Protection des Données Personnelles pour les règles et formalités applicables. Collectez le minimum, protégez les accès, fixez une durée justifiée et supprimez ce qui n’est plus nécessaire. Ce cours ne donne pas de conseil juridique personnalisé ; le consentement ne dispense pas des autres obligations.",
          ],
          takeaway:
            "Vérifiez séparément licence de l’œuvre, autorisation de la personne et protection des données ; une capture ou un crédit ne suffit pas.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez une photo de votre produit ou un croquis pédagogique et un script vidéo en quatre scènes. Joignez une fiche : source des images/musiques, licence, usage, personnes visibles, consentement, données à masquer et test petit écran sans son.",
        guide:
          "Corrigé indicatif : produit montré fidèlement ; quatre scènes question/démonstration/détail/action ; sous-titres et contraste vérifiés. Pour une musique tendance sans licence commerciale vérifiée, la décision est de ne pas l’utiliser. Pour une personne sans consentement, recadrer pour la rendre non identifiable ou refaire la prise, plutôt que publier. Une licence commerciale doit encore couvrir le canal et l’usage envisagés.",
      },
      quiz: [],
    },
    {
      id: "digital-communaute",
      title: "Animer, convertir et fidéliser sans spam",
      lessons: [
        {
          id: "digital-organique",
          title: "Développer des échanges organiques à budget publicitaire nul",
          objective:
            "Organiser une routine d’animation utile avec des limites de temps et de modération.",
          paragraphs: [
            "Commencez sans publicité : répondez aux questions, partagez un contenu qui résout une hésitation et participez aux conversations où votre contribution est attendue. Dans un groupe, lisez les règles et demandez l’accord si une promotion l’exige. Une collaboration locale peut être utile si rôle, droits et éventuelle contrepartie sont clairs ; ne présentez personne comme partenaire sans accord. Ne détournez pas une discussion par un lien commercial non sollicité.",
            "Réservez un temps réaliste à l’animation et à la réponse. Distinguez question utile, réclamation, critique et abus ; répondez sur les faits, ne promettez pas une solution impossible, appliquez des règles de modération cohérentes. Déplacez les informations de commande vers une conversation privée sans rendre publics nom, numéro ou adresse. En cas d’erreur, reconnaissez-la et indiquez la prochaine étape que vous pouvez réellement tenir.",
            "Dans le cas fictif, AWA SACS répond publiquement à une question générale d’entretien puis propose un échange privé pour une commande. Il ne copie pas sa promotion sous tous les posts et n’achète ni abonnés ni faux commentaires. Le budget publicitaire nul évite une dépense média, pas le coût du temps ou de la connexion. Réduisez le rythme si la fabrication ou le service client en souffre ; une petite audience pertinente peut être plus utile qu’une grande audience sans besoin correspondant.",
          ],
          takeaway:
            "L’acquisition organique se construit par une présence utile et attendue, sans faux engagement ni messages massifs.",
          sources: [],
        },
        {
          id: "digital-conversion-suivi",
          title: "Passer de la demande à une relation client durable",
          objective: "Rédiger une réponse de qualification, une offre claire et un suivi consenti.",
          paragraphs: [
            "Lorsqu’une personne demande, remerciez-la, reformulez le besoin et demandez les seuls détails indispensables : modèle, usage ou zone, selon l’offre. Confirmez disponibilité et conditions avant paiement ou engagement. Présentez prix réel, frais éventuels, contenu, modalités et limites sans les cacher dans une image illisible. Si vous ne pouvez pas répondre, dites-le ; ne remplacez pas une indisponibilité par une promesse.",
            "Définissez ce qui constitue une conversion pour votre activité : commande confirmée, réservation effectivement validée ou devis accepté. Une demande de prix n’est pas encore une conversion. Tenez un suivi minimal avec identifiant interne, étape, origine déclarée et prochaine action. Demandez « comment avez-vous découvert l’offre ? » sans obliger la personne à répondre ; séparez origine déclarée, origine supposée et inconnue. Ne saisissez pas de coordonnées réelles dans la checklist du cours.",
            "Après service, un message utile peut vérifier la satisfaction dans le cadre attendu. Pour recevoir des promotions futures, demandez un accord séparé et respectez l’arrêt. Un avis ou une photo envoyé en privé n’est pas librement publiable : demandez l’autorisation spécifique, ne déformez pas le retour et n’inventez pas d’avis. Dans le cas fictif AWA SACS, le suivi consenti vise à apprendre si l’usage convient, pas à harceler la personne pour obtenir une recommandation.",
          ],
          takeaway:
            "Une conversion est une action confirmée ; fidéliser exige une offre honnête et des échanges proportionnés et consentis.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Écrivez une routine organique réalisable, une réponse à une question de disponibilité, une réponse à une réclamation et une demande d’accord pour un suivi promotionnel. Définissez précisément demande qualifiée et conversion.",
        guide:
          "Corrigé indicatif : temps de réponse compatible avec l’activité, contribution sans lien imposé, besoin reformulé, disponibilité vérifiée puis conditions explicites. Réclamation : reconnaître le problème, proposer une étape réelle en privé, ne pas exposer l’identité. Demande qualifiée = besoin adapté et question précise ; conversion = commande confirmée selon votre définition, pas un simple « j’aime ». Le refus de promotion met fin à ces messages.",
      },
      quiz: [],
    },
    {
      id: "digital-mesure",
      title: "Mesurer et améliorer ; comprendre la publicité sans obligation",
      lessons: [
        {
          id: "digital-publicite-prudente",
          title: "Décider si un test publicitaire est justifié",
          objective:
            "Écrire une décision de ne pas payer ou un cadre limité de test, sans lancer de campagne.",
          paragraphs: [
            "La publicité achète une possibilité de diffusion ; elle ne répare ni une offre confuse ni une réponse client absente. Conservez l’option organique à budget publicitaire nul. Un test payant ne s’envisage que si cible, offre, capacité, droits, contact et mesure sont prêts et si une perte totale de l’enveloppe serait supportable. Cette introduction n’invite pas à emprunter pour acheter de la visibilité et ne recommande aucun montant.",
            "Avant tout test réel, écrivez objectif, action mesurée, durée choisie, enveloppe maximale, responsable et règle d’arrêt. Vérifiez si l’outil exprime un budget quotidien ou total, le mode de facturation, les limites effectivement applicables et les éventuels frais ou taxes ; les montants, minima, modalités et moyens de paiement sont à vérifier auprès de la plateforme. Évitez un lancement si ces paramètres ne sont pas compris. Le ciblage doit servir une offre adaptée, sans utiliser de données sensibles ou de listes obtenues sans base et autorisation appropriées.",
            "Consultez les règles publicitaires de la plateforme et celles applicables au Sénégal avant publication : offre transparente, droits vérifiés, absence de promesses trompeuses, protection des personnes. Un refus de publicité appelle lecture et correction ou recours prévu, pas contournement. Ne mettez pas en place de pixel, reciblage ou import de contacts sans examen des obligations de données et des consentements. Le cours ne crée aucun compte ni campagne, ne configure aucun paiement et ne promet pas qu’un outil publicitaire est disponible au Sénégal pour chaque compte.",
          ],
          takeaway:
            "Ne pas payer est une décision valable ; un test payant exige une limite comprise, une mesure et un arrêt possible.",
          sources: [],
        },
        {
          id: "digital-indicateurs-decisions",
          title: "Lire les indicateurs et choisir une amélioration",
          objective:
            "Calculer des ratios avec leurs dénominateurs et choisir un changement à tester.",
          paragraphs: [
            "La portée estime généralement les comptes ou personnes uniques touchés selon la définition du canal ; les impressions comptent des affichages et ne sont pas équivalentes. L’engagement regroupe des interactions dont la composition varie. Distinguez clics pertinents, demandes qualifiées et conversions confirmées. Notez source, période, organique ou payant et définition exacte ; n’additionnez pas les portées de plusieurs réseaux comme des personnes uniques sans méthode de déduplication.",
            "Convention pédagogique de ce cours : taux d’engagement = interactions retenues ÷ portée × 100 ; taux de clic pédagogique = clics ÷ impressions × 100 ; conversion des demandes = conversions ÷ demandes qualifiées × 100. Les plateformes peuvent employer d’autres bases : ne comparez que des données définies de la même manière. Coût par clic = dépense média ÷ clics ; coût par demande qualifiée = dépense média ÷ demandes qualifiées. Si le dénominateur est nul, l’indicateur est non calculable, pas zéro ni une preuve de succès. Un coût média nul ne signifie pas coût total nul : documentez aussi temps et production.",
            "Exemple intégralement fictif, sans objectif garanti : une publication touche 400 comptes, reçoit 20 interactions retenues et 12 clics pour 600 impressions. On relève 4 demandes qualifiées et 1 commande confirmée : engagement 5 %, clics 2 %, conversion des demandes 25 %. Dans un scénario payant séparé de 6 000 unités monétaires fictives (UM), les mêmes 12 clics donneraient 500 UM par clic et 1 500 UM par demande ; ce n’est ni un tarif réel ni un budget recommandé. Les petits nombres et l’attribution incertaine ne prouvent pas une causalité.",
            "Décidez par étape : portée sans clics → revoir pertinence et appel à l’action ; clics sans demandes → tester contact et clarté de l’offre ; demandes sans commandes → vérifier disponibilité, conditions et objections ; ventes mais coût incompatible → arrêter ou revoir le test. Ces pistes sont des hypothèses, pas des diagnostics automatiques. Changez un élément à la fois sur une période choisie, gardez la définition des indicateurs et notez le résultat. Ne développez pas une campagne uniquement sur des « j’aime » et ne poursuivez pas une dépense au-delà de la limite choisie.",
          ],
          takeaway:
            "Un indicateur utile a une période, une définition et un dénominateur ; il mène à une hypothèse de test, pas à une promesse.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Calculez les ratios du cas fictif : portée 400, interactions 20, impressions 600, clics 12, demandes qualifiées 4, conversions 1. Comparez scénario organique et scénario séparé à 6 000 UM. Définissez une amélioration et une règle d’arrêt ; précisez le résultat avec zéro demande.",
        guide:
          "Corrigé : engagement 20/400 = 5 % ; clics 12/600 = 2 % ; conversions 1/4 = 25 %. Scénario payant fictif : 6 000/12 = 500 UM par clic et 6 000/4 = 1 500 UM par demande. Organique : dépense média nulle mais temps et connexion à relever. Zéro demande : conversion des demandes et coût par demande non calculables. Tester la clarté du contact si des clics n’aboutissent pas, puis vérifier sur une période comparable ; arrêter à la limite choisie ou si droits, offre ou mesure ne sont pas prêts.",
      },
      quiz: [],
    },
  ] satisfies AcademyModule[],
};

export const courseSixQuiz: QuizQuestion[] = [
  {
    id: "six-q1",
    question: "Quel objectif digital est utile pour commencer ?",
    choices: [
      "Garantir des ventes",
      "Observer des demandes qualifiées sur une période définie",
      "Obtenir le plus d’abonnés sans regarder l’offre",
    ],
    correct: 1,
    explanation:
      "Une demande qualifiée relie visibilité et besoin ; l’objectif reste un test sans résultat garanti.",
  },
  {
    id: "six-q2",
    question: "Comment choisir son canal principal ?",
    choices: [
      "Selon la cible observée, les formats et ses moyens",
      "En ouvrant obligatoirement cinq comptes",
      "Selon une statistique inventée",
    ],
    correct: 0,
    explanation:
      "Le choix doit être justifié par les observations et la capacité à produire et répondre.",
  },
  {
    id: "six-q3",
    question: "Quelle approche est possible sans achat publicitaire ?",
    choices: [
      "Acheter de faux abonnés",
      "Envoyer des messages massifs",
      "Publier utilement et participer aux échanges attendus",
    ],
    correct: 2,
    explanation:
      "L’organique ne requiert pas de dépense média ; il mobilise cependant du temps et des ressources.",
  },
  {
    id: "six-q4",
    question: "Que doit relier une ligne du calendrier éditorial ?",
    choices: [
      "Une tendance et un résultat garanti",
      "Question client, format, preuve et appel à l’action",
      "Uniquement une date",
    ],
    correct: 1,
    explanation:
      "Le calendrier organise un message utile et une étape mesurable, avec responsable et droits vérifiés.",
  },
  {
    id: "six-q5",
    question:
      "Une musique tendance est visible dans une application. Peut-on l’utiliser commercialement partout ?",
    choices: [
      "Oui si on cite l’artiste",
      "Oui si la vidéo est courte",
      "Non, il faut vérifier licence, usage, territoire et canal",
    ],
    correct: 2,
    explanation:
      "Disponibilité et crédit ne remplacent pas les droits commerciaux ; la licence d’un canal ne couvre pas automatiquement un autre.",
  },
  {
    id: "six-q6",
    question: "Un client envoie une photo en privé. Avant publication commerciale, que faire ?",
    choices: [
      "Demander un consentement explicite pour ce contenu et cet usage",
      "La publier car il l’a envoyée",
      "Publier son numéro pour le remercier",
    ],
    correct: 0,
    explanation:
      "Le partage privé n’autorise pas la diffusion ; données et droits doivent aussi être protégés.",
  },
  {
    id: "six-q7",
    question: "Une personne refuse les messages promotionnels. Quelle suite ?",
    choices: [
      "Changer de numéro pour la contacter",
      "Arrêter ces messages et respecter sa demande",
      "L’ajouter à un groupe",
    ],
    correct: 1,
    explanation:
      "Le refus doit être respecté ; pas de contournement ni de groupe exposant ses coordonnées.",
  },
  {
    id: "six-q8",
    question: "Avec 20 interactions pour 400 comptes touchés, quel taux pédagogique d’engagement ?",
    choices: ["20 %", "80 %", "5 %"],
    correct: 2,
    explanation: "20 ÷ 400 × 100 = 5 %, en annonçant la portée comme dénominateur.",
  },
  {
    id: "six-q9",
    question: "Quel coût par demande calculer si aucune demande qualifiée n’est observée ?",
    choices: ["Non calculable : dénominateur nul", "Zéro, donc succès", "Un tarif standard"],
    correct: 0,
    explanation:
      "Une division par zéro n’est pas définie ; il faut examiner le parcours et la mesure, pas inventer un coût.",
  },
  {
    id: "six-q10",
    question: "Quand est-il prudent de ne pas lancer de publicité ?",
    choices: [
      "Jamais, elle est obligatoire",
      "Quand offre, droits, mesure ou limite de dépense ne sont pas prêts",
      "Seulement quand on a déjà beaucoup de ventes",
    ],
    correct: 1,
    explanation:
      "L’organique reste une option ; un test payant doit avoir un cadre maîtrisé et aucun résultat n’est garanti.",
  },
];

export const digitalChecklistFields = [
  "Cible et proposition de valeur reprises des formations précédentes",
  "Objectif, période et définition de la demande qualifiée",
  "Canal principal, contact, zone et capacité de réponse",
  "Trois piliers et calendrier : responsable, format, action",
  "Photo, script vidéo, lisibilité et version sans son",
  "Licences images/musiques, consentements et données à masquer",
  "Offre transparente, disponibilité et conditions vérifiées",
  "Routine organique, modération et suivi consenti",
  "Indicateurs : source, période, définition et dénominateur",
  "Décision organique ou test payant conditionnel, limite et arrêt",
];
export const digitalThirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action:
      "Reprendre cible et offre, fixer objectif et indicateur, choisir canal/contact et vérifier profil, accès et parcours. Garder un budget publicitaire nul par défaut.",
  },
  {
    period: "Jours 8 à 14",
    action:
      "Préparer trois piliers, calendrier, photo et script vidéo. Vérifier droits, consentements, transparence et lisibilité ; tester le contact avant diffusion réelle.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Mettre en œuvre seulement les contenus autorisés sur vos propres canaux, répondre utilement et suivre les demandes avec des données minimales. Ajuster le rythme à votre capacité.",
  },
  {
    period: "Jours 22 à 30",
    action:
      "Comparer les indicateurs définis, choisir une amélioration et préparer le prochain test organique. Envisager un test payant seulement si ses conditions sont maîtrisées ; sinon ne pas payer. Aucun résultat promis.",
  },
];
export const digitalResources = [
  {
    name: "Meta — bonnes pratiques pour les publications de Page Facebook",
    url: "https://en-gb.facebook.com/business/help/134641900522571",
    note: "Visuels fidèles et publications orientées vers une action ; formats et interface à revérifier.",
    consultedAt: "12 novembre 2026",
  },
  {
    name: "Meta — tableaux de bord Instagram",
    url: "https://en-gb.facebook.com/business/help/257516379077270",
    note: "Repères sur portée et engagement ; outils variables selon compte, région et éligibilité.",
    consultedAt: "12 novembre 2026",
  },
  {
    name: "LinkedIn — Pages d’entreprise",
    url: "https://business.linkedin.com/marketing-solutions/linkedin-pages",
    note: "Présentation et contenus professionnels ; disponibilité des fonctions à vérifier sur votre compte.",
    consultedAt: "12 novembre 2026",
  },
  {
    name: "WhatsApp — politique de messagerie Business",
    url: "https://business.whatsapp.com/policy",
    note: "Identité exacte et respect des demandes d’arrêt ; version affichée du 23 septembre 2026. Ne pas confondre application et plateforme technique.",
    consultedAt: "12 novembre 2026",
  },
  {
    name: "Meta — accès à la bibliothèque musicale sous licence",
    url: "https://en-gb.facebook.com/business/help/402084904469945",
    note: "Restrictions d’usage commercial : vérifier droits de chaque morceau et usage prévu.",
    consultedAt: "12 novembre 2026",
  },
  {
    name: "TikTok — Commercial Music Library",
    url: "https://ads.tiktok.com/resources/help/article/commercial-music-library?lang=en",
    note: "Bibliothèque commerciale et liens vers ses conditions ; page datée de juillet 2025, droits et disponibilités à revérifier.",
    consultedAt: "12 novembre 2026",
  },
  {
    name: "Meta — standards publicitaires",
    url: "https://transparency.meta.com/policies/ad-standards/",
    note: "Cadre évolutif : vérifier règles, restrictions et procédure de réexamen avant tout test réel.",
    consultedAt: "12 novembre 2026",
  },
  {
    name: "Sénégal — Commission de Protection des Données Personnelles",
    url: "https://www.cdp.sn/",
    note: "Source institutionnelle pour vérifier le cadre applicable et les formalités ; pas de conseil juridique personnalisé.",
    consultedAt: "12 novembre 2026",
  },
];

/** Course conventions, not a reproduction of every platform's metric definitions. */
export function digitalRate(numerator: number, denominator: number) {
  return denominator > 0 ? (numerator * 100) / denominator : null;
}
export function digitalMediaCost(spend: number, outcomes: number) {
  return outcomes > 0 ? spend / outcomes : null;
}
export function courseSixProgress(completed: string[]) {
  const lessons = courseSix.modules.flatMap((module) => module.lessons);
  const done = lessons.filter((lesson) => completed.includes(lesson.id)).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone: courseSix.modules.filter((module) =>
      module.lessons.every((lesson) => completed.includes(lesson.id)),
    ).length,
  };
}
export function courseSixResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseSixQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseSixPassPercent,
  };
}
