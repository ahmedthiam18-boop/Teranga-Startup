import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseOnePassPercent = 70;
export const courseOne = {
  number: 1,
  title: "De l'idée au projet entrepreneurial",
  description:
    "Passez d’une idée vague à un projet entrepreneurial clair, testable et structuré, ancré dans les besoins de votre communauté au Sénégal.",
  audience:
    "Débutants, porteurs d’idée, jeunes, femmes et toute personne souhaitant structurer une première activité au Sénégal.",
  duration: "6 à 8 heures (durée indicative)",
  skills: [
    "Identifier un problème réel",
    "Définir un client cible",
    "Formuler une proposition de valeur",
    "Construire un modèle économique simple",
    "Tester son idée",
    "Définir un plan d’action",
  ],
  modules: [
    {
      id: "idee",
      title: "Comprendre l’entrepreneuriat et trouver une idée",
      lessons: [
        {
          id: "entreprendre",
          title: "Entreprendre : résoudre un problème",
          objective: "Comprendre la différence entre une idée et une opportunité.",
          paragraphs: [
            "Entreprendre consiste à organiser des ressources pour apporter une solution utile à des personnes et rendre l’activité viable. Cela peut commencer avec une petite activité ; il n’est pas nécessaire de disposer d’une grande équipe pour réfléchir à un projet.",
            "Une idée est une possibilité : vendre des jus, réparer des téléphones, proposer une livraison. Une opportunité est une idée soutenue par des observations : un problème fréquent, des personnes concernées et une volonté de payer à vérifier. Une conviction personnelle n’est pas une preuve de demande.",
            "TERANGA FRAIS est une activité entièrement fictive de jus locaux, créée uniquement pour ce cours. Son point de départ : l’hypothèse que certains actifs cherchent une boisson pratique pendant leur pause. Nous ne savons pas encore si ce besoin existe ni si la solution convient.",
          ],
          takeaway:
            "Une bonne idée commence par un problème à vérifier, pas par une promesse de succès.",
          sources: [],
        },
        {
          id: "observer",
          title: "Observer les besoins autour de soi",
          objective: "Faire émerger des idées à partir du terrain.",
          paragraphs: [
            "Observez votre quartier, les marchés, les transports, les écoles ou les lieux de travail : où les personnes perdent-elles du temps, rencontrent-elles une difficulté ou renoncent-elles à un achat ? Écoutez sans supposer que tout le monde vit la même situation.",
            "Vos savoir-faire, les ressources locales, les demandes répétées et les alternatives insatisfaisantes sont des sources d’idées. Pour chaque problème, notez qui le rencontre, quand et quelle solution cette personne utilise déjà.",
            "Dans le cas fictif TERANGA FRAIS, on observe les pauses déjeuner et les boissons déjà achetées. L’absence de notre produit ne signifie pas l’absence d’alternative : eau, jus préparés à domicile ou autres vendeurs peuvent déjà répondre au besoin.",
          ],
          takeaway: "Décrivez des faits observés et séparez-les de vos hypothèses.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "10 problèmes autour de moi : listez dix difficultés observées. Pour chacune, indiquez les personnes concernées, le contexte et l’alternative actuelle. Choisissez une difficulté à explorer.",
        guide:
          "Retenez un problème accessible à observer, plutôt que l’idée la plus spectaculaire. Exemple fictif : une pause trop courte pour acheter une boisson ; la fréquence et l’importance restent à confirmer.",
      },
      quiz: [],
    },
    {
      id: "clients",
      title: "Identifier un problème et comprendre ses clients",
      lessons: [
        {
          id: "cible",
          title: "Du besoin au client cible",
          objective: "Construire un persona simple fondé sur des observations.",
          paragraphs: [
            "Un problème décrit une difficulté concrète. Un besoin exprime ce que la personne cherche à obtenir. “Les gens veulent du jus” est trop général ; “pendant une pause courte, certains actifs cherchent une boisson disponible à proximité” est une hypothèse plus testable.",
            "Définissez une première cible précise : situation, lieu, habitudes d’achat et contrainte principale. Distinguez l’utilisateur du payeur si ce ne sont pas les mêmes personnes. Ne réduisez pas votre cible à un âge ou un genre supposé.",
            "Un persona est un portrait de travail, pas une personne réelle ni une vérité sur tout un groupe. Persona fictif TERANGA FRAIS : un actif d’une zone de bureaux qui achète sa boisson durant une courte pause. Budget, goûts et fréquence sont encore inconnus : ne les inventez pas.",
          ],
          takeaway: "Le persona doit évoluer après vos entretiens.",
          sources: [],
        },
        {
          id: "enquete",
          title: "Écouter cinq clients potentiels",
          objective: "Préparer un entretien et une observation terrain.",
          paragraphs: [
            "Demandez : “Racontez votre dernier achat”, “Quelle difficulté avez-vous rencontrée ?”, “Comment faites-vous aujourd’hui ?”, “Qu’est-ce que cela vous coûte en temps ou en argent ?”, “Qu’est-ce qui vous ferait changer ?”. Préférez les faits récents aux promesses futures.",
            "Évitez les questions orientées comme “Vous aimez mon excellente idée ?”. Ne commencez pas par vendre votre solution. Demandez l’accord de la personne, restez bref et ne collectez pas de coordonnées ou d’informations privées inutiles.",
            "Pour TERANGA FRAIS, cinq échanges peuvent révéler des préférences différentes sur le goût, le conditionnement ou le lieu d’achat. Cinq entretiens constituent un premier apprentissage, pas une enquête représentative du Sénégal. Comparez les réponses aux comportements observés.",
          ],
          takeaway: "Une réponse polie n’est pas une intention d’achat démontrée.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Mini-enquête : préparez cinq questions ouvertes, échangez avec cinq clients potentiels volontaires et notez sans noms leurs alternatives, difficultés et désaccords. Résumez ce qui confirme ou contredit votre hypothèse.",
        guide:
          "Séparez citation, observation et interprétation. Notez aussi les personnes qui ne rencontrent pas le problème : leur réponse peut vous aider à resserrer la cible.",
      },
      quiz: [],
    },
    {
      id: "valeur",
      title: "Construire sa proposition de valeur",
      lessons: [
        {
          id: "benefice",
          title: "Le bénéfice qui compte pour le client",
          objective: "Distinguer les caractéristiques du bénéfice.",
          paragraphs: [
            "Une caractéristique décrit votre offre ; un bénéfice dit ce qu’elle change pour le client. Une bouteille transportable est une caractéristique ; pouvoir emporter sa boisson pendant une pause est un bénéfice possible à tester.",
            "Choisissez un problème prioritaire et une amélioration compréhensible. Comparez votre proposition aux alternatives existantes. Une différenciation utile peut porter sur la proximité, la simplicité ou un service, mais elle doit être réalisable et appréciée par la cible.",
            "TERANGA FRAIS pourrait proposer une disponibilité à proximité des bureaux. C’est une hypothèse pédagogique : elle ne prouve ni une meilleure qualité, ni un bénéfice de santé, ni une supériorité sur les vendeurs existants.",
          ],
          takeaway:
            "Promettez uniquement un bénéfice que vous pourrez réellement fournir et tester.",
          sources: [],
        },
        {
          id: "formule",
          title: "Formuler une promesse claire",
          objective: "Écrire et améliorer sa proposition de valeur.",
          paragraphs: [
            "Utilisez : “J’aide [client] à résoudre [problème] grâce à [solution]”. Puis vérifiez que chaque partie est précise : qui, quelle difficulté et quelle réponse concrète ? Évitez “tout le monde” et les promesses absolues.",
            "Exemple fictif : “J’aide les actifs d’une zone de bureaux à trouver une boisson pendant leur courte pause grâce à des jus locaux proposés à proximité.” Cette phrase doit être confrontée aux retours terrain avant de devenir une offre.",
            "Présentez votre phrase à une personne de votre cible. Demandez-lui de la reformuler et de comparer avec sa solution actuelle. Si elle ne comprend pas le bénéfice ou n’y voit pas d’intérêt, ajustez le problème, la cible ou la solution.",
          ],
          takeaway: "La clarté se mesure à ce que le client comprend, pas à la beauté d’un slogan.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Écrivez votre phrase “J’aide…”. Listez deux alternatives actuelles et votre différence possible. Faites reformuler la phrase par une personne de la cible, puis améliorez-la.",
        guide:
          "Une réponse solide relie une cible, un problème observé et une solution réalisable. Indiquez ce qui reste à tester au lieu d’affirmer que votre offre est unique.",
      },
      quiz: [],
    },
    {
      id: "modele",
      title: "Construire un modèle économique simple",
      lessons: [
        {
          id: "blocs",
          title: "Les éléments de votre activité",
          objective: "Relier offre, clients, canaux, ressources et partenaires.",
          paragraphs: [
            "Décrivez votre produit ou service, les clients et les canaux pour les atteindre : vente directe, point de vente, commande ou livraison. Choisissez d’abord un canal que vous pouvez réellement tester avec vos moyens.",
            "Listez les ressources nécessaires : compétences, matériel, temps et trésorerie. Identifiez les partenaires possibles et leur rôle sans prétendre qu’un accord existe. Demandez-vous ce que vous pouvez faire vous-même et ce qui dépend d’un tiers.",
            "Pour TERANGA FRAIS, le modèle fictif comprend des jus locaux, une cible initiale de proximité, un petit point de vente à tester, des ingrédients, des contenants et du temps de préparation. Un fournisseur envisagé n’est pas un partenaire confirmé. Les exigences sanitaires ou administratives propres à l’activité doivent être vérifiées avant une vente réelle ; ce cours ne vaut pas autorisation.",
          ],
          takeaway: "Un modèle économique relie la valeur créée aux moyens de la délivrer.",
          sources: [],
        },
        {
          id: "chiffres",
          title: "Coûts, revenus et prix : un exemple fictif",
          objective: "Faire un premier calcul et repérer ses limites.",
          paragraphs: [
            "Distinguez coûts variables (qui augmentent avec les ventes) et coûts fixes (qui restent à payer sur la période). Le chiffre d’affaires est le total des ventes, pas le bénéfice. Un prix doit tenir compte des coûts, des alternatives et de ce que le client accepte de payer.",
            "Tous les chiffres suivants sont fictifs et à adapter ; ils ne sont ni des prix de marché ni un budget conseillé au Sénégal. TERANGA FRAIS imagine 20 bouteilles vendues à 500 FCFA : 10 000 FCFA de recettes. Avec un coût variable hypothétique de 300 FCFA par bouteille vendue, soit 6 000 FCFA, il reste 4 000 FCFA avant coûts fixes, rémunération, fiscalité et autres charges.",
            "Cette simplification suppose que toutes les bouteilles sont vendues. Ajoutez à votre vrai calcul pertes, invendus, transport, eau, énergie, temps et matériel selon votre situation. Une marge positive avant ces charges ne prouve pas que l’activité est rentable. Testez plusieurs volumes et plusieurs prix sans garantir de ventes.",
          ],
          takeaway: "Recettes moins coûts variables n’est pas encore le bénéfice net.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Mini-modèle économique : renseignez offre, clients, canaux, ressources, partenaires envisagés, coûts fixes/variables, revenus et prix à tester. Calculez un scénario de ventes et un scénario avec moins de clients, en précisant vos hypothèses.",
        guide:
          "Utilisez vos observations ou devis plutôt que les montants fictifs du cours. Séparez les coûts confirmés des estimations et ne confondez pas ventes, marge et bénéfice.",
      },
      quiz: [],
    },
    {
      id: "action",
      title: "Tester son idée et passer à l’action",
      lessons: [
        {
          id: "test",
          title: "Un petit test avant de grands engagements",
          objective: "Définir un prototype/MVP et un critère d’apprentissage.",
          paragraphs: [
            "Un prototype rend une idée visible ; un MVP est une version minimale permettant de tester une hypothèse importante avec des utilisateurs. Cela peut être une maquette, une démonstration ou une offre limitée. “Minimal” ne signifie jamais ignorer la sécurité ou les règles applicables.",
            "Choisissez une hypothèse, un groupe accessible, un petit budget personnel maximal, une durée et un signe observable. Par exemple, présenter deux conditionnements et observer le choix. Fixez votre critère avant le test pour éviter d’interpréter tous les retours comme un succès.",
            "TERANGA FRAIS peut commencer par montrer une maquette d’offre à des clients volontaires. Une vente ou dégustation réelle exige auparavant la vérification des règles applicables et des conditions de sécurité alimentaire. Aucun délai, frais, permis ou financement n’est promis ici.",
            "Après le test, notez ce qui a fonctionné, les objections et les incidents. Décidez de poursuivre, modifier la cible ou arrêter une hypothèse. Les risques initiaux peuvent inclure invendus, manque de trésorerie, dépendance à un fournisseur ou manque de disponibilité.",
          ],
          takeaway: "Un bon test réduit une incertitude sans engager des moyens disproportionnés.",
          sources: [],
        },
        {
          id: "trente-jours",
          title: "Planifier trente jours et présenter son projet",
          objective: "Transformer l’apprentissage en prochaines actions.",
          paragraphs: [
            "Jours 1 à 7 : observer, choisir un problème et mener les cinq entretiens. Jours 8 à 14 : préciser la cible, écrire la proposition de valeur et établir le mini-modèle économique. Jours 15 à 21 : préparer un prototype et conduire un test compatible avec les règles applicables. Jours 22 à 30 : analyser les retours, améliorer et décider de la prochaine étape.",
            "Ce calendrier est un plan pédagogique de 30 jours, pas une garantie de création ou de rentabilité. Adaptez-le à votre disponibilité et aux vérifications nécessaires. Pour chaque action, notez le responsable, la date choisie, la preuve attendue et ce qui vous ferait changer de décision.",
            "Préparez une présentation orale courte : problème observé, client, solution et bénéfice, alternative actuelle, modèle économique, test et résultat réellement obtenu, prochaine action. Si le test n’a pas eu lieu, dites-le. TERANGA FRAIS reste un exemple fictif ; votre présentation doit distinguer faits et hypothèses.",
          ],
          takeaway:
            "Un projet structuré est clair sur ce qu’il sait, ce qu’il ignore et ce qu’il fera ensuite.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Choisissez votre hypothèse la plus risquée et un test simple. Rédigez votre plan d’action sur 30 jours, puis présentez oralement votre projet en deux minutes à une personne et recueillez un retour.",
        guide:
          "Précisez qui fait quoi, quand et avec quel critère observable. En cas de test impossible ou dangereux, commencez par une maquette ou un entretien plutôt que de simuler des résultats.",
      },
      quiz: [],
    },
  ] satisfies AcademyModule[],
};

export const courseOneQuiz: QuizQuestion[] = [
  {
    id: "one-q1",
    question: "Qu’est-ce qui distingue une opportunité d’une simple idée ?",
    choices: [
      "Un nom original",
      "Un problème et une demande à vérifier sur le terrain",
      "Une certitude de réussite",
    ],
    correct: 1,
    explanation:
      "Une opportunité se construit avec des observations et des tests ; une idée seule ne prouve pas la demande.",
  },
  {
    id: "one-q2",
    question: "Comment trouver un problème utile à explorer ?",
    choices: [
      "Observer les difficultés et les alternatives locales",
      "Copier sans observer",
      "Supposer que tous les clients pensent comme soi",
    ],
    correct: 0,
    explanation:
      "L’observation des situations concrètes aide à formuler une hypothèse ancrée dans le terrain.",
  },
  {
    id: "one-q3",
    question: "À quoi sert un persona simple ?",
    choices: [
      "Prouver les ventes futures",
      "Décrire tous les habitants du Sénégal",
      "Décrire une cible de travail à ajuster après les entretiens",
    ],
    correct: 2,
    explanation:
      "Le persona est un repère provisoire fondé sur des informations, pas une généralisation ni une garantie.",
  },
  {
    id: "one-q4",
    question: "Quelle question favorise un entretien utile ?",
    choices: [
      "Vous aimez mon excellente idée ?",
      "Racontez votre dernier achat et les difficultés rencontrées",
      "Vous achèterez forcément, n’est-ce pas ?",
    ],
    correct: 1,
    explanation: "Une question ouverte sur un fait récent limite les réponses de complaisance.",
  },
  {
    id: "one-q5",
    question: "Quelle phrase exprime une proposition de valeur ?",
    choices: [
      "J’aide un client précis à résoudre un problème grâce à une solution",
      "Je vends à tout le monde sans distinction",
      "Je suis meilleur sans avoir testé",
    ],
    correct: 0,
    explanation:
      "La proposition de valeur relie explicitement la cible, son problème et la solution.",
  },
  {
    id: "one-q6",
    question: "Que comprend un modèle économique simple ?",
    choices: [
      "Uniquement un logo",
      "Uniquement le prix",
      "Offre, clients, canaux, moyens, partenaires, coûts et revenus",
    ],
    correct: 2,
    explanation: "Ces éléments expliquent comment créer, délivrer et financer la valeur proposée.",
  },
  {
    id: "one-q7",
    question: "Dans l’exemple fictif, combien rapportent 20 ventes à 500 FCFA ?",
    choices: [
      "6 000 FCFA",
      "10 000 FCFA de recettes, pas de bénéfice net",
      "10 000 FCFA de bénéfice garanti",
    ],
    correct: 1,
    explanation:
      "20 × 500 = 10 000 FCFA de recettes. Il faut encore retirer toutes les charges ; les chiffres sont fictifs.",
  },
  {
    id: "one-q8",
    question:
      "Avec 6 000 FCFA de coûts variables sur 10 000 FCFA de recettes, que représentent les 4 000 FCFA restants ?",
    choices: [
      "Une marge avant les autres charges",
      "Un bénéfice net assuré",
      "Une subvention officielle",
    ],
    correct: 0,
    explanation:
      "Il reste à considérer coûts fixes, rémunération, fiscalité et autres charges applicables.",
  },
  {
    id: "one-q9",
    question: "Quel est l’objectif d’un prototype ou MVP ?",
    choices: [
      "Éviter toutes les règles",
      "Investir le maximum immédiatement",
      "Tester une hypothèse à petite échelle en respectant les règles",
    ],
    correct: 2,
    explanation:
      "Un test minimal sert à apprendre avec des moyens limités, sans négliger la sécurité ni les obligations.",
  },
  {
    id: "one-q10",
    question: "Que faire après les retours du test ?",
    choices: [
      "Les ignorer",
      "Les analyser, améliorer et planifier la prochaine action",
      "Inventer des résultats positifs",
    ],
    correct: 1,
    explanation:
      "Les retours doivent orienter une décision : poursuivre, modifier ou abandonner une hypothèse.",
  },
];

export const projectFields = [
  "Idée",
  "Problème",
  "Clients",
  "Solution",
  "Proposition de valeur",
  "Concurrents / alternatives",
  "Coûts",
  "Revenus",
  "Test à réaliser",
  "Prochaines actions",
];
export const thirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action: "Observer dix problèmes, choisir une piste et interroger cinq clients potentiels.",
  },
  {
    period: "Jours 8 à 14",
    action: "Préciser la cible, formuler la valeur et chiffrer un mini-modèle avec vos hypothèses.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Préparer un prototype, vérifier les exigences applicables et conduire un petit test sûr.",
  },
  {
    period: "Jours 22 à 30",
    action: "Analyser les retours réels, ajuster et présenter le projet et la prochaine action.",
  },
];
export function courseOneProgress(completed: string[]) {
  const lessons = courseOne.modules.flatMap((m) => m.lessons);
  const done = lessons.filter((l) => completed.includes(l.id)).length;
  const modulesDone = courseOne.modules.filter((m) =>
    m.lessons.every((l) => completed.includes(l.id)),
  ).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone,
  };
}
export function courseOneResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseOneQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseOnePassPercent,
  };
}
export const courseOneResources = [
  { name: "DER/FJ — informations institutionnelles", url: "https://www.der.sn/" },
  {
    name: "APIX — Bureau de Création d’Entreprise",
    url: "https://investinsenegal.sn/services/creation-dentreprise/",
  },
];
