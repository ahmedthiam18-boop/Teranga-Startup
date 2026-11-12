import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseNinePassPercent = 70;
export const courseNine = {
  number: 9,
  title: "Recruter, manager et développer son équipe",
  description:
    "Clarifiez le besoin humain, choisissez avec équité, accompagnez la prise de poste et développez une équipe avec des objectifs compréhensibles, des échanges utiles et des responsabilités explicites.",
  audience:
    "Entrepreneurs sénégalais et responsables de TPE/PME, commerces, ateliers, services, activités rurales ou numériques qui envisagent une première collaboration ou accompagnent une petite équipe.",
  duration: "8 à 10 heures (durée indicative)",
  prerequisites:
    "Niveau intermédiaire. Reprenez l’activité, les moyens et les responsabilités définis dans les formations 1 à 8 sans refaire leurs cours. Aucun recrutement réel ni salarié requis : un carnet, un jeu de rôle et le cas fictif suffisent. Cette formation ne constitue pas un conseil juridique ou social personnalisé.",
  skills: [
    "Justifier un besoin humain et rédiger une fiche de rôle avec critères observables",
    "Préparer une sélection équitable fondée sur des preuves liées au travail",
    "Construire un parcours d’intégration avec accompagnement et points de vérification",
    "Formuler deux objectifs, donner un feedback factuel et convenir d’un soutien",
    "Déléguer une responsabilité avec autonomie définie et traiter un désaccord sans humiliation",
    "Établir un plan de compétences sur 30 jours et une liste de vérifications sociales à faire confirmer",
  ],
  modules: [
    {
      id: "equipe-besoin",
      title: "Définir le besoin et le rôle avant de recruter",
      lessons: [
        {
          id: "equipe-diagnostic",
          title: "Distinguer manque de capacité, de compétence et d’organisation",
          objective:
            "Justifier un besoin humain à partir de faits et comparer trois réponses possibles.",
          paragraphs: [
            "Un recrutement commence par un problème à comprendre, pas par un nom à trouver. Reprenez la carte d’activité et les responsabilités de la formation 8 : ici, vous examinez le besoin humain, sans reconstruire le planning ou les processus. Notez les tâches qui attendent, la compétence absente, la fréquence du besoin et les conséquences observées. Une consigne ambiguë, une validation indisponible ou une machine défectueuse ne prouvent pas un manque de personnel. Décrivez ce qui change avec une personne supplémentaire et ce qui ne changerait pas.",
            "Comparez clarification du rôle, apprentissage d’une compétence et nouvelle collaboration. Examinez la disponibilité pour accompagner, les moyens déjà étudiés et la durée réellement envisagée du besoin. Dans un commerce, une confusion entre accueil et préparation peut demander un meilleur partage des rôles ; dans un service numérique, une compétence technique absente appelle une personne compétente et des accès autorisés. Une activité rurale peut avoir des besoins intermittents : cela ne permet pas de choisir soi-même un statut ou de supposer une exception au droit du travail. Faites confirmer la forme de relation avant tout engagement.",
            "Cas fil rouge entièrement fictif : BAOBAB ATELIER, petite entreprise pédagogique de vannerie à Thiès. Ses personnes et situations sont inventées. La responsable, Aïssatou, reçoit des retours indiquant que les consignes de finition sont mal comprises et que personne ne sait accompagner un nouveau collègue. Elle distingue d’abord consigne à clarifier, compétence à transmettre et éventuel rôle d’appui à pourvoir. La formation n’annonce aucun salaire, cotisation, effectif optimal ni résultat garanti. Vous pouvez réaliser toute l’analyse avec ce cas sans recruter réellement.",
          ],
          takeaway:
            "Un besoin de recrutement doit être distingué d’un problème de consigne ou de compétence déjà accessible.",
          sources: [],
        },
        {
          id: "equipe-role",
          title: "Écrire une fiche de rôle et préparer les vérifications sociales",
          objective:
            "Décrire mission, résultats, compétences, limites et questions à confirmer avant engagement.",
          paragraphs: [
            "Une fiche de rôle courte répond à cinq questions : pourquoi le rôle existe, quels résultats il doit produire, avec qui il travaille, quelles compétences sont nécessaires et quelles décisions il peut prendre. Distinguez les compétences indispensables au démarrage de celles qui peuvent s’apprendre avec un soutien réel. Décrivez les conditions de réalisation connues sans inventer une amplitude de travail légale. Demandez à une personne qui connaît l’activité de relire : la mission est-elle compréhensible et faisable avec les moyens prévus ?",
            "Exemple fictif BAOBAB ATELIER : accompagner la préparation et la finition, signaler une difficulté et expliquer une consigne comprise. Preuves attendues : reformuler une instruction, reconnaître une finition conforme sur un exemple sûr et alerter si une donnée manque. Savoir utiliser un outil dangereux n’est pas remplacé par un simple enthousiasme. Pour une boutique, le rôle peut porter sur accueil et exactitude des informations ; pour un service, sur suivi d’un dossier et confidentialité. Ne cherchez pas automatiquement une personne qui sache tout faire sans apprentissage.",
            "Séparez cette fiche pédagogique des documents juridiques à faire établir ou confirmer. Avant tout engagement, préparez vos questions pour les services compétents en matière de travail, de protection sociale et, si nécessaire, un professionnel qualifié : qualification de la relation, contrat et mentions adaptés, démarches d’embauche, rémunération et classification applicables, temps de travail et repos, santé et sécurité, organismes sociaux et déclarations. Cette liste de thèmes n’affirme pas que chaque formalité s’applique identiquement à tous. Ne déduisez ni règle, ni taux, ni salaire de ce cours ; ne copiez aucun document d’identité dans les exercices.",
          ],
          takeaway:
            "La fiche explique le travail ; les conditions contractuelles et obligations applicables doivent être confirmées séparément.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Pour BAOBAB ATELIER ou une entreprise fictive, distinguez un problème de consigne d’un besoin humain durable. Comparez clarification, apprentissage et collaboration. Rédigez une fiche de rôle et cinq questions sociales à faire confirmer, sans salaire ni donnée personnelle.",
        guide:
          "Corrigé indicatif : consigne de finition contradictoire → clarification avant recrutement ; absence durable d’une compétence d’accompagnement → comparer formation et rôle dédié. Fiche : mission d’appui, reformulation et alerte attendues, interlocuteur responsable, compétence indispensable et limite de validation. Questions : relation/contrat adaptés, rémunération/classification, temps et repos, santé-sécurité, démarches et protection sociale. Ce sont des points à confirmer pour la situation, pas une liste de formalités garanties.",
      },
      quiz: [],
    },
    {
      id: "equipe-selection",
      title: "Préparer une sélection équitable et documentée",
      lessons: [
        {
          id: "equipe-criteres",
          title: "Définir des critères professionnels et une annonce transparente",
          objective:
            "Construire trois critères liés au rôle et distinguer preuve manquante et jugement personnel.",
          paragraphs: [
            "Transformez la fiche de rôle en critères observables avant de recevoir les candidatures. Chaque critère doit avoir une raison liée au travail, une preuve possible et une manière identique de l’examiner. Exemple : expliquer une consigne à quelqu’un qui la découvre, repérer une incohérence ou protéger une information confiée. La familiarité, l’origine, la situation familiale ou une impression de ressemblance avec le dirigeant ne constituent pas des preuves de compétence. N’utilisez pas de questions intrusives ou de critères sans lien avec la mission.",
            "Une annonce honnête précise mission, lieu ou modalités connus, compétences nécessaires, apprentissages envisageables, étapes de sélection et moyen de réponse réellement disponible. N’inventez ni rémunération ni avantages pour attirer ; clarifiez les éléments non arrêtés avant une décision. Choisissez des canaux accessibles à la cible, sans présenter une plateforme comme obligatoire. Un candidat recommandé par une connaissance doit passer par les mêmes critères ; la recommandation est un point de contact, pas une preuve ni un passe-droit.",
            "Grille pédagogique sans classement automatique : pour chaque critère, noter preuve observée, preuve partielle ou point non observé, avec un fait descriptif. Une absence de preuve n’est pas une preuve d’incapacité. BAOBAB ATELIER, fictif, évalue reformulation, contrôle d’un exemple et signalement d’un doute plutôt que proximité avec la responsable. Limitez les informations recueillies à ce qui est utile à la sélection ; expliquez leur usage et restreignez l’accès. Les règles applicables aux données et aux critères de recrutement restent à confirmer, sans durée de conservation inventée.",
          ],
          takeaway:
            "Des critères définis avant les candidatures rendent les décisions plus explicables ; une recommandation ne remplace pas une preuve.",
          sources: [],
        },
        {
          id: "equipe-entretien",
          title: "Conduire l’entretien et une mise en situation sûre",
          objective:
            "Poser des questions comparables, noter les preuves et motiver une décision provisoire.",
          paragraphs: [
            "Préparez un entretien avec présentation honnête du rôle, questions communes, exemple de travail passé ou simulé et temps pour les questions du candidat. Demandez : « Comment vérifieriez-vous une consigne incertaine ? » puis « Qu’est-ce qui vous ferait arrêter et demander de l’aide ? ». Écoutez la démarche plutôt que la fluidité seule. Adaptez les modalités d’explication à la compréhension et à l’accessibilité, sans changer l’exigence professionnelle. Notez les faits utiles, pas des jugements comme « personne difficile ».",
            "Une mise en situation pédagogique doit être limitée, annoncée, sûre et comparable : reformuler une fiche fictive ou repérer une différence sur un échantillon sans outil dangereux. Elle ne doit pas produire gratuitement une commande réelle, obtenir des données client ou donner des accès privés. Ce cours ne tranche pas les conditions légales d’un test ou d’une période d’essai : faites-les confirmer avant toute application réelle. N’organisez pas de travail réel sous prétexte d’évaluer et ne demandez pas des références sans informer et obtenir l’accord approprié.",
            "Exemple fictif : deux personnes savent décrire la finition ; l’une repère un doute mais l’autre n’a pas été interrogée sur ce point. La comparaison est incomplète : poser la même question complémentaire avant de décider. Documentez critère, observation, inconnue et raison du choix ; si aucun candidat ne répond aux exigences indispensables, revoir l’accompagnement ou différer plutôt que promettre un poste risqué. Informez les candidats de la suite par le canal convenu, sans révéler les dossiers des autres. Une décision provisoire n’est pas un contrat et ne justifie pas un démarrage non clarifié.",
          ],
          takeaway:
            "La décision doit reposer sur des preuves comparables et un test sûr, jamais sur du travail réel dissimulé.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Écrivez trois critères et une question commune par critère. Préparez une mise en situation fictive sans production réelle. Un candidat est recommandé et l’autre n’a pas répondu à une question : expliquez ce qu’il faut vérifier avant le choix et le retour à donner.",
        guide:
          "Corrigé indicatif : reformulation → faire expliquer une fiche ; contrôle → décrire une différence ; alerte → dire quoi faire si la consigne manque. Même support fictif et mêmes questions pour tous, sans outils dangereux ni données privées. Recommandation sans avantage automatique ; question manquante à poser avant comparaison. Décision = preuves/inconnues/raison, information individuelle sur la suite, aucune divulgation du dossier d’autrui ni engagement juridique improvisé.",
      },
      quiz: [],
    },
    {
      id: "equipe-integration",
      title: "Accueillir et accompagner la prise de rôle",
      lessons: [
        {
          id: "equipe-accueil",
          title: "Préparer un accueil qui donne des repères et protège",
          objective:
            "Rédiger un parcours d’accueil avec interlocuteur, moyens, limites et vérification de compréhension.",
          paragraphs: [
            "L’intégration commence avant la première tâche : rôle et relation clarifiés, moyens prêts, personne d’accueil disponible, consignes actuelles et périmètre d’accès défini. Présentez les personnes, les lieux, les attentes et comment demander de l’aide. Expliquez ce qui doit être suspendu en cas de doute. Un accueil réussi ne consiste pas à remettre une pile de documents et supposer qu’ils sont compris. Demandez une reformulation et acceptez les questions sans humiliation.",
            "Dans BAOBAB ATELIER, fictif, un collègue référent montre un échantillon sûr et explique le contrôle ; la responsable précise qui autorise une modification. Pour un commerce, on présente les informations à ne pas divulguer et le circuit des demandes ; pour un service numérique, on attribue seulement les accès nécessaires, sans partager de mots de passe. Dans une activité rurale, les risques et instructions doivent être expliqués par une personne compétente ; la formation ne fournit aucune procédure de sécurité sectorielle. Une tâche risquée sans compétence ni autorisation reste suspendue.",
            "Préparez une checklist d’accueil : présentation du rôle, interlocuteur, ressources, instructions comprises, limites, signalement et prochain point. Les jours indiqués dans votre plan sont des repères pédagogiques, pas une durée légale d’essai ou un délai obligatoire. Faites confirmer les formalités, documents, informations de santé-sécurité et règles applicables à la situation auprès des interlocuteurs compétents. Les notes de formation ne remplacent pas un dossier d’embauche réel et ne doivent contenir aucune pièce personnelle.",
          ],
          takeaway:
            "L’accueil donne des repères compréhensibles et un droit de poser des questions ; il ne vaut pas validation juridique ni autonomie immédiate.",
          sources: [],
        },
        {
          id: "equipe-apprentissage",
          title: "Vérifier l’apprentissage sans laisser la personne seule trop tôt",
          objective:
            "Organiser démonstration, essai accompagné, observation et décision d’autonomie.",
          paragraphs: [
            "Un parcours d’apprentissage peut suivre quatre étapes : expliquer le résultat et le risque, montrer un exemple sûr, faire reformuler puis essayer avec accompagnement adapté, vérifier le résultat et décider du prochain niveau d’autonomie. Ce repère pédagogique ne remplace pas une habilitation ou une formation réglementaire éventuelle. La personne doit savoir ce qu’elle peut faire seule, ce qu’elle doit faire valider et ce qui reste interdit. Une signature ou un acquiescement ne prouvent pas la maîtrise.",
            "Observation fictive : le nouveau collègue sait repérer la finition conforme, mais oublie de signaler une instruction contradictoire. Le référent ne conclut pas « mauvais recrutement » ; il reprend le circuit d’alerte et observe une nouvelle situation fictive. Notez compétence travaillée, preuve, soutien nécessaire et prochaine vérification. Un résultat réussi une seule fois n’établit pas une maîtrise dans toutes les situations ; varier prudemment les exemples sans exposer la personne à un danger.",
            "Réservez de la disponibilité au référent et protégez sa capacité d’accompagnement ; donner cette mission sans temps ni moyens peut isoler le nouveau. Organisez des échanges au rythme adapté : ce qui est compris, ce qui bloque, comment demander de l’aide et quelles attentes doivent être clarifiées. Si une difficulté persiste, examinez instructions, moyens, compétence et conditions d’apprentissage. Toute décision relative au contrat, à une période d’essai ou à une rupture exige une vérification distincte des règles applicables ; aucune procédure n’est prescrite ici.",
          ],
          takeaway:
            "L’autonomie se décide sur une preuve de compétence et des limites claires, pas sur le temps écoulé seulement.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez un accueil fictif et un parcours d’apprentissage pour expliquer une consigne de finition. Indiquez référent, preuve attendue, limite d’autonomie et réaction si la personne oublie de signaler un doute. Ne créez aucune période d’essai juridique.",
        guide:
          "Corrigé indicatif : rôle et interlocuteurs présentés ; échantillon sûr, consigne actuelle et accès limités. Référent montre, la personne reformule puis essaie accompagnée ; preuve = repérage du résultat et signalement d’une instruction incohérente. Oubli → clarification et nouvel exemple accompagné, pas autonomie automatique ni humiliation. Toute tâche risquée ou modification sans autorisation attend. Les points du plan sont pédagogiques, pas des délais légaux.",
      },
      quiz: [],
    },
    {
      id: "equipe-objectifs",
      title: "Donner des objectifs, du feedback et du soutien",
      lessons: [
        {
          id: "equipe-attentes",
          title: "Formuler des attentes mesurables et comprendre la motivation",
          objective: "Rédiger deux objectifs observables avec moyens et discussion des obstacles.",
          paragraphs: [
            "Un objectif compréhensible précise résultat attendu, critère observable, point de revue choisi et moyens disponibles. Reliez-le au rôle et aux compétences accessibles, sans fabriquer une cadence idéale. Distinguez objectif individuel et résultat dépendant d’autres personnes : demander de « ne jamais être en retard » n’aide pas si les informations arrivent incomplètes. Reprenez les résultats attendus de l’activité sans refaire le tableau de pilotage opérationnel de la formation 8.",
            "Exemple entièrement fictif : sur deux situations d’apprentissage choisies, reformuler la consigne et expliquer à qui signaler un doute ; au point suivant convenu, présenter un contrôle documenté sur un exemple sûr. Les deux situations ne constituent ni quota de production ni norme de performance. Avant accord, demandez à la personne de reformuler, d’indiquer ce qui peut bloquer et de préciser l’aide attendue. Si une ressource indispensable manque, révisez l’objectif ou fournissez le moyen plutôt que reprocher le résultat.",
            "La motivation ne se résume pas à une prime : clarté, respect, reconnaissance précise, apprentissage, possibilité de poser des questions et cohérence des décisions peuvent compter différemment selon les personnes. Demandez ce qui facilite le travail sans présumer un besoin identique pour tous. Reconnaissez un comportement observé, par exemple une alerte utile, sans instaurer favoritisme ni promesse irréaliste. Rémunération, avantages et conditions applicables doivent être clarifiés et confirmés séparément ; le cours ne recommande aucun montant ni dispositif social.",
          ],
          takeaway:
            "Une attente mesurable doit rester réalisable avec les moyens convenus ; reconnaître une contribution n’autorise pas le favoritisme.",
          sources: [],
        },
        {
          id: "equipe-feedback",
          title: "Donner un feedback factuel et recevoir les difficultés",
          objective: "Décrire fait, effet, écoute et prochaine action dans un échange respectueux.",
          paragraphs: [
            "Préparez un échange privé et précis : situation observée, comportement ou résultat, effet sur le travail, point de vue de la personne et prochaine action à convenir. Dites « la consigne modifiée n’a pas été signalée sur cet exemple » plutôt que « tu es négligent ». Évitez les généralisations et les comparaisons humiliantes. Un feedback positif est aussi factuel : une alerte a permis d’arrêter une tâche incertaine. Il ne doit pas servir à rendre acceptable un risque ou un traitement injuste.",
            "Dans BAOBAB ATELIER, fictif, la responsable découvre que le référent avait donné deux consignes différentes. Le problème ne se résout pas en exigeant plus d’attention du nouveau collègue : corriger le repère et convenir d’une vérification accompagnée. Posez des questions ouvertes : qu’avez-vous compris, quel moyen manque, quelle aide serait utile ? Vérifiez les faits avant d’attribuer une intention. Si le désaccord subsiste, notez faits et inconnues, puis choisissez une étape de clarification, sans imposer une reconnaissance forcée.",
            "Concluez par action, soutien, responsable et point de suivi. Gardez les notes utiles confidentielles et limitées ; ne diffusez pas une difficulté personnelle dans un groupe de messagerie. Le feedback pédagogique n’est ni une sanction, ni une procédure disciplinaire, ni une évaluation juridique du contrat. Face à un sujet de santé, harcèlement, violence ou discrimination, protégez les personnes et recherchez l’interlocuteur compétent plutôt que mener un entretien ordinaire ou improviser une décision juridique.",
          ],
          takeaway:
            "Le feedback relie un fait à une action et un soutien ; il ne juge pas la personne ni ne remplace une procédure applicable.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Écrivez deux objectifs d’apprentissage fictifs avec moyens et revue. Transformez « tu n’es jamais sérieux » en feedback factuel lorsqu’une instruction n’a pas été signalée. Le référent a donné deux consignes : proposez une action et un soutien.",
        guide:
          "Corrigé indicatif : reformuler une fiche et son alerte sur deux exemples accompagnés ; présenter un contrôle documenté au point convenu, moyens prêts et référent disponible. Feedback : sur cet exemple, l’instruction contradictoire n’a pas été signalée ; le travail pourrait être repris. Écouter puis reconnaître les deux consignes, clarifier le repère et refaire un exemple avec soutien. Action/responsable/revue, sans accusation, humiliation ni sanction improvisée.",
      },
      quiz: [],
    },
    {
      id: "equipe-dialogue",
      title: "Déléguer, communiquer et prévenir les conflits",
      lessons: [
        {
          id: "equipe-autonomie",
          title: "Faire grandir l’autonomie par la délégation et le dialogue",
          objective:
            "Définir une responsabilité déléguée avec décision autorisée, soutien et alerte.",
          paragraphs: [
            "La formation 8 a cadré la délégation d’une tâche ; ici, utilisez-la pour développer une personne. Choisissez une responsabilité adaptée à ses compétences actuelles et à un apprentissage possible. Précisez résultat, moyens, décisions autorisées, décisions à faire valider, disponibilité du manager et preuve à revoir. L’autonomie n’est pas l’abandon : elle inclut un circuit d’aide. Augmentez le périmètre seulement après des observations compatibles, sans transférer un risque à une personne non préparée.",
            "Exemple fictif : le collègue peut expliquer la consigne actuelle et organiser un échange d’apprentissage ; une modification de dimensions, un accès sensible ou une décision contractuelle reste à l’interlocuteur autorisé. Convenez d’un point utile plutôt que surveiller chaque geste. Si le rôle ou la charge change, discutez les moyens et priorités avec la personne. Une délégation ne permet ni d’imposer une compétence dangereuse, ni de partager des mots de passe, ni de supposer un accord sur toutes les nouvelles responsabilités.",
            "Pour communiquer, choisissez un canal compris et accessible : oral avec reformulation, note courte ou support visuel autorisé. Distinguez information, question et décision ; un message envoyé ne prouve pas qu’il a été compris. BAOBAB ATELIER, fictif, vérifie que les personnes savent trouver la consigne de référence et demander clarification. Respectez les limites et disponibilités convenues ; ne considérez pas une messagerie personnelle comme une obligation permanente. Les règles relatives aux conditions de travail restent à confirmer séparément.",
          ],
          takeaway:
            "Déléguer pour développer donne de l’autonomie progressive et du soutien, avec des décisions explicitement réservées.",
          sources: [],
        },
        {
          id: "equipe-conflits",
          title: "Distinguer un désaccord de travail d’une situation grave",
          objective:
            "Préparer un échange de clarification et repérer les situations qui exigent une aide compétente.",
          paragraphs: [
            "Un désaccord peut venir d’objectifs contradictoires, de rôles flous, d’un accès manquant ou d’une interprétation différente. Commencez par faits observés, conséquences et besoins de chaque personne, sans désigner automatiquement un coupable. Écoutez séparément si cela aide et si les conditions sont sûres. Posez une règle de dialogue : pas d’insulte, pas de menace, pas de divulgation de confidences. La langue, le canal et le moment doivent permettre une compréhension réelle.",
            "Cas fictif : deux collègues pensent tous deux autoriser un changement de consigne. La responsable clarifie le rôle de validation, reformule l’accord avec eux et choisit une vérification ultérieure. Une décision documentée peut préciser qui valide, qui informe et comment signaler un doute. Ne promettez pas que tout conflit disparaîtra. Si les faits restent contestés, gardez les inconnues visibles et recherchez un appui adapté plutôt que forcer une réconciliation ou exposer publiquement la personne.",
            "Menace, violence, harcèlement allégué, discrimination ou danger ne sont pas de simples désaccords à traiter autour d’une table à tout prix. Priorisez la protection des personnes et une orientation vers les services compétents ou un professionnel qualifié selon la situation ; ne forcez pas une confrontation ni n’improvisez une enquête, sanction ou règle de droit. Ce cours ne donne aucun numéro d’urgence ni procédure juridique non vérifiée. Les éléments sensibles restent confidentiels et ne sont jamais saisis dans les exercices.",
          ],
          takeaway:
            "Clarifier un rôle peut aider un désaccord ; une situation grave exige protection et aide compétente, pas une médiation forcée.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Déléguez l’explication d’une consigne fictive avec autonomie, limite et soutien. Deux collègues pensent valider : écrivez un dialogue de clarification. Distinguez ce cas d’une menace et indiquez les limites de votre intervention, sans inventer une procédure juridique.",
        guide:
          "Corrigé indicatif : personne compétente explique le repère actuel, demande de l’aide si doute ; modification réservée au valideur autorisé, manager disponible et revue d’une preuve. Désaccord → faits, écoute des besoins, clarification de qui valide/informe, accord reformulé et suivi. Menace → priorité à la protection et aide compétente, pas confrontation imposée, humiliation ou sanction juridique improvisée. Aucun élément personnel réel dans la réponse.",
      },
      quiz: [],
    },
    {
      id: "equipe-developpement",
      title: "Développer les compétences et suivre le management",
      lessons: [
        {
          id: "equipe-competences",
          title: "Construire un plan de compétences et transmettre les savoir-faire",
          objective:
            "Relier une compétence à une preuve, un apprentissage sûr et un point de revue.",
          paragraphs: [
            "Listez les compétences liées aux rôles critiques et distinguez non observée, en apprentissage accompagné et observée sur des situations définies. Cette grille pédagogique n’est pas une certification. Pour chaque compétence, précisez ce qui manque, une manière sûre d’apprendre, une personne d’appui et la preuve attendue. N’interprétez pas « non observée » comme « incapable ». Demandez les aspirations de la personne tout en expliquant les besoins réels du rôle.",
            "Un apprentissage peut utiliser démonstration, jeu de rôle, observation accompagnée ou ressource vérifiée adaptée. Exemple fictif : expliquer une consigne à une nouvelle personne ; preuve = reformulation correcte et signalement d’une ambiguïté lors d’un exercice sûr. Un binôme peut aider la transmission, mais ne remplace pas une habilitation requise ou une formation de sécurité applicable. Si l’activité comporte un risque, confirmez les exigences avec un interlocuteur compétent avant de la confier.",
            "Prévoyez la transmission sans créer une dépendance excessive à une seule personne : repère actuel, collègue autorisé et vérification de compréhension. Ne demandez pas de documenter un secret, un accès privé ou des données de candidat dans un support partagé. Réévaluez compétence et disponibilité quand le rôle change. Le développement doit rester compatible avec la charge et le soutien disponibles ; aucune promesse de promotion, rémunération ou certification n’est faite par cette formation.",
          ],
          takeaway:
            "Un plan de compétences associe apprentissage et preuve ; une catégorie pédagogique ne vaut pas habilitation ni jugement définitif.",
          sources: [],
        },
        {
          id: "equipe-revue",
          title: "Faire une revue sur 30 jours et garder les vérifications ouvertes",
          objective:
            "Examiner des faits de management et décider de poursuivre, adapter ou suspendre une action.",
          paragraphs: [
            "Choisissez quelques repères utiles au soutien de l’équipe : rôles compris, points d’apprentissage réalisés et actions de soutien suivies. Pour chacun, préciser ce qui est observé, sur quelle période et par qui, sans confondre activité et résultat. Un entretien réalisé ne prouve pas qu’une consigne est comprise ; une compétence déclarée ne remplace pas un exemple observé. N’utilisez pas un ratio pour classer publiquement les personnes ou masquer une difficulté. Le cours ne donne aucun objectif d’effectif, taux de rétention ou performance de recrutement.",
            "Votre plan pédagogique sur 30 jours produit une fiche de rôle, des critères et questions, un accueil, deux objectifs, un feedback et un apprentissage documentés. Avec BAOBAB ATELIER, fictif, ces documents restent des simulations ; aucun candidat n’est contacté ni engagement effectué. Lors de la revue, noter fait, inconnue, soutien fourni et prochaine décision : poursuivre, adapter ou suspendre une action non sûre. Demander aussi ce que le responsable doit changer, pas seulement ce que l’équipe doit améliorer.",
            "Gardez un registre distinct de questions sociales à confirmer : interlocuteur compétent, question exacte, situation concernée, réponse officielle obtenue et date. Contrat, statut de la relation, rémunération/classification, protection sociale, temps/repos, santé-sécurité et éventuelles démarches ne se déduisent ni du plan ni d’un exemple fictif. Les principes de dialogue et de preuve sont durables ; les règles et documents applicables doivent être vérifiés au moment de l’engagement. Aucun montant, loi détaillée, cotisation ou obligation uniforme n’est affirmé ici, et aucune conformité n’est garantie.",
            "Pour les informations de candidats et d’équipe, préparez une démarche de minimisation, information, accès limité et conservation à faire confirmer selon les règles applicables. Le portail officiel de la Commission de Protection des Données Personnelles est une ressource d’orientation consultée le 12 novembre 2026 ; la présence du lien n’atteste pas votre conformité. Le portail Sénégal Services n’a pas pu être consulté lors de cette rédaction : aucune ancienne fiche sociale n’est reprise comme vérifiée. Les questions de droit du travail et de protection sociale restent à confirmer auprès des services compétents.",
          ],
          takeaway:
            "Une revue utile conduit à une décision et un soutien ; les vérifications juridiques et sociales restent distinctes des simulations.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez deux compétences fictives avec état observé, apprentissage, appui et preuve. Rédigez une revue à 30 jours : un fait, une inconnue, un soutien et une décision. Ajoutez deux questions sociales à confirmer sans leur inventer de réponse.",
        guide:
          "Corrigé indicatif : reformulation observée sur un exemple, signalement d’un doute encore accompagné ; référent et exemple sûr, puis nouvelle preuve à revoir. Fait : consigne reformulée ; inconnue : réaction dans une situation différente ; soutien : jeu de rôle ; décision : poursuivre avec limites, adapter ou suspendre si risque. Questions : qualification/contrat de la relation et démarches de protection sociale pour cette situation ; interlocuteur/date/réponse à compléter. Aucun taux, délai ou règle juridique supposé.",
      },
      quiz: [],
    },
  ] satisfies AcademyModule[],
};
export const courseNineQuiz: QuizQuestion[] = [
  {
    id: "nine-q1",
    question: "Une consigne contradictoire prouve-t-elle qu’il faut recruter ?",
    choices: [
      "Oui, automatiquement",
      "Non : clarifier et distinguer capacité, compétence et organisation",
      "Oui, sans vérifier les moyens",
    ],
    correct: 1,
    explanation: "Le problème observé doit être compris avant de choisir une réponse humaine.",
  },
  {
    id: "nine-q2",
    question: "Sur quoi fonder un critère de sélection ?",
    choices: [
      "Une compétence observable liée au rôle",
      "La proximité avec le responsable",
      "La situation familiale",
    ],
    correct: 0,
    explanation: "Un critère professionnel a une raison liée au travail et une preuve comparable.",
  },
  {
    id: "nine-q3",
    question: "Un candidat recommandé n’a pas passé la même question que les autres. Que faire ?",
    choices: [
      "Le choisir sans preuve",
      "Écarter tous les autres",
      "Compléter les preuves avec la même question avant comparaison",
    ],
    correct: 2,
    explanation:
      "La recommandation ne donne pas de priorité ; une comparaison incomplète doit être clarifiée.",
  },
  {
    id: "nine-q4",
    question: "Quelle mise en situation convient au cadre pédagogique ?",
    choices: [
      "Une commande réelle produite gratuitement",
      "Un exemple fictif, limité, comparable et sans risque",
      "Un accès au dossier privé d’un client",
    ],
    correct: 1,
    explanation:
      "Le test ne doit pas dissimuler du travail réel ni donner des données privées ; ses conditions légales restent à confirmer.",
  },
  {
    id: "nine-q5",
    question: "Quand élargir l’autonomie d’une personne ?",
    choices: [
      "Après une preuve observée, avec limites et soutien",
      "Dès qu’un certain temps s’est écoulé",
      "Dès qu’elle a signé la checklist",
    ],
    correct: 0,
    explanation:
      "Temps écoulé ou signature ne prouvent pas la compétence, et ne remplacent pas une autorisation requise.",
  },
  {
    id: "nine-q6",
    question: "Comment commencer un feedback utile ?",
    choices: [
      "Par un jugement sur la personnalité",
      "Par une comparaison humiliante",
      "Par un fait observé, son effet et une écoute du contexte",
    ],
    correct: 2,
    explanation:
      "Le feedback porte sur le travail et conduit à une action accompagnée, pas à une étiquette personnelle.",
  },
  {
    id: "nine-q7",
    question: "Deux consignes différentes empêchent l’objectif. Que faire ?",
    choices: [
      "Reprocher le résultat sans vérifier",
      "Clarifier le repère et convenir du soutien et d’une revue",
      "Supprimer toute possibilité de poser des questions",
    ],
    correct: 1,
    explanation:
      "Les moyens et instructions doivent permettre d’atteindre l’attente ; le responsable examine aussi son propre rôle.",
  },
  {
    id: "nine-q8",
    question: "Une menace se traite-t-elle comme un simple désaccord de validation ?",
    choices: [
      "Non : protéger les personnes et rechercher une aide compétente",
      "Oui, en forçant une confrontation",
      "Oui, en publiant les détails dans le groupe",
    ],
    correct: 0,
    explanation:
      "Une situation grave exige protection et orientation adaptées, sans procédure juridique improvisée.",
  },
  {
    id: "nine-q9",
    question: "Une compétence non observée signifie-t-elle une incapacité définitive ?",
    choices: [
      "Oui",
      "Oui, et il faut l’annoncer publiquement",
      "Non : documenter l’inconnue et préparer un apprentissage sûr",
    ],
    correct: 2,
    explanation:
      "Absence de preuve et preuve d’absence sont distinctes ; la grille pédagogique ne certifie ni ne condamne.",
  },
  {
    id: "nine-q10",
    question: "Le plan pédagogique fixe-t-il les contrats, salaires et cotisations applicables ?",
    choices: [
      "Oui, pour toutes les entreprises",
      "Non : les faire confirmer pour la situation auprès des services compétents",
      "Oui, dès que le quiz est réussi",
    ],
    correct: 1,
    explanation:
      "Aucun montant ni règle uniforme n’est établi ; le quiz et les exemples ne prouvent pas la conformité.",
  },
];
export const teamChecklistFields = [
  "Besoin humain : faits, alternatives et décision provisoire",
  "Fiche de rôle : mission, compétences, résultats et limites",
  "Questions contractuelles et sociales : interlocuteur, réponse et date à confirmer",
  "Sélection : critères, questions comparables, preuves et inconnues",
  "Accueil : référent, moyens, consignes comprises et accès autorisés",
  "Apprentissage : exemple sûr, preuve et limite d’autonomie",
  "Deux objectifs : résultat, moyens, soutien et revue convenue",
  "Feedback : fait, effet, écoute et action accompagnée",
  "Dialogue : décisions déléguées, alertes et appui face à une situation grave",
  "Compétences : apprentissage, transmission et revue sans données privées",
];
export const teamThirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action:
      "Clarifier le besoin humain et ses alternatives ; rédiger une fiche de rôle et les questions sociales à faire confirmer. Sans projet réel, rester sur BAOBAB ATELIER fictif.",
  },
  {
    period: "Jours 8 à 14",
    action:
      "Préparer critères, questions communes et exemple sûr ; simuler la sélection et un accueil avec référent, limites et vérification de compréhension. Aucun candidat réel contacté par ce cours.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Formuler deux objectifs réalisables, jouer un feedback et une clarification de rôle. Définir une autonomie progressive avec soutien ; ne pas simuler une tâche dangereuse.",
  },
  {
    period: "Jours 22 à 30",
    action:
      "Construire deux apprentissages avec preuves, puis revoir faits, inconnues, soutien et décision. Poursuivre, adapter ou suspendre ; conserver séparément les réponses officielles encore à obtenir. Calendrier pédagogique, pas délai légal.",
  },
];
export function courseNineProgress(completed: string[]) {
  const lessons = courseNine.modules.flatMap((m) => m.lessons);
  const done = lessons.filter((l) => completed.includes(l.id)).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone: courseNine.modules.filter((m) => m.lessons.every((l) => completed.includes(l.id)))
      .length,
  };
}
export function courseNineResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseNineQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseNinePassPercent,
  };
}
