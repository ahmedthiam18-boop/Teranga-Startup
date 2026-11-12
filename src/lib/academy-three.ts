import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseThreePassPercent = 70;
export const courseThree = {
  number: 3,
  title: "Étude de marché et stratégie commerciale",
  description:
    "Comprenez votre marché, écoutez vos clients et construisez une stratégie commerciale réaliste à partir de preuves recueillies sur le terrain sénégalais.",
  audience:
    "Porteurs de projet et entrepreneurs qui ont une idée ou une première offre et souhaitent mieux connaître leurs clients, leurs concurrents et leurs canaux de vente au Sénégal.",
  duration: "8 à 10 heures (durée indicative)",
  skills: [
    "Délimiter un marché et choisir une clientèle cible",
    "Étudier la demande sans inventer de chiffres",
    "Comparer les concurrents et les alternatives",
    "Concevoir et conduire une enquête terrain",
    "Clarifier sa proposition de valeur et son positionnement",
    "Construire un plan commercial et choisir ses canaux",
  ],
  modules: [
    {
      id: "marche-cible",
      title: "Définir son marché et sa clientèle cible",
      lessons: [
        {
          id: "perimetre-marche",
          title: "Délimiter le marché réellement étudié",
          objective:
            "Passer d’un marché trop vaste à un périmètre observable et utile à vos décisions.",
          paragraphs: [
            "Un marché réunit une demande, une offre et les conditions dans lesquelles les échanges se font. Pour l’étudier, précisez le besoin, les clients, la zone, le type d’achat et la période observée. « Le marché sénégalais de l’habillement » est trop large pour guider une première décision ; « l’achat de tenues de travail par de petites équipes dans une zone définie » donne déjà un terrain d’observation.",
            "Distinguez le marché potentiel, qui regroupe les personnes ou organisations susceptibles d’être concernées, du marché accessible avec vos moyens actuels. Votre zone desservie, votre capacité de production, vos horaires et vos canaux limitent ce que vous pouvez réellement servir. Cette formation ne fournit aucune estimation de taille de marché : construisez vos propres données datées et documentées.",
            "Cas fil rouge entièrement fictif : JÀMM LINGE imagine un service de collecte, repassage et livraison de vêtements. Son premier périmètre pourrait être les actifs d’un quartier précis, sur des créneaux que l’équipe peut couvrir. Rien ne prouve encore que ces actifs veulent ce service, ni qu’ils accepteraient de confier leurs vêtements : ce sont des hypothèses à tester.",
          ],
          takeaway:
            "Un bon périmètre précise qui achète, quel besoin, où et dans quelles conditions ; il ne suppose ni volume ni croissance.",
          sources: [],
        },
        {
          id: "segmentation-cible",
          title: "Segmenter puis choisir une cible prioritaire",
          objective:
            "Créer des groupes de clients utiles et choisir où concentrer vos premiers efforts.",
          paragraphs: [
            "La segmentation regroupe des clients selon des différences qui changent réellement leur besoin ou leur achat : situation d’usage, fréquence, contrainte de temps, lieu, budget observé ou circuit de décision. L’âge ou le genre ne sont pertinents que s’ils expliquent une différence constatée. Évitez les portraits fondés sur des stéréotypes.",
            "Pour chaque segment, notez le problème, la solution actuelle, le moment d’achat, la personne qui décide et celle qui paie. Comparez ensuite les segments selon leur accessibilité, l’intensité du problème constatée, votre capacité à servir et les apprentissages possibles. Ne transformez pas une préférence personnelle en potentiel commercial démontré.",
            "Pour le cas fictif JÀMM LINGE, « actifs pressés » reste vague. Un segment de travail pourrait être les personnes qui utilisent déjà un pressing et rencontrent une difficulté de déplacement ; un autre, les petites organisations qui confient des tenues à repasser. Leurs attentes, leur décision d’achat et leur mode de service diffèrent : il faut choisir un premier groupe à interroger.",
          ],
          takeaway:
            "Une cible prioritaire est un choix provisoire fondé sur des observations, pas une définition de tous vos clients futurs.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Rédigez la fiche de périmètre de votre projet : besoin, zone, période, clients, achat étudié et limites de votre capacité. Proposez trois segments avec leurs situations d’achat, puis choisissez une cible prioritaire et expliquez ce choix.",
        guide:
          "Votre réponse doit séparer faits observés et hypothèses. Un segment utile implique une façon différente d’écouter, d’offrir ou de vendre. Si trois segments ont exactement les mêmes besoins et comportements, votre découpage n’apporte pas encore de décision.",
      },
      quiz: [],
    },
    {
      id: "demande-enquete",
      title: "Étudier la demande et mener l’enquête terrain",
      lessons: [
        {
          id: "demande-preuves",
          title: "Comprendre la demande avec des preuves",
          objective:
            "Observer les comportements, les freins et les conditions d’achat sans fabriquer de statistiques.",
          paragraphs: [
            "Étudier la demande consiste à comprendre qui rencontre le problème, à quelle fréquence, comment il le résout aujourd’hui et dans quelles conditions il envisage un autre choix. Les achats passés, les devis demandés, les essais et les abandons sont généralement plus instructifs que les déclarations enthousiastes. Une intention exprimée n’est pas une commande.",
            "Construisez un tableau de preuves : fait ou citation anonymisée, date, contexte, source et interprétation. Notez aussi les contradictions et les personnes qui n’ont pas le problème. Ne généralisez pas les réponses d’un petit groupe à tout Dakar ou à tout le Sénégal ; indiquez toujours qui a été interrogé et ce que votre échantillon ne permet pas de conclure.",
            "Dans l’exemple fictif JÀMM LINGE, une personne qui trouve le service pratique ne constitue pas une preuve de demande solvable. Il faut comprendre ses habitudes actuelles, la dernière fois qu’elle a utilisé une solution, ce qui compte dans son choix et ce qui l’empêcherait d’essayer. Aucun taux d’intérêt ni chiffre de vente ne doit être déduit de quelques échanges.",
          ],
          takeaway:
            "La demande s’étudie avec des comportements et des preuves contextualisées, jamais avec des chiffres supposés.",
          sources: [],
        },
        {
          id: "questionnaire-terrain",
          title: "Préparer un questionnaire et organiser le terrain",
          objective:
            "Recueillir des réponses comparables avec des questions neutres et une organisation simple.",
          paragraphs: [
            "Commencez par la décision que l’enquête doit éclairer : choisir une cible, comprendre un frein ou comparer deux canaux. Préparez des questions courtes, une idée à la fois. Demandez d’abord les faits : « Parlez-moi de la dernière fois… », « Qu’avez-vous fait ? », « Qu’est-ce qui a été difficile ? ». N’annoncez pas votre solution comme excellente et évitez « Vous achèteriez, n’est-ce pas ? ».",
            "Testez le questionnaire avec une personne volontaire avant le terrain. Vérifiez sa durée, la compréhension des mots et l’ordre des questions. Pour un questionnaire quantitatif, utilisez des réponses exclusives et prévoyez « autre » ou « ne sait pas » lorsque nécessaire. Pour un entretien qualitatif, laissez la personne raconter puis relancez sur un exemple précis.",
            "Choisissez les lieux et moments qui permettent de rencontrer la cible : abords d’un lieu de travail, marché, boutique ou réseau professionnel, avec l’autorisation nécessaire. Expliquez l’objectif, demandez le consentement, n’enregistrez pas sans accord et ne collectez aucune coordonnée inutile. JÀMM LINGE peut ainsi comparer des entretiens anonymisés menés dans un même périmètre, sans prétendre qu’ils représentent tous les consommateurs sénégalais.",
          ],
          takeaway:
            "Une enquête utile commence par une décision à prendre, utilise des questions neutres et respecte les participants.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez huit questions : quatre sur des faits passés, deux sur les alternatives, une sur les critères de choix et une sur les freins. Réalisez des entretiens auprès de personnes volontaires correspondant à votre cible, puis remplissez un tableau de preuves sans noms ni statistiques extrapolées.",
        guide:
          "Relisez chaque question : suggère-t-elle la réponse ? Demandez-vous ce qu’une réponse permettra de décider. Présentez séparément les points convergents, les désaccords, les cas défavorables et les limites de votre collecte.",
      },
      quiz: [],
    },
    {
      id: "concurrence",
      title: "Analyser la concurrence et les alternatives",
      lessons: [
        {
          id: "cartographie-concurrents",
          title: "Cartographier concurrents et solutions de remplacement",
          objective: "Identifier ce que le client utilise réellement avant de vous choisir.",
          paragraphs: [
            "Un concurrent direct propose une offre comparable à une cible proche. Un concurrent indirect répond au même besoin avec une autre solution. Il existe aussi le bricolage, l’aide d’un proche, le report de l’achat ou le fait de ne rien faire. Votre véritable comparaison doit partir des alternatives citées par les clients, pas seulement des entreprises que vous connaissez.",
            "Pour chaque acteur, notez uniquement ce que vous pouvez documenter : offre visible, zone desservie, canal, conditions affichées, expérience vécue par un client et date d’observation. Ne copiez pas des commentaires comme des vérités établies et n’inventez ni prix, ni part de marché, ni faiblesse. Une observation datée sur un point de vente ne décrit pas toute l’entreprise.",
            "Pour JÀMM LINGE, les alternatives fictives à vérifier pourraient être le pressing du quartier, le repassage à domicile, l’aide d’un proche ou le report. La question n’est pas « comment être le seul ? », mais « dans quelle situation notre service apporterait-il une différence utile et réalisable ? ».",
          ],
          takeaway:
            "La concurrence comprend toutes les solutions du client, y compris ne rien changer.",
          sources: [],
        },
        {
          id: "comparaison-concurrentielle",
          title: "Comparer les offres et repérer un espace crédible",
          objective: "Construire une grille de comparaison qui éclaire votre positionnement.",
          paragraphs: [
            "Choisissez des critères importants pour la cible : accessibilité, délai effectivement constaté, simplicité de commande, confiance, qualité du service, accompagnement ou conditions de paiement. Ne retenez que les critères que vous pouvez observer ou faire évaluer. Le prix doit être relevé avec sa date, l’unité et les conditions associées, sans supposer qu’il reste identique ailleurs.",
            "Construisez une grille avec une colonne par alternative et une ligne par critère. Ajoutez une colonne « preuve et date » et une mention « inconnu » lorsque vous ne savez pas. Une case vide vaut mieux qu’une supposition. Demandez ensuite aux clients quels critères pèsent réellement dans leur choix : votre propre classement ne suffit pas.",
            "Un espace crédible est un besoin mal servi que vous pouvez traiter avec vos ressources. JÀMM LINGE pourrait découvrir que la difficulté principale n’est pas le repassage lui-même, mais l’organisation de la collecte. Cette piste resterait une hypothèse à tester ; elle ne justifie ni une promesse de rapidité ni un investissement important avant vérification.",
          ],
          takeaway:
            "Une analyse concurrentielle honnête distingue les preuves, les inconnues et les attentes prioritaires des clients.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Listez trois concurrents ou alternatives réellement rencontrés par votre cible. Créez une grille de six critères avec preuves, dates et cases « inconnu ». Faites classer ces critères par des clients potentiels et rédigez une conclusion sans inventer de part de marché.",
        guide:
          "Votre conclusion doit relier un critère important, une insatisfaction observée et une capacité que vous pouvez réellement développer. Supprimez toute affirmation sur un concurrent qui n’est pas étayée par une source ou une observation identifiable.",
      },
      quiz: [],
    },
    {
      id: "valeur-positionnement",
      title: "Formuler la proposition de valeur et le positionnement",
      lessons: [
        {
          id: "proposition-valeur",
          title: "Construire une proposition de valeur vérifiable",
          objective:
            "Relier un problème prioritaire, un bénéfice attendu et une solution réalisable.",
          paragraphs: [
            "La proposition de valeur explique pourquoi une cible choisirait votre offre. Elle relie une situation et un problème précis à un bénéfice utile, puis aux éléments concrets qui rendent ce bénéfice possible. Une caractéristique comme « application mobile » ou « livraison » n’est pas suffisante : il faut préciser ce qu’elle change pour le client.",
            "Utilisez la trame : « Pour [cible et situation], qui rencontre [problème constaté], notre offre apporte [bénéfice] grâce à [fonctionnement], contrairement à [alternative]. » Retirez les superlatifs et les promesses impossibles à prouver. Ajoutez sous la phrase les preuves déjà obtenues et les hypothèses encore à tester.",
            "Exemple purement fictif : « Pour les actifs d’un quartier qui ont déjà recours à un pressing et manquent de temps pour s’y rendre, JÀMM LINGE envisage une collecte organisée sur créneau. » Cette phrase ne doit être utilisée que si les entretiens confirment le problème et si l’équipe peut tenir le créneau. Elle ne promet ni économie, ni qualité supérieure, ni disponibilité générale.",
          ],
          takeaway:
            "Une proposition de valeur solide est comprise par la cible et soutenue par un fonctionnement réellement testable.",
          sources: [],
        },
        {
          id: "positionnement",
          title: "Choisir et tester son positionnement",
          objective:
            "Clarifier la place de votre offre dans l’esprit du client et dans vos choix commerciaux.",
          paragraphs: [
            "Le positionnement résume la place que vous souhaitez occuper par rapport aux alternatives : pour qui, dans quelle situation, avec quelle différence et quelle preuve. Il guide le contenu de l’offre, le discours, les canaux et parfois le prix. Un slogan seul ne crée pas un positionnement ; l’expérience doit confirmer la promesse.",
            "Choisissez une différence pertinente pour la cible et défendable avec vos moyens. « Haut de gamme », « pas cher » ou « meilleur » restent vagues sans critère observable. Testez deux formulations auprès de personnes de la cible : demandez ce qu’elles comprennent, ce qu’elles attendent ensuite et à quelle alternative elles comparent l’offre.",
            "Si JÀMM LINGE choisissait la régularité des créneaux comme différence, il faudrait définir comment les créneaux sont proposés et suivis, puis tester cette organisation à petite échelle. Si les clients privilégient plutôt la confiance ou le soin des vêtements, le positionnement devra être revu. Ne changez pas de promesse uniquement pour plaire à tous.",
          ],
          takeaway:
            "Le positionnement est un choix cohérent entre cible, différence et preuve ; il se vérifie dans l’expérience client.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Rédigez votre proposition de valeur avec la trame du cours. Listez trois preuves nécessaires, deux alternatives et la différence que vous pouvez tester. Préparez deux formulations de positionnement et consignez les reformulations obtenues auprès de votre cible.",
        guide:
          "Vérifiez que votre phrase contient une cible, une situation, un problème et un bénéfice. Si la différence repose sur « mieux » ou « qualité », transformez-la en élément observable. Conservez les objections : elles indiquent souvent une condition de l’offre ou un problème de ciblage.",
      },
      quiz: [],
    },
    {
      id: "strategie-commerciale",
      title: "Construire la stratégie et le parcours de vente",
      lessons: [
        {
          id: "objectifs-offre",
          title: "Définir les objectifs, l’offre et le prix à tester",
          objective: "Transformer le positionnement en choix commerciaux cohérents et mesurables.",
          paragraphs: [
            "Un objectif commercial utile précise une action, une période et une preuve : nombre d’entretiens, de devis, d’essais ou de ventes réellement enregistrées. Fixez vos objectifs à partir de votre capacité et de vos observations, sans recopier un chiffre de réussite. Distinguez objectif d’apprentissage, objectif d’activité et résultat effectivement obtenu.",
            "Décrivez précisément l’offre testée : contenu, limites, zone, étapes, conditions et ce qui n’est pas inclus. Pour le prix, réunissez vos coûts réels, les prix documentés des alternatives et les retours de la cible. Un prix accepté en conversation n’est pas une vente ; un prix inférieur aux coûts n’est pas une stratégie viable par défaut. Aucun tarif de référence sénégalais n’est fourni ici.",
            "JÀMM LINGE pourrait tester une offre clairement limitée à un créneau et une zone, avec un prix calculé à partir de ses propres coûts et conditions. L’objectif serait alors d’observer les demandes et difficultés réelles, pas de déclarer un chiffre d’affaires prévisionnel comme acquis. Toute vente réelle suppose aussi de vérifier les obligations applicables à l’activité.",
          ],
          takeaway:
            "La stratégie commerciale relie un objectif vérifiable, une offre claire, un prix documenté et une capacité réelle.",
          sources: [],
        },
        {
          id: "parcours-vente",
          title: "Organiser le parcours de vente et le suivi",
          objective: "Préparer chaque étape entre le premier contact et la fidélisation.",
          paragraphs: [
            "Décrivez le parcours : découverte, premier échange, compréhension du besoin, proposition, décision, paiement, livraison du service et suivi. Pour chaque étape, précisez le message, le support, le responsable et la preuve enregistrée. Un message sur WhatsApp, une visite en boutique ou une démonstration ne sont utiles que s’ils font avancer une étape identifiée.",
            "Préparez un discours simple : situation reconnue, question d’écoute, bénéfice, fonctionnement, conditions et prochaine étape. Ne masquez ni prix, ni délai, ni limite. Traitez les objections comme des informations : prix, confiance, utilité ou mauvais moment. Ne relancez pas une personne qui refuse et ne collectez pas ses coordonnées sans base légitime.",
            "Tenez un tableau minimal avec date, canal, étape, prochaine action et résultat. Ne confondez pas contacts et clients. Pour JÀMM LINGE, une demande de renseignement n’est ni une commande ni un client fidèle. Le suivi doit permettre de comprendre où les personnes s’arrêtent et quelle étape améliorer avant d’augmenter la prospection.",
          ],
          takeaway:
            "Un parcours de vente suivi rend visibles les blocages et évite de confondre visibilité, contacts et revenus.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Définissez un objectif commercial et un objectif d’apprentissage pour votre prochaine période. Décrivez votre offre test, les éléments du prix à documenter et les sept étapes de votre parcours de vente. Préparez votre tableau de suivi avec des catégories non ambiguës.",
        guide:
          "Choisissez des indicateurs que vous pouvez enregistrer sans inventer : contacts répondus, devis envoyés, essais réalisés, commandes confirmées ou motifs de refus. Écrivez les conditions de l’offre avant le discours promotionnel et prévoyez une prochaine action pour chaque étape.",
      },
      quiz: [],
    },
    {
      id: "distribution-action",
      title: "Choisir les canaux et passer au plan d’action",
      lessons: [
        {
          id: "canaux-distribution",
          title: "Sélectionner les canaux de distribution et de communication",
          objective:
            "Choisir des canaux adaptés au client, à l’offre et aux ressources disponibles.",
          paragraphs: [
            "Un canal de distribution permet au client de commander, payer ou recevoir l’offre ; un canal de communication la fait connaître. Ils peuvent se rejoindre mais ne sont pas interchangeables. Vente directe, point de vente, livraison, partenaire, téléphone ou messagerie impliquent des coûts, des preuves et des contraintes différents.",
            "Comparez chaque canal selon sa présence réelle dans les habitudes de la cible, son coût complet, votre capacité de suivi, la confiance nécessaire et la qualité de l’expérience. Commencez par un petit nombre de canaux que vous pouvez tester correctement. Un partenaire envisagé n’est pas un partenaire confirmé ; formalisez ses responsabilités avant d’annoncer son rôle.",
            "Pour JÀMM LINGE, une messagerie pourrait faciliter la demande de collecte, tandis qu’un point de dépôt changerait l’organisation et les responsabilités. Le test doit observer le parcours complet, y compris les erreurs et les coûts de déplacement, et pas seulement le nombre de messages reçus. Aucun canal n’est présenté comme universellement meilleur.",
          ],
          takeaway:
            "Choisissez les canaux par leur adéquation au parcours client et à vos moyens, puis mesurez leur fonctionnement complet.",
          sources: [],
        },
        {
          id: "plan-commercial",
          title: "Assembler un plan d’action commercial sur 30 jours",
          objective:
            "Prioriser les actions, responsables, preuves et décisions de votre prochaine étape.",
          paragraphs: [
            "Rassemblez vos résultats : périmètre, cible, preuves de demande, alternatives, proposition de valeur, offre test, parcours et canaux. Repérez d’abord les incertitudes qui peuvent faire échouer le projet. Votre plan doit réduire ces incertitudes avant de chercher davantage de visibilité ou d’investissement.",
            "Pour chaque action, indiquez le responsable, la date choisie, le moyen nécessaire, la preuve attendue et le critère de décision. Exemple : tester un canal pendant une période définie, puis décider de le conserver, de le modifier ou de l’arrêter selon les résultats réellement enregistrés. Ne fixez pas un objectif de ventes sans capacité ni historique pour le justifier.",
            "Le plan pédagogique proposé dans cette formation organise quatre semaines de travail ; ce n’est ni un délai administratif ni une promesse de résultat. À la fin, présentez ce qui est confirmé, contredit ou encore inconnu. JÀMM LINGE reste un cas fictif : votre propre plan doit utiliser vos observations et vos documents, pas les hypothèses du cas.",
          ],
          takeaway:
            "Un plan commercial utile transforme les apprentissages en actions datées et en décisions explicites, sans garantir les ventes.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Comparez trois canaux avec les critères du cours, choisissez ceux à tester et rédigez votre plan de 30 jours. Pour chaque action, ajoutez responsable, date, preuve et décision attendue. Terminez par les trois incertitudes qui restent à réduire.",
        guide:
          "Votre plan doit suivre une logique : vérifier la cible et la demande, comparer les alternatives, tester l’offre et le parcours, puis analyser les canaux. Ne remplissez pas les cellules de résultats avant le terrain et ne transformez pas une intention en vente.",
      },
      quiz: [],
    },
  ] satisfies AcademyModule[],
};

export const courseThreeQuiz: QuizQuestion[] = [
  {
    id: "three-q1",
    question: "Quel périmètre de marché est le plus utile pour commencer ?",
    choices: [
      "Tous les consommateurs du Sénégal sans distinction",
      "Un besoin, une cible, une zone et des conditions d’achat précisés",
      "Uniquement le nom du secteur d’activité",
    ],
    correct: 1,
    explanation:
      "Un périmètre explicite permet d’observer les bons comportements et de reconnaître les limites de l’étude.",
  },
  {
    id: "three-q2",
    question: "Qu’est-ce qu’un segment utile ?",
    choices: [
      "Un groupe dont les besoins ou comportements d’achat justifient une approche distincte",
      "N’importe quel groupe défini uniquement par l’âge",
      "Une liste de personnes certaines d’acheter",
    ],
    correct: 0,
    explanation:
      "La segmentation doit éclairer une décision d’offre, d’écoute ou de vente et rester fondée sur des observations.",
  },
  {
    id: "three-q3",
    question: "Quelle preuve renseigne le mieux une habitude de demande ?",
    choices: [
      "Un compliment général sur l’idée",
      "Une promesse d’achat dans le futur",
      "Le récit documenté d’un achat ou d’une solution utilisée récemment",
    ],
    correct: 2,
    explanation:
      "Les comportements passés et leurs contextes sont plus instructifs qu’une intention ou une réponse de politesse.",
  },
  {
    id: "three-q4",
    question: "Quelle question de questionnaire est la plus neutre ?",
    choices: [
      "Vous aimez mon excellent service, n’est-ce pas ?",
      "Parlez-moi de la dernière fois où vous avez rencontré cette situation",
      "Vous allez forcément acheter ce service ?",
    ],
    correct: 1,
    explanation:
      "Une question ouverte sur un fait récent limite l’influence de l’enquêteur et fait émerger le contexte.",
  },
  {
    id: "three-q5",
    question: "Que faut-il inclure dans l’analyse concurrentielle ?",
    choices: [
      "Seulement les entreprises avec le même logo de secteur",
      "Les concurrents, les alternatives indirectes et la possibilité de ne rien changer",
      "Des parts de marché estimées sans source",
    ],
    correct: 1,
    explanation:
      "Le client compare toutes les solutions disponibles, y compris le bricolage, le report ou l’absence d’achat.",
  },
  {
    id: "three-q6",
    question: "Comment traiter une information inconnue dans une grille concurrentielle ?",
    choices: [
      "Écrire « inconnu » et chercher une preuve datée",
      "Inventer une valeur plausible",
      "Supposer que le concurrent est mauvais",
    ],
    correct: 0,
    explanation:
      "Une inconnue explicite protège la décision ; une supposition présentée comme un fait fausse la comparaison.",
  },
  {
    id: "three-q7",
    question: "Quelle formule décrit une proposition de valeur ?",
    choices: [
      "Une cible, un problème, un bénéfice et un fonctionnement réalisable",
      "Un slogan avec le mot « meilleur »",
      "Une liste de caractéristiques sans client",
    ],
    correct: 0,
    explanation:
      "La proposition de valeur relie l’utilité pour une cible au moyen concret de délivrer le bénéfice.",
  },
  {
    id: "three-q8",
    question: "Qu’est-ce qu’un positionnement cohérent ?",
    choices: [
      "Une promesse différente pour chaque personne",
      "Une différence vague impossible à observer",
      "Un choix de cible, de différence et de preuve confirmé par l’expérience",
    ],
    correct: 2,
    explanation:
      "Le positionnement guide toute l’offre et doit être compris par la cible et tenu dans le service.",
  },
  {
    id: "three-q9",
    question: "Comment choisir un canal de distribution ?",
    choices: [
      "Copier le canal le plus visible sans le tester",
      "Comparer les habitudes de la cible, les coûts, le suivi et la capacité à servir",
      "Choisir uniquement celui qui demande le moins d’organisation",
    ],
    correct: 1,
    explanation:
      "Le canal doit être évalué sur tout le parcours client et sur les ressources nécessaires, pas sur sa seule visibilité.",
  },
  {
    id: "three-q10",
    question: "Que contient une action d’un plan commercial utile ?",
    choices: [
      "Un responsable, une date, une preuve attendue et une décision",
      "Une promesse de chiffre d’affaires garanti",
      "Uniquement le nom d’un réseau social",
    ],
    correct: 0,
    explanation:
      "Le plan relie les actions à des preuves réelles et à une décision : poursuivre, modifier ou arrêter.",
  },
];

export const marketStudyFields = [
  "Périmètre du marché : besoin, zone, période et limites",
  "Cible prioritaire et situation d’achat",
  "Preuves de demande, contradictions et limites de l’enquête",
  "Concurrents, alternatives et preuves datées",
  "Proposition de valeur et hypothèses à tester",
  "Positionnement et différence observable",
  "Offre test, objectifs commerciaux et éléments du prix",
  "Parcours de vente et canaux à tester",
  "Décisions et incertitudes restantes",
];

export const commercialThirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action:
      "Délimiter le marché, choisir une cible, préparer le questionnaire et commencer les entretiens volontaires.",
  },
  {
    period: "Jours 8 à 14",
    action:
      "Analyser les preuves de demande, cartographier les alternatives et compléter la grille concurrentielle.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Formuler la valeur et le positionnement, décrire l’offre test et vérifier le parcours de vente.",
  },
  {
    period: "Jours 22 à 30",
    action:
      "Tester les canaux choisis à petite échelle, enregistrer les résultats réels et décider des prochaines actions.",
  },
];

export function courseThreeProgress(completed: string[]) {
  const lessons = courseThree.modules.flatMap((module) => module.lessons);
  const done = lessons.filter((lesson) => completed.includes(lesson.id)).length;
  const modulesDone = courseThree.modules.filter((module) =>
    module.lessons.every((lesson) => completed.includes(lesson.id)),
  ).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone,
  };
}

export function courseThreeResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseThreeQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseThreePassPercent,
  };
}
