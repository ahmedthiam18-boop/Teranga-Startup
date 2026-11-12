import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseFourPassPercent = 70;
export const courseFour = {
  number: 4,
  title: "Construire son business plan et son prévisionnel financier",
  description:
    "Rassemblez vos preuves dans un business plan clair, puis construisez un prévisionnel prudent pour estimer vos besoins, votre trésorerie et votre seuil de rentabilité.",
  audience:
    "Porteurs de projet et petites entreprises qui ont précisé leur idée, leur cadre de création et leur marché, et souhaitent présenter un projet cohérent à des partenaires ou décider de ses prochaines étapes au Sénégal.",
  duration: "10 à 12 heures (durée indicative)",
  skills: [
    "Structurer un business plan lisible et argumenté",
    "Relier problème, solution, marché et modèle économique",
    "Présenter l’offre, la stratégie commerciale et l’organisation",
    "Chiffrer les investissements et les besoins de financement",
    "Construire des hypothèses de chiffre d’affaires, charges et trésorerie",
    "Lire un compte de résultat prévisionnel et calculer un seuil de rentabilité",
  ],
  modules: [
    {
      id: "fondations-plan",
      title: "Comprendre le business plan et rédiger la synthèse",
      lessons: [
        {
          id: "utilite-structure",
          title: "À quoi sert un business plan et comment le structurer",
          objective:
            "Identifier les décisions que le business plan doit éclairer et organiser ses parties dans une logique compréhensible.",
          paragraphs: [
            "Le business plan est un document de décision. Il explique ce que vous voulez faire, pour qui, avec quels moyens, selon quelles hypothèses et avec quels risques. Il sert d’abord au porteur de projet : il oblige à rendre cohérents le marché, l’offre, l’organisation et les chiffres. Il peut ensuite aider à dialoguer avec un associé, une structure d’accompagnement ou un financeur, sans garantir leur accord.",
            "Une structure simple suffit souvent : synthèse, problème et solution, marché, modèle économique, offre et stratégie commerciale, organisation et opérations, investissements et financement, prévisionnel, risques et prochaines étapes. Chaque partie doit répondre à une question claire. Le document gagne en crédibilité lorsqu’il cite ses preuves, date ses observations et sépare les faits des hypothèses.",
            "Ce parcours s’appuie sur les formations précédentes : l’idée et le problème de la formation 1, le cadre de création de la formation 2 et les preuves de marché de la formation 3. Si une information manque, écrivez « à vérifier » plutôt que de la compléter par une estimation non expliquée. Un plan court et honnête est plus utile qu’un document volumineux rempli de promesses.",
          ],
          takeaway:
            "Un business plan relie les preuves, les choix et les chiffres pour prendre une décision ; il ne garantit ni financement ni réussite.",
          sources: [],
        },
        {
          id: "synthese-projet",
          title: "Rédiger une synthèse claire du projet",
          objective:
            "Présenter l’essentiel du projet en une page sans exagérer ni masquer les incertitudes.",
          paragraphs: [
            "La synthèse est souvent lue en premier, mais elle se rédige en dernier. Elle résume le problème, la cible, la solution, la preuve déjà obtenue, le modèle économique, l’équipe, les besoins de financement, les principaux chiffres prévisionnels et la prochaine étape attendue. Elle doit permettre à un lecteur de comprendre rapidement ce que vous demandez et pourquoi.",
            "Évitez les formules comme « marché énorme », « rentabilité assurée » ou « aucun concurrent ». Écrivez plutôt ce que vous avez observé, par exemple le nombre d’entretiens réalisés, de commandes test ou de devis signés, avec la date et la période. Si les chiffres sont prévisionnels, nommez-les comme tels et renvoyez aux hypothèses détaillées.",
            "Cas fil rouge entièrement fictif : SAFARA BOX souhaite préparer des paniers de produits locaux pour des bureaux d’un quartier donné. Sa synthèse pourrait annoncer un test commercial à petite échelle et un besoin de matériel de conditionnement. Elle ne doit pas présenter ses ventes futures comme acquises, ni citer un financement ou un partenaire non confirmé.",
          ],
          takeaway:
            "La synthèse donne une vision complète et prudente : problème, preuve, modèle, besoin, chiffres clés, risques et prochaine étape.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Établissez le sommaire de votre business plan et indiquez, pour chaque partie, la question à laquelle elle répond et la preuve disponible. Rédigez ensuite une première synthèse de 10 à 15 lignes en signalant clairement les éléments « à vérifier ».",
        guide:
          "Corrigé indicatif : un sommaire solide suit un fil logique, du problème aux chiffres. La synthèse contient une cible précise, une solution, au moins une preuve datée ou l’absence de preuve assumée, le besoin demandé et la prochaine étape. Supprimez tout superlatif, toute promesse de rendement et tout partenaire non confirmé.",
      },
      quiz: [],
    },
    {
      id: "projet-modele",
      title: "Présenter le projet, le marché et le modèle économique",
      lessons: [
        {
          id: "probleme-solution",
          title: "Formuler le problème et la solution de façon vérifiable",
          objective:
            "Montrer le lien entre un problème observé, une cible précise et une solution réalisable.",
          paragraphs: [
            "Commencez par le problème tel que la cible le vit : situation, conséquence, solution actuelle et limite de cette solution. Un problème décrit uniquement depuis votre point de vue reste fragile. Appuyez-vous sur les observations de terrain, des citations anonymisées ou des comportements constatés, en indiquant leur contexte.",
            "Présentez ensuite la solution par ce qu’elle permet concrètement : le service rendu, les étapes, ce qui est inclus et ce qui ne l’est pas. Une caractéristique technique ne suffit pas. Expliquez pourquoi cette solution est réalisable avec votre équipe, vos moyens et les règles applicables à votre activité, que vous devez vérifier auprès des sources compétentes.",
            "Pour SAFARA BOX, cas fictif, le problème à tester pourrait être la difficulté de certains bureaux à organiser des achats réguliers de produits locaux. La solution envisagée serait une commande groupée avec livraison sur créneau. Le plan devra dire si ce problème a été confirmé, par qui, et quelles limites restent à lever.",
          ],
          takeaway:
            "Le problème et la solution sont convaincants lorsqu’ils sont précis, documentés et compatibles avec vos capacités réelles.",
          sources: [],
        },
        {
          id: "marche-modele-economique",
          title: "Présenter le marché et le modèle économique",
          objective:
            "Résumer les preuves de marché et expliquer comment le projet crée, délivre et capte de la valeur.",
          paragraphs: [
            "La partie marché reprend votre périmètre, votre cible prioritaire, les preuves de demande, les alternatives et vos limites. N’utilisez pas un chiffre global trouvé sans source pour justifier vos ventes. Une taille de marché ne dit pas combien de clients vous pourrez servir : votre capacité, vos canaux et votre offre déterminent ce qui est réellement accessible.",
            "Le modèle économique explique qui paie, pour quoi, à quel moment et comment l’activité couvre ses coûts. Il précise la source de revenus, la structure des coûts, les ressources clés, les partenaires éventuels et les conditions de paiement. Un partenaire envisagé doit être distingué d’un partenaire engagé par un accord.",
            "Dans l’exemple fictif SAFARA BOX, les bureaux pourraient payer chaque commande ou un abonnement. Le choix doit être relié aux observations : fréquence des achats, préférence de paiement, coût de préparation et capacité de livraison. Le cas ne fournit aucune donnée réelle sur la demande ni sur les prix au Sénégal.",
          ],
          takeaway:
            "Le marché montre l’existence et les limites de la demande ; le modèle économique montre comment l’activité peut fonctionner financièrement.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Rédigez votre partie « problème, solution et marché » en une page. Ajoutez ensuite un tableau du modèle économique : client payeur, offre, mode de paiement, principaux coûts, ressources clés et partenaires confirmés ou à confirmer.",
        guide:
          "Corrigé indicatif : la réponse distingue faits observés et hypothèses. Elle cite les preuves de la formation 3 sans les généraliser. Le tableau montre qui paie et quels coûts sont nécessaires pour délivrer l’offre. Un partenaire non engagé est indiqué « à confirmer ».",
      },
      quiz: [],
    },
    {
      id: "strategie-operations",
      title: "Décrire l’offre, la stratégie commerciale et les opérations",
      lessons: [
        {
          id: "offre-strategie",
          title: "Présenter l’offre et la stratégie commerciale",
          objective:
            "Transformer les choix commerciaux en éléments chiffrables et suivis dans le plan.",
          paragraphs: [
            "Décrivez l’offre testée ou envisagée : contenu, format, unité de vente, zone, conditions, délais visés et exclusions. Un lecteur doit comprendre ce qu’il achète. Le prix doit être expliqué par vos coûts, la valeur perçue observée et les prix datés des alternatives, sans affirmer qu’un prix sera accepté avant de l’avoir testé.",
            "La stratégie commerciale précise la cible prioritaire, le positionnement, les canaux, le parcours de vente et les indicateurs suivis. Chaque action doit avoir un coût, un responsable, une période et une preuve attendue. Ces éléments alimentent ensuite les hypothèses de ventes et les charges commerciales du prévisionnel.",
            "Pour SAFARA BOX, une campagne d’appels auprès de bureaux identifiés et une page de commande simple pourraient être testées. Le plan indiquera le temps nécessaire, les outils utilisés et les résultats à mesurer : demandes, devis, commandes confirmées et motifs de refus. Il n’anticipe pas de ventes simplement parce qu’un message a été vu.",
          ],
          takeaway:
            "Une stratégie commerciale crédible relie offre, prix, canaux, coûts, capacité et indicateurs réellement mesurables.",
          sources: [],
        },
        {
          id: "organisation-operations",
          title: "Organiser l’équipe et les opérations",
          objective:
            "Montrer qui fait quoi, avec quelles ressources, et comment l’offre est produite ou livrée.",
          paragraphs: [
            "Présentez l’équipe à partir des responsabilités : commercial, production, achat, livraison, gestion, administration et relation client. Indiquez les compétences disponibles, le temps consacré et les besoins à couvrir. N’annoncez pas une embauche, un salaire ou une rémunération sans vérifier son cadre et son coût réel.",
            "Décrivez ensuite le processus opérationnel : approvisionnement, stockage éventuel, préparation, contrôle qualité, livraison, paiement et suivi. Pour chaque étape, repérez la ressource nécessaire, le risque principal et l’indicateur de contrôle. Cette partie permet d’identifier les investissements, charges, délais d’organisation et capacités maximales à intégrer aux chiffres.",
            "Si SAFARA BOX prépare les paniers dans un petit local, elle doit savoir combien de paniers peuvent être préparés sur une période donnée avec l’équipe prévue. Ce chiffre de capacité est une hypothèse interne à mesurer. Les règles applicables à l’hygiène, au local, au transport ou à l’emploi doivent être vérifiées auprès des sources compétentes, sans être supposées par le cas.",
          ],
          takeaway:
            "L’organisation et les opérations transforment l’offre en tâches, responsabilités, capacités et coûts identifiables.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Décrivez votre offre et votre stratégie commerciale sur une page, puis dessinez votre processus opérationnel en six à huit étapes. Pour chaque étape, indiquez le responsable, la ressource nécessaire, le risque et l’indicateur de suivi.",
        guide:
          "Corrigé indicatif : l’offre précise une unité de vente et des conditions. Les canaux et actions commerciales ont un coût et une preuve attendue. Le processus montre une capacité de production ou de service à mesurer. Les obligations sectorielles sont mentionnées comme points à vérifier, sans règle inventée.",
      },
      quiz: [],
    },
    {
      id: "investissements-ventes",
      title: "Estimer les investissements, financements et ventes",
      lessons: [
        {
          id: "investissements-financement",
          title: "Chiffrer les investissements et le besoin de financement",
          objective:
            "Recenser les dépenses nécessaires au démarrage et rapprocher besoins et ressources.",
          paragraphs: [
            "Les investissements sont des moyens durables utilisés pendant plusieurs cycles d’activité : matériel, équipement, aménagement ou outil informatique, selon votre situation. Les dépenses de démarrage peuvent aussi inclure des frais administratifs, un premier stock ou une réserve de trésorerie. Utilisez des devis, factures ou relevés de prix datés ; n’inventez aucun frais administratif ou fiscal.",
            "Le plan de financement compare les besoins et les ressources : apport personnel, apports d’associés, prêt, subvention ou autre ressource effectivement obtenue ou demandée. Une ressource non obtenue doit être présentée comme « demandée » ou « à rechercher », jamais comme acquise. Les conditions d’un prêt ou d’un programme doivent être vérifiées auprès de l’organisme concerné.",
            "Exemple pédagogique fictif en unités monétaires fictives (UM) : SAFARA BOX liste 800 000 UM d’équipements, 200 000 UM de premier stock et 300 000 UM de réserve de trésorerie. Son besoin initial est donc de 1 300 000 UM. Ces montants servent seulement à apprendre le calcul ; ils ne représentent ni prix ni montant recommandé au Sénégal.",
          ],
          takeaway:
            "Le besoin de financement additionne les dépenses de démarrage documentées et compare ce total aux ressources réellement disponibles ou demandées.",
          sources: [],
        },
        {
          id: "hypotheses-chiffre-affaires",
          title: "Construire des hypothèses de chiffre d’affaires",
          objective:
            "Calculer un chiffre d’affaires prévisionnel à partir de volumes, prix et capacités explicites.",
          paragraphs: [
            "Le chiffre d’affaires prévisionnel s’obtient généralement en multipliant un volume de ventes par un prix de vente, pour chaque offre et chaque période. L’important est d’expliquer d’où vient le volume : nombre de prospects, taux de conversion observé, fréquence d’achat, capacité de production et rythme de démarrage. Une hypothèse sans source doit être signalée comme hypothèse de travail.",
            "Construisez au moins trois scénarios : prudent, central et favorable. Le scénario prudent tient compte d’un démarrage lent, de retards de paiement ou d’une capacité limitée. Ne choisissez pas le scénario favorable pour remplir le plan. Mettez à jour les hypothèses à mesure que les ventes réelles, refus et coûts sont enregistrés.",
            "Dans le cas fictif, SAFARA BOX suppose 300 paniers sur un mois avec un prix de 2 500 UM par panier. Le chiffre d’affaires prévisionnel de ce mois est de 750 000 UM (300 × 2 500). Ce calcul ne prouve pas que les bureaux achèteront ; il montre seulement comment présenter une hypothèse et la vérifier.",
          ],
          takeaway:
            "Un chiffre d’affaires prévisionnel crédible montre ses volumes, prix, scénarios et limites de capacité.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Dressez la liste de vos besoins de démarrage, avec source et date pour chaque montant. Indiquez les ressources obtenues, demandées ou à rechercher. Calculez ensuite un chiffre d’affaires mensuel en scénarios prudent, central et favorable à partir de volumes et prix expliqués.",
        guide:
          "Corrigé indicatif : total des besoins = somme des investissements, dépenses de démarrage et réserve choisie. Les ressources non obtenues restent séparées. Pour chaque scénario, chiffre d’affaires = volume × prix. Exemple fictif : 300 × 2 500 UM = 750 000 UM. Un scénario sans source, sans capacité ou sans période doit être corrigé.",
      },
      quiz: [],
    },
    {
      id: "charges-tresorerie",
      title: "Prévoir les charges et la trésorerie",
      lessons: [
        {
          id: "charges-previsionnelles",
          title: "Distinguer et estimer les charges",
          objective:
            "Classer les charges selon leur comportement afin de préparer les calculs de rentabilité.",
          paragraphs: [
            "Les charges variables évoluent avec le volume vendu ou produit : matières, emballages, commissions ou transport par commande, selon votre activité. Les charges fixes restent relativement stables sur une période donnée, même si les ventes changent : loyer, abonnement, assurance ou rémunération prévue. Cette distinction est un outil de pilotage ; elle doit être adaptée à votre fonctionnement réel.",
            "Pour chaque charge, indiquez la base de calcul, la source, la date et la fréquence. Les impôts, taxes, cotisations sociales et règles comptables ne sont pas calculés dans cette formation : vérifiez-les auprès des sources officielles compétentes ou d’un professionnel qualifié. N’ajoutez pas un taux trouvé au hasard dans un tableau.",
            "Exemple fictif : SAFARA BOX estime un coût variable de 1 500 UM par panier, comprenant les produits et l’emballage, et 300 000 UM de charges fixes mensuelles. Avec 300 paniers, ses charges variables sont de 450 000 UM (300 × 1 500) et ses charges totales hors éléments fiscaux et sociaux non calculés sont de 750 000 UM.",
          ],
          takeaway:
            "Des charges bien classées et documentées permettent de relier volume, coûts, marge et seuil de rentabilité.",
          sources: [],
        },
        {
          id: "plan-tresorerie",
          title: "Construire un plan de trésorerie",
          objective:
            "Anticiper les encaissements et décaissements pour éviter les manques de liquidités.",
          paragraphs: [
            "La trésorerie suit les entrées et sorties d’argent au moment où elles ont lieu. Une vente peut être réalisée en janvier mais encaissée plus tard ; un achat peut être payé avant que le client ne règle. C’est pourquoi une activité peut être rentable sur le papier tout en manquant de trésorerie à un moment donné.",
            "Construisez un tableau mensuel : trésorerie de début de mois, encaissements, décaissements, solde du mois et trésorerie de fin de mois. Indiquez les apports, prêts et remboursements effectivement prévus, les achats, salaires et autres paiements selon leur date réelle. Une trésorerie de fin de mois négative signale un besoin d’action : décaler une dépense, revoir les conditions, réduire le rythme ou rechercher une ressource.",
            "Cas fictif : SAFARA BOX commence le mois avec 300 000 UM, encaisse 500 000 UM de ventes et paie 650 000 UM. Sa trésorerie de fin de mois est de 150 000 UM (300 000 + 500 000 − 650 000). Si les clients payaient plus tard que prévu, ce résultat changerait : il faut donc expliciter les délais de paiement observés ou supposés.",
          ],
          takeaway:
            "La trésorerie montre si l’entreprise peut payer à temps ; elle complète, sans remplacer, l’analyse de rentabilité.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Classez au moins huit charges de votre projet en variables ou fixes, avec leur base de calcul et leur source. Préparez ensuite un plan de trésorerie sur trois mois, avec trésorerie de début, encaissements, décaissements et trésorerie de fin pour chaque mois.",
        guide:
          "Corrigé indicatif : une charge variable dépend du volume ; une charge fixe reste stable sur la période analysée. Pour chaque mois, trésorerie de fin = trésorerie de début + encaissements − décaissements. Le mois suivant commence avec la trésorerie de fin précédente. Les éléments fiscaux et sociaux non vérifiés sont signalés « à vérifier ».",
      },
      quiz: [],
    },
    {
      id: "rentabilite-decision",
      title: "Analyser la rentabilité et finaliser le plan",
      lessons: [
        {
          id: "compte-resultat",
          title: "Lire un compte de résultat prévisionnel simplifié",
          objective:
            "Distinguer chiffre d’affaires, charges et résultat pour apprécier la performance prévue d’une période.",
          paragraphs: [
            "Le compte de résultat prévisionnel compare les produits et les charges d’une période pour estimer un résultat. Dans une version pédagogique simplifiée, on part du chiffre d’affaires, on retire les charges variables pour obtenir une marge sur coûts variables, puis on retire les charges fixes. Une présentation comptable complète peut comporter d’autres éléments à établir selon les règles applicables.",
            "Ne confondez pas résultat et trésorerie. Un achat d’équipement, un emprunt ou un retard de paiement n’ont pas le même effet sur ces deux tableaux. Les amortissements, impôts, intérêts et autres éléments comptables doivent être traités avec les sources appropriées ou un professionnel ; cette formation ne fournit aucune règle fiscale ni durée d’amortissement.",
            "Pour SAFARA BOX, sur le mois fictif : chiffre d’affaires de 750 000 UM, charges variables de 450 000 UM, marge sur coûts variables de 300 000 UM, charges fixes de 300 000 UM. Le résultat simplifié avant éléments non calculés est de 0 UM. Ce résultat nul indique que l’hypothèse se situe exactement au seuil de rentabilité.",
          ],
          takeaway:
            "Le compte de résultat estime la performance d’une période ; il doit être lu avec ses hypothèses et à côté du plan de trésorerie.",
          sources: [],
        },
        {
          id: "seuil-rentabilite",
          title: "Calculer le seuil de rentabilité et préparer la décision",
          objective:
            "Calculer le volume nécessaire pour couvrir les charges et utiliser l’analyse pour décider.",
          paragraphs: [
            "Le seuil de rentabilité correspond au niveau d’activité où le résultat simplifié est nul : les ventes couvrent les charges variables et fixes. La marge unitaire sur coûts variables se calcule ainsi : prix de vente unitaire − coût variable unitaire. Le seuil en volume est ensuite : charges fixes ÷ marge unitaire sur coûts variables.",
            "Avec les hypothèses fictives de SAFARA BOX, la marge unitaire est de 1 000 UM (2 500 − 1 500). Le seuil est de 300 paniers par mois (300 000 ÷ 1 000), soit 750 000 UM de chiffre d’affaires (300 × 2 500). Si le résultat n’est pas un nombre entier de produits, il faut arrondir au nombre entier supérieur pour couvrir les charges.",
            "Testez ensuite la sensibilité : que se passe-t-il si le prix baisse, si le coût variable augmente ou si les ventes démarrent plus lentement ? Terminez le business plan par les risques, les mesures possibles, les preuves à obtenir et la prochaine décision. Le seuil indique un objectif de couverture, pas une prévision de ventes certaine.",
          ],
          takeaway:
            "Le seuil de rentabilité aide à juger si les hypothèses sont atteignables ; il doit être confronté à la demande, à la capacité et à la trésorerie.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Calculez votre compte de résultat simplifié pour un mois, puis votre seuil de rentabilité. Refaites le calcul avec un prix réduit et un coût variable plus élevé. Terminez par trois risques, une mesure pour chacun et la décision que vous prendrez selon les résultats réels.",
        guide:
          "Corrigé indicatif : résultat simplifié = chiffre d’affaires − charges variables − charges fixes. Marge unitaire = prix − coût variable unitaire. Seuil = charges fixes ÷ marge unitaire, arrondi à l’unité supérieure. Exemple fictif : 300 000 ÷ (2 500 − 1 500) = 300 paniers. Si la marge unitaire est nulle ou négative, le seuil ne peut pas être atteint sans changer l’offre ou les coûts.",
      },
      quiz: [],
    },
  ] satisfies AcademyModule[],
};

export const courseFourQuiz: QuizQuestion[] = [
  {
    id: "four-q1",
    question: "Quelle est la fonction principale d’un business plan ?",
    choices: [
      "Garantir l’obtention d’un financement",
      "Relier preuves, choix, moyens et chiffres pour éclairer une décision",
      "Remplacer toutes les vérifications administratives",
    ],
    correct: 1,
    explanation:
      "Le business plan structure le raisonnement et aide à décider ; il ne garantit aucun accord de financement.",
  },
  {
    id: "four-q2",
    question: "Quand la synthèse du business plan doit-elle être rédigée de préférence ?",
    choices: [
      "Après les autres parties, pour résumer leurs conclusions",
      "Avant toute recherche, avec des estimations optimistes",
      "Uniquement si un financeur la demande",
    ],
    correct: 0,
    explanation:
      "La synthèse résume l’ensemble du plan ; elle est plus fidèle lorsqu’elle est rédigée après l’analyse.",
  },
  {
    id: "four-q3",
    question: "Comment présenter un partenaire qui n’a pas encore donné son accord ?",
    choices: [
      "Comme partenaire officiel",
      "Le supprimer de toute réflexion",
      "Comme partenaire envisagé ou à confirmer",
    ],
    correct: 2,
    explanation:
      "Le plan doit distinguer un engagement réel d’une piste de partenariat encore à vérifier.",
  },
  {
    id: "four-q4",
    question: "Que doit contenir une hypothèse de chiffre d’affaires ?",
    choices: [
      "Un montant arrondi sans explication",
      "Un volume, un prix, une période et une explication de leur origine",
      "Le chiffre d’affaires d’une grande entreprise du secteur",
    ],
    correct: 1,
    explanation:
      "Le chiffre d’affaires doit être reconstruit à partir de volumes et prix explicites pour pouvoir être vérifié.",
  },
  {
    id: "four-q5",
    question: "Avec 300 ventes à 2 500 UM, quel est le chiffre d’affaires fictif ?",
    choices: ["750 000 UM", "250 000 UM", "2 800 UM"],
    correct: 0,
    explanation:
      "Le chiffre d’affaires est égal au volume multiplié par le prix : 300 × 2 500 = 750 000 UM.",
  },
  {
    id: "four-q6",
    question: "Quelle charge est généralement variable ?",
    choices: [
      "Une charge qui reste stable quel que soit le volume sur la période",
      "Un emballage utilisé pour chaque produit vendu",
      "Un abonnement mensuel identique chaque mois",
    ],
    correct: 1,
    explanation: "Une charge variable évolue avec le volume produit ou vendu.",
  },
  {
    id: "four-q7",
    question: "Comment calcule-t-on la trésorerie de fin de mois ?",
    choices: [
      "Chiffre d’affaires − charges fixes",
      "Trésorerie de début + encaissements − décaissements",
      "Prix − coût variable unitaire",
    ],
    correct: 1,
    explanation: "Le plan de trésorerie suit les mouvements réels d’argent sur la période.",
  },
  {
    id: "four-q8",
    question: "Pourquoi une entreprise rentable peut-elle manquer de trésorerie ?",
    choices: [
      "Parce que certains encaissements arrivent après des paiements à effectuer",
      "Parce que la rentabilité et la trésorerie sont toujours identiques",
      "Parce que le business plan n’a pas de synthèse",
    ],
    correct: 0,
    explanation:
      "Le décalage entre ventes, encaissements et décaissements peut créer un besoin temporaire de liquidités.",
  },
  {
    id: "four-q9",
    question: "Quelle formule donne le seuil de rentabilité en volume ?",
    choices: [
      "Charges fixes ÷ marge unitaire sur coûts variables",
      "Chiffre d’affaires × charges variables",
      "Prix de vente + charges fixes",
    ],
    correct: 0,
    explanation:
      "Chaque unité vendue contribue à couvrir les charges fixes par sa marge unitaire sur coûts variables.",
  },
  {
    id: "four-q10",
    question: "Comment traiter une règle fiscale non vérifiée dans le prévisionnel ?",
    choices: [
      "Utiliser un taux trouvé au hasard",
      "La signaler « à vérifier » auprès d’une source compétente",
      "La présenter comme une règle certaine",
    ],
    correct: 1,
    explanation:
      "Le prévisionnel ne doit contenir aucune règle fiscale inventée ; les points juridiques ou fiscaux sont à vérifier.",
  },
];

export const businessPlanFields = [
  "Synthèse du projet et décision attendue",
  "Problème, cible et solution",
  "Preuves de marché et limites",
  "Modèle économique et conditions de paiement",
  "Offre, prix et stratégie commerciale",
  "Équipe, organisation et opérations",
  "Investissements, ressources et besoin de financement",
  "Hypothèses de chiffre d’affaires et scénarios",
  "Charges, trésorerie et seuil de rentabilité",
  "Risques, mesures et prochaines étapes",
];

export const financialThirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action:
      "Rassembler les preuves des formations précédentes, établir le sommaire et repérer les informations à vérifier.",
  },
  {
    period: "Jours 8 à 14",
    action:
      "Rédiger les parties projet, marché, modèle économique, offre, stratégie commerciale et opérations.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Collecter devis et prix datés, chiffrer les besoins et construire les hypothèses de ventes et de charges.",
  },
  {
    period: "Jours 22 à 30",
    action:
      "Construire trésorerie, compte de résultat simplifié et seuil, tester les scénarios, puis finaliser la synthèse.",
  },
];

export function grossMargin(price: number, variableCost: number) {
  return price - variableCost;
}

export function breakEvenUnits(fixedCosts: number, price: number, variableCost: number) {
  const margin = grossMargin(price, variableCost);
  return margin > 0 ? Math.ceil(fixedCosts / margin) : null;
}

export function closingCash(opening: number, receipts: number, payments: number) {
  return opening + receipts - payments;
}

export function courseFourProgress(completed: string[]) {
  const lessons = courseFour.modules.flatMap((module) => module.lessons);
  const done = lessons.filter((lesson) => completed.includes(lesson.id)).length;
  const modulesDone = courseFour.modules.filter((module) =>
    module.lessons.every((lesson) => completed.includes(lesson.id)),
  ).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone,
  };
}

export function courseFourResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseFourQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseFourPassPercent,
  };
}
