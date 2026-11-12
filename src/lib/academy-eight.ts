import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseEightPassPercent = 70;
export const courseEight = {
  number: 8,
  title: "Gérer son entreprise au quotidien : organisation, gestion et pilotage",
  description:
    "Organisez le travail quotidien, coordonnez les ressources, contrôlez la qualité et pilotez des améliorations simples avec des faits documentés, sans alourdir votre petite entreprise.",
  audience:
    "Entrepreneurs sénégalais, responsables de TPE/PME, indépendants et petites équipes de commerce, artisanat, services, activités rurales ou numériques souhaitant mieux organiser une activité existante ou simulée.",
  duration: "8 à 10 heures (durée indicative)",
  prerequisites:
    "Niveau intermédiaire. Une activité décrite et des engagements connus ; formations 1 à 7 recommandées selon votre parcours. Reprenez vos capacités et engagements sans refaire formalisation, étude de marché, business plan, financement, marketing ou vente. Aucun salarié ni logiciel requis ; un carnet et des situations fictives suffisent.",
  skills: [
    "Cartographier les activités et identifier un point de blocage",
    "Rédiger un processus avec responsable, contrôle et preuve de fin",
    "Préparer une semaine réaliste et déléguer une tâche avec validation",
    "Tenir un suivi de ressources et calculer un stock disponible",
    "Définir trois indicateurs et analyser un écart de qualité",
    "Construire un registre de risques et tester une amélioration sur 30 jours",
  ],
  modules: [
    {
      id: "gestion-activites",
      title: "Comprendre le fonctionnement réel de l’activité",
      lessons: [
        {
          id: "gestion-carte",
          title: "Cartographier le travail plutôt que multiplier les outils",
          objective: "Relier cinq activités à leurs entrées, sorties et dépendances.",
          paragraphs: [
            "Gérer au quotidien consiste à rendre le travail réalisable et observable : qui fait quoi, avec quelles ressources, dans quel ordre et comment sait-on que c’est terminé ? Reprenez les capacités et engagements déjà définis dans les formations précédentes ; ici, vous organisez leur exécution, pas le business plan ni la vente. Listez ce que vous faites réellement : préparer les ressources, produire ou réaliser le service, contrôler, remettre le résultat, ranger et suivre. Les activités de soutien, comme entretenir le matériel ou classer une preuve, comptent aussi.",
            "Pour chaque activité, notez entrée nécessaire, résultat attendu, personne responsable et activité suivante. Une petite boutique reçoit, vérifie, range puis met à disposition ; un service numérique reçoit une demande autorisée, prépare, réalise, vérifie et remet un livrable. Une activité rurale dépend de disponibilités de matière, de stockage et de transport à confirmer. Ces illustrations ne décrivent pas une procédure sectorielle obligatoire. Choisissez vos propres étapes observées et évitez un schéma si détaillé qu’il ne sert plus aux personnes qui travaillent.",
            "Cas fil rouge entièrement fictif : NOPAL COUTURE, petit atelier pédagogique à Kaolack, prépare des accessoires textiles. L’équipe fictive constate que la préparation du tissu, la couture et le contrôle se chevauchent sans information claire. Elle dessine réception → préparation → assemblage → contrôle → remise/rangement. L’atelier, ses personnes, volumes et durées sont inventés uniquement pour apprendre, sans statistique sénégalaise ni résultat garanti. Une carte sur papier suffit pour commencer.",
          ],
          takeaway:
            "Une carte utile montre les dépendances réelles et le résultat de chaque étape, pas seulement une liste de personnes.",
          sources: [],
        },
        {
          id: "gestion-goulot",
          title: "Repérer le blocage et distinguer charge et capacité",
          objective: "Comparer une charge de travail estimée à une capacité réellement disponible.",
          paragraphs: [
            "Observez où les dossiers ou produits attendent : entrée incomplète, outil partagé, manque de matière, validation absente ou reprise de défaut. Décrivez le fait avant de conclure que quelqu’un travaille mal. Le goulot est l’étape qui limite le flux dans la situation observée ; il peut changer selon le produit ou la semaine. Comptez ce qui attend et notez depuis quand, sans transformer une observation isolée en certitude générale.",
            "La capacité utile est le temps ou le volume réellement mobilisable, pas toute l’amplitude d’ouverture. Déduisez les tâches indispensables, pauses et indisponibilités connues, sans fixer ici de règle sur le temps de travail. Illustration fictive : quatre tâches d’assemblage de 90 minutes demandent 360 minutes. Si la ressource dispose de 300 minutes pour ces tâches, la surcharge estimée est de 60 minutes. Ce n’est ni une cadence recommandée ni un motif de supprimer des pauses. Les estimations doivent être confrontées au travail observé.",
            "Dans NOPAL COUTURE, cas fictif, ajouter de la préparation alors que le contrôle est saturé peut augmenter l’attente au lieu de livrer davantage. Vérifiez l’entrée, limitez le travail lancé et préparez le contrôle plus tôt. Décidez de différer une tâche ou de réviser un engagement selon le circuit déjà établi, sans promettre une capacité inexistante. En service, un seul validateur indisponible peut bloquer plusieurs livrables ; cherchez un relais autorisé, pas un contournement de la validation.",
          ],
          takeaway:
            "Une surcharge appelle un arbitrage réaliste ; accélérer une autre étape ne supprime pas forcément le blocage.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Dessinez cinq étapes pour une activité fictive avec entrées, sorties et responsables. Repérez une attente. Calculez la charge de quatre tâches de 90 minutes face à 300 minutes disponibles et proposez un arbitrage sans sacrifier sécurité ni qualité.",
        guide:
          "Corrigé indicatif NOPAL COUTURE : tissu vérifié → pièces préparées → accessoires assemblés → conformité contrôlée → remise/rangement. Charge 4 × 90 = 360 minutes ; surcharge 60 minutes. Reporter une tâche selon ses dépendances ou préparer une validation autorisée, plutôt qu’effacer une pause ou promettre le même volume. Si le contrôle bloque, lancer plus d’assemblage ne prouve pas une amélioration du flux.",
      },
      quiz: [],
    },
    {
      id: "gestion-processus",
      title: "Clarifier les processus et les responsabilités",
      lessons: [
        {
          id: "gestion-fiche-processus",
          title: "Écrire une fiche de travail courte et utilisable",
          objective: "Décrire déclencheur, étapes, contrôle, sortie et traitement d’un écart.",
          paragraphs: [
            "Choisissez une activité répétée où une erreur ou un oubli coûte du temps. Une fiche simple indique quand commencer, ce qu’il faut avoir, l’ordre des étapes, le contrôle, la preuve de fin et quoi faire si un élément manque. Écrivez avec les mots de l’équipe ; un croquis ou une photo autorisée peut être plus clair qu’un long document. La fiche est un repère interne à adapter, pas une certification de qualité ni une obligation administrative universelle.",
            "Exemple fictif : avant découpe, vérifier référence du lot, quantité, dimensions confirmées et état du tissu ; préparer une pièce témoin ; faire valider la mesure ; puis seulement découper le lot. La sortie attendue est un lot identifié de pièces conformes. Si une mesure manque, suspendre la découpe et demander la clarification au responsable prévu. Dans un service numérique, le même raisonnement vérifie demande, périmètre et autorisation d’accès avant intervention ; une fiche n’autorise jamais à utiliser un accès non accordé.",
            "Testez la fiche avec la personne qui fera la tâche : peut-elle reconnaître le début, exécuter et expliquer le contrôle ? Notez version, responsable de mise à jour et lieu où trouver le repère actuel. Retirez ou marquez les anciennes versions pour éviter deux consignes contradictoires. Une exception se traite explicitement, avec raison et validation ; ne modifiez pas une consigne en secret. NOPAL COUTURE découvre ainsi qu’un dessin de mesure peut éviter une interprétation différente entre préparation et couture.",
          ],
          takeaway:
            "Un processus utile prévoit aussi le cas où l’entrée manque ou le contrôle échoue.",
          sources: [],
        },
        {
          id: "gestion-responsables",
          title: "Attribuer une responsabilité et organiser les passages de relais",
          objective: "Distinguer réalisation, validation, information et remplacement autorisé.",
          paragraphs: [
            "Pour chaque activité, nommez un responsable de suivi, une personne qui réalise et, si nécessaire, une personne qui valide. Une même personne peut cumuler ces rôles dans une TPE ; le but est d’éviter « quelqu’un devait le faire ». Précisez qui doit être informé quand le résultat est prêt. Déléguer une tâche ne transfère pas automatiquement toutes les décisions, accès ou engagements de l’entreprise.",
            "Un passage de relais contient résultat obtenu, contrôle effectué, éléments restants et prochaine action. Dans le cas fictif, préparation remet un lot identifié avec mesure validée ; couture signale une pièce non conforme avant de poursuivre. Pour un service, remettre un livrable au contrôleur avec périmètre et point non résolu évite une validation aveugle. Choisissez un canal déjà disponible et un format lisible ; des messages éparpillés sur plusieurs appareils peuvent créer de la confusion.",
            "Prévoyez ce qui se passe si le responsable est absent : tâche qui peut continuer, personne autorisée à reprendre et décision qui doit attendre. Vérifiez compétences, accès et sécurité avant tout remplacement ; ne partagez pas des mots de passe pour aller plus vite. Expliquez les rôles dans une langue comprise par les personnes concernées, sans présumer une langue ou un niveau de lecture. Les questions de contrat, d’emploi ou de responsabilité juridique restent à vérifier auprès d’un interlocuteur compétent selon votre situation.",
          ],
          takeaway:
            "Un relais transmet une preuve et les inconnues ; un remplaçant doit être compétent et autorisé.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Rédigez une fiche de préparation fictive : déclencheur, entrées, quatre étapes, contrôle, preuve de fin et exception. Attribuez réalisation, validation, information et relais en cas d’absence. Faites-la relire en jeu de rôle.",
        guide:
          "Corrigé indicatif : lot/dimensions validés déclenchent la préparation ; vérifier tissu, identifier lot, préparer pièce témoin, valider avant découpe. Preuve : lot identifié et contrôle noté. Dimension absente → arrêt et clarification. La personne qui prépare réalise, une personne compétente valide si prévu, l’étape suivante est informée. Absence sans remplaçant autorisé → validation différée, jamais mot de passe partagé ou validation fictive.",
      },
      quiz: [],
    },
    {
      id: "gestion-temps",
      title: "Planifier le temps et coordonner l’équipe",
      lessons: [
        {
          id: "gestion-semaine",
          title: "Construire une semaine réalisable et prioriser",
          objective: "Classer les tâches et préparer un planning avec marges et dépendances.",
          paragraphs: [
            "Réunissez les engagements déjà confirmés, les tâches récurrentes et les indisponibilités connues. Classez par conséquence d’un retard, dépendance et date réellement convenue, pas seulement par bruit ou nombre de messages. Une tâche importante prépare la continuité ; une urgence répond à un problème immédiat. Réserver du temps à l’entretien, au contrôle ou au rangement peut éviter une urgence future. Aucun agenda ne garantit une journée sans imprévu.",
            "Estimez la durée de chaque tâche à partir d’observations, puis placez d’abord les dépendances et ressources limitées. Gardez une marge adaptée à votre incertitude, sans annoncer un pourcentage optimal universel. Dans le cas fictif, la seule machine utilisée pour deux opérations ne peut pas être planifiée simultanément pour deux personnes. Dans une activité rurale, prenez en compte les contraintes de matière ou de transport observées ; dans un service, l’attente d’information n’est pas du temps de réalisation disponible.",
            "Exemple fictif d’une journée : capacité utile 300 minutes, tâches déjà prévues 240 minutes, marge initiale 60 minutes. Un ajout de 90 minutes dépasse de 30 minutes la capacité totale. Il faut replanifier ou vérifier une autre ressource compétente, pas supposer que la marge rend tout ajout possible. Revoyez le planning avec les personnes concernées quand une hypothèse change. Un retard prévisible se signale dans le circuit de suivi des engagements, sans refaire la négociation commerciale de la formation 7.",
          ],
          takeaway:
            "Prioriser signifie choisir ce qui peut réellement tenir ensemble, avec les dépendances et les imprévus.",
          sources: [],
        },
        {
          id: "gestion-delegation",
          title: "Déléguer une tâche et suivre sans microgérer",
          objective: "Rédiger une consigne avec résultat, moyens, limites et point de contrôle.",
          paragraphs: [
            "Une délégation claire décrit résultat attendu, critères de qualité, moyens disponibles, date choisie, limites de décision et moment de contrôle. Demandez à la personne de reformuler pour vérifier la compréhension. Vérifiez aussi sa charge et ses compétences ; déléguer une tâche irréalisable ne la rend pas faisable. Si vous travaillez seul, la même fiche peut servir de consigne à vous-même ou à un relais ponctuel réellement autorisé.",
            "Cas fictif : préparer un lot identifié et une pièce témoin à mesurer avant découpe complète. La personne peut organiser son ordre de préparation, mais ne peut ni changer les dimensions ni valider seule une modification si cela n’est pas prévu. Le contrôle porte sur le résultat et un point intermédiaire utile, pas sur une surveillance permanente. Si elle rencontre un problème, elle sait à qui le signaler et quelle étape suspendre.",
            "Organisez un échange court de coordination : ce qui est terminé avec preuve, ce qui bloque, prochaine action et responsable. Une liste partagée sur papier peut suffire ; aucun abonnement ni outil supplémentaire requis. Notez les décisions plutôt que rejouer toute la journée. En cas d’erreur, cherchez ce qui manquait dans entrée, consigne ou contrôle avant de blâmer. Une difficulté de compétence appelle accompagnement et limites adaptées, pas une tâche dangereuse utilisée comme exercice.",
          ],
          takeaway:
            "Déléguer donne une autonomie explicite, avec moyens, limites et possibilité de signaler un blocage.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Planifiez une journée fictive de 300 minutes utiles avec 240 minutes de tâches. Évaluez un ajout de 90 minutes. Rédigez une délégation et l’ordre du jour d’un court point d’équipe, en indiquant ce qui doit attendre.",
        guide:
          "Corrigé : marge initiale 60 minutes ; 240 + 90 = 330, dépassement 30 minutes. Replanifier une tâche selon ses contraintes, ne pas imposer une capacité fictive. Consigne : résultat identifié, critères, moyens, échéance choisie, décisions autorisées et contrôle sur pièce témoin. Point d’équipe : terminé/preuve, blocage, décision, responsable/prochaine action. Une entrée non validée ou une tâche risquée sans compétence doit attendre.",
      },
      quiz: [],
    },
    {
      id: "gestion-ressources",
      title: "Suivre les ressources, stocks et informations",
      lessons: [
        {
          id: "gestion-stock",
          title: "Tenir un stock simple et distinguer disponible et réservé",
          objective: "Calculer le stock théorique et le disponible, puis vérifier par comptage.",
          paragraphs: [
            "Pour une ressource importante, suivez unité choisie, stock initial, entrées, sorties et pertes identifiées. Gardez la même unité : mètres de tissu, pièces ou litres ne s’additionnent pas sans conversion explicite. Stock théorique = initial + entrées − sorties − pertes relevées. Comptez aussi le stock physique et examinez les écarts avant correction. Un chiffre de carnet n’est pas une preuve que la matière est encore présente et utilisable.",
            "Illustration entièrement fictive : 20 mètres initiaux, 15 reçus, 18 consommés et 2 déclarés inutilisables donnent 15 mètres théoriques. Si 5 de ces mètres sont réservés à un travail confirmé, 10 mètres restent théoriquement disponibles. Les 5 réservés sont toujours physiquement présents : ne les soustrayez pas deux fois de la quantité en stock. Si le comptage trouve 14 mètres utilisables, l’écart par rapport au théorique est −1 mètre, à examiner sans inventer sa cause.",
            "Rapprochez besoin à venir, délai d’approvisionnement réellement observé, conditions de stockage et ressource disponible pour décider d’une vérification ou d’une commande. Aucun stock minimum ni calendrier d’achat universel n’est donné. NOPAL COUTURE, cas fictif, note ses réservations avant de lancer un nouveau lot. Une boutique vérifie état et références ; une activité rurale examine les conditions sectorielles applicables avec un spécialiste compétent. La formation ne remplace pas les règles d’hygiène, de conservation ou de sécurité.",
          ],
          takeaway:
            "Le disponible tient compte des réservations et de l’état réel ; tout écart doit rester visible jusqu’à clarification.",
          sources: [],
        },
        {
          id: "gestion-materiel",
          title: "Préparer le matériel et protéger les informations utiles",
          objective:
            "Créer un suivi de disponibilité, d’entretien et de sauvegarde avec responsabilité.",
          paragraphs: [
            "Listez les équipements et informations sans lesquels le travail s’arrête : machine, outil, énergie, fichier, instruction ou accès autorisé. Notez responsable, état connu, prochain contrôle fondé sur notice ou besoin réel et solution de repli à vérifier. Suivez les consignes du fabricant et les règles applicables ; aucune fréquence d’entretien obligatoire n’est inventée ici. Un outil défectueux ou une compétence absente impose de suspendre la tâche concernée, pas d’improviser une réparation dangereuse.",
            "Pour les documents, distinguez version de référence, copie de travail et preuve conservée. Classez par activité ou référence, avec accès limité aux personnes qui en ont besoin. Une sauvegarde utile est une copie protégée dont la restauration a été testée sur un exemple non sensible. La présence d’une clé ou d’un dossier nommé « sauvegarde » ne prouve pas la récupération. Vérifiez ce que votre outil déjà disponible permet avant d’adopter une solution externe ; ce cours ne configure aucun service.",
            "Dans le cas fictif, l’atelier sépare la fiche de mesure actuelle des anciennes et prévoit un test de récupération d’un fichier pédagogique sans données privées. Pour un indépendant numérique, garder les accès autorisés séparés des notes partagées évite un partage involontaire. Protégez appareils et documents ; ne copiez pas mots de passe, identités ou informations clients dans les exercices. Les durées légales de conservation, exigences de données et obligations sectorielles sont à vérifier selon votre activité, pas déduites de cette checklist.",
          ],
          takeaway:
            "Une ressource critique doit avoir un responsable et un repli vérifié ; une sauvegarde doit pouvoir être restaurée.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Calculez le stock fictif : initial 20 m, entrées 15 m, consommation 18 m, pertes 2 m, réservation 5 m ; le comptage constate 14 m. Notez l’écart, une vérification et une ressource critique avec responsable et repli autorisé.",
        guide:
          "Corrigé : stock théorique 20 + 15 − 18 − 2 = 15 m ; disponible théorique 15 − 5 = 10 m ; écart physique 14 − 15 = −1 m. Vérifier unité, sorties, pertes et comptage sans accuser une personne ni effacer l’écart. Pour la machine : état connu, notice/contrôle, responsable ; panne → arrêt et relais compétent. Pour un fichier : copie protégée et test de restauration sur données fictives.",
      },
      quiz: [],
    },
    {
      id: "gestion-qualite",
      title: "Piloter la qualité et lire les indicateurs",
      lessons: [
        {
          id: "gestion-controle",
          title: "Définir un résultat conforme et traiter un défaut",
          objective: "Décrire trois critères contrôlables et un circuit de traitement d’écart.",
          paragraphs: [
            "La qualité opérationnelle commence par le résultat convenu et les exigences applicables. Définissez des critères observables : dimension attendue, intégrité de la pièce, contenu du livrable ou vérification de fonctionnement autorisée. « Bien fait » ne suffit pas. Choisissez où contrôler pour détecter tôt un défaut et qui peut valider. Ces critères internes ne remplacent ni une norme obligatoire ni une certification ; les prescriptions sectorielles restent à vérifier auprès d’un interlocuteur compétent.",
            "Dans NOPAL COUTURE, cas fictif, une mesure confirmée et une pièce témoin permettent un contrôle avant découpe du lot ; un second contrôle examine l’assemblage et l’identification avant remise. Si un défaut apparaît, identifiez et séparez ce qui est concerné, empêchez la poursuite non validée et notez fait, référence et action à décider. Ne dissimulez pas une non-conformité pour respecter le planning. Pour une prestation numérique, une version incomplète ne devient pas validée parce qu’elle a été envoyée.",
            "Distinguez correction du résultat et traitement de la cause. Refaire une pièce corrige ce cas ; clarifier la mesure et vérifier la version peut réduire la répétition, sans garantie. Décrivez cause supposée, preuve à rechercher, action et responsable. Une cause non confirmée reste une hypothèse. Ne faites pas du cours une procédure de réclamation commerciale : la formation 7 traite l’échange client ; ici, vous travaillez contrôle interne, reprise et prévention.",
          ],
          takeaway:
            "Un défaut visible appelle sécurisation et décision ; corriger une pièce ne suffit pas à comprendre la cause.",
          sources: [],
        },
        {
          id: "gestion-tableau-bord",
          title: "Construire un tableau de bord court et interpréter les écarts",
          objective: "Calculer trois indicateurs en précisant période, base et limites.",
          paragraphs: [
            "Choisissez peu d’indicateurs liés à vos décisions quotidiennes, pas une collection de chiffres. Pour chacun, notez définition, source, période, responsable et action possible. Conventions pédagogiques : réalisation du plan = tâches prévues terminées ÷ tâches prévues × 100, en séparant les ajouts ; conformité au premier passage = unités conformes sans reprise ÷ unités contrôlées × 100 ; remise à la date convenue = remises dues sur la période effectuées à temps ÷ toutes les remises dues sur la période × 100. Gardez dans ce dernier dénominateur celles encore non remises, sinon le retard disparaît.",
            "Exemple intégralement fictif : 8 tâches prévues terminées sur 10 donnent 80 % de réalisation. Sur 20 unités contrôlées, 17 sont conformes sans reprise : 85 %. Sur 10 remises dues pendant la période, 9 ont été faites à temps : 90 %, la dixième reste dans la base même si elle n’est pas encore remise. Ces résultats ne sont ni moyennes sénégalaises ni objectifs recommandés. Une base nulle rend l’indicateur non calculable, pas nul ni parfait.",
            "Comparez seulement des définitions et périodes compatibles. Une variation peut venir de travaux plus complexes, d’une absence connue ou d’une mesure différente ; ne concluez pas automatiquement à un manque d’effort. Recherchez le lien entre écart, attente et défaut : tâches finies mais reprises nombreuses, délais tenus mais contrôle oublié, ou disponibilité théorique différente du physique. Un tableau de bord sert à poser une question et décider, pas à classer les personnes.",
            "Dans le cas fictif, les défauts de mesure justifient un test de validation de la pièce témoin, et non une simple cible plus élevée. Revoyez un écart sur quelques observations documentées et gardez les inconnues visibles. Des indicateurs de vente ou de prévisionnel ont déjà été traités ; ici, vous mesurez l’exécution, la qualité et la tenue du plan. Aucun ratio ne garantit amélioration ni rentabilité.",
          ],
          takeaway:
            "Un indicateur n’est utile que si sa base est claire et s’il conduit à une action réaliste.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Définissez trois critères internes de qualité pour le cas fictif. Calculez 8 tâches/10 prévues, 17 unités conformes sans reprise/20 contrôlées et 9 remises à temps/10 dues. Proposez une action face à un défaut de mesure et précisez le cas sans observation.",
        guide:
          "Corrigé : mesure confirmée, assemblage conforme au témoin et lot identifié ; prévoir moment/responsable/preuve. Ratios fictifs : 80 %, 85 %, 90 %. Une remise due non effectuée reste dans les dix. Défaut de mesure → isoler le lot, vérifier version/mesure, décider correction et tester validation avant découpe. Base nulle → non calculable. Ne pas réduire le dénominateur pour afficher un meilleur score ni confondre reprise avec conformité au premier passage.",
      },
      quiz: [],
    },
    {
      id: "gestion-risques",
      title: "Prévenir les risques et améliorer en continu",
      lessons: [
        {
          id: "gestion-continuite",
          title: "Construire un registre de risques et un repli sûr",
          objective:
            "Décrire trois risques avec signe d’alerte, prévention, réaction et responsable.",
          paragraphs: [
            "Un risque est un événement possible qui pourrait perturber le travail ; un incident est déjà survenu. Partez des activités critiques : panne, matière absente, personne indisponible, document perdu, accès compromis ou condition de stockage non maîtrisée. Notez événement, conséquence, signe d’alerte, prévention, réaction et responsable. Distinguez fait observé et hypothèse ; aucun taux de probabilité réel n’est fourni par le cours.",
            "Priorisez qualitativement selon conséquence, possibilité de détection et fréquence réellement observée, avec une justification plutôt qu’un score prétendument scientifique. Une situation mettant une personne en danger doit conduire à suspendre l’activité concernée et rechercher une aide compétente, pas à attendre un indicateur. Les mesures de sécurité, santé, hygiène, assurance et obligations de votre secteur sont à vérifier ; aucune procédure d’urgence ni contact fictif n’est inventé.",
            "Cas fictif : panne de machine → arrêt de l’assemblage, information au responsable et recours à une personne compétente ; rupture de tissu → vérifier disponible/réservé et limiter le lancement ; fiche perdue → retrouver la version protégée ou suspendre la découpe jusqu’à clarification. Un repli se teste dans des conditions sûres et autorisées, avec données fictives quand nécessaire. Documentez ce qui peut continuer et ce qui doit attendre ; continuité ne signifie jamais contourner validation, sécurité ou accès.",
          ],
          takeaway:
            "Un registre relie risque, prévention et réaction ; la continuité ne justifie pas un travail dangereux ou non autorisé.",
          sources: [],
        },
        {
          id: "gestion-amelioration",
          title: "Tester une amélioration et organiser une revue sur 30 jours",
          objective:
            "Définir un petit test avec hypothèse, mesure, décision et mise à jour du processus.",
          paragraphs: [
            "Choisissez un problème précis : attente avant contrôle, perte d’une référence ou défaut de mesure. Décrivez la situation de départ avec des faits datés, puis une hypothèse simple : « valider la pièce témoin avant le lot pourrait éviter certaines reprises ». Préparez un test limité, un responsable, un indicateur compatible et une condition d’arrêt si sécurité ou qualité se dégrade. N’imposez pas un changement global sans retour des personnes concernées.",
            "Cycle pédagogique : préparer, essayer à petite échelle, vérifier les observations, puis décider de conserver, adapter ou abandonner. Comparaison fictive : 4 unités reprises sur 20 contrôlées avant le test, puis 2 sur 20 après, soit 20 % puis 10 %. La baisse est de 10 points de pourcentage, pas de 10 % au sens relatif ; elle ne prouve pas à elle seule que le test est la cause. Vérifiez complexité des lots, définition de reprise et autres changements. Un petit échantillon ne promet pas un résultat futur.",
            "Si le test aide et reste faisable, mettez à jour fiche, version et consigne avec les personnes concernées ; sinon expliquez pourquoi adapter ou arrêter. Vérifiez que l’amélioration n’a pas déplacé le problème vers une autre étape ni ajouté une charge excessive. Une revue régulière peut tenir en quelques questions : faits, écart, cause à confirmer, action, responsable et prochaine vérification. Le rythme se choisit selon l’activité, sans fréquence universelle imposée.",
            "Votre plan de 30 jours produit une carte, une fiche, un planning, un suivi de ressources, trois indicateurs et un test documenté. Vous pouvez tout faire avec le cas fictif si vous n’avez pas d’activité réelle accessible. Les notes ne deviennent ni un audit officiel ni une certification. Formalisation, financement, marketing et vente restent dans leurs formations ; l’objectif ici est une organisation quotidienne plus claire, sans promesse de performance.",
          ],
          takeaway:
            "Améliorer exige d’observer et décider, y compris d’abandonner un test qui n’aide pas ou crée un risque.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez trois lignes de risques fictifs avec alerte/prévention/réaction/responsable. Concevez un test de pièce témoin. Comparez 4 reprises/20 unités puis 2/20 : taux et baisse en points. Précisez une limite d’interprétation et une condition d’arrêt.",
        guide:
          "Corrigé : machine défectueuse → arrêter et faire vérifier par une personne compétente ; tissu insuffisant → vérifier disponible/réservé et replanifier ; fiche absente → récupérer la version de référence ou attendre. Test : valider la mesure avant lot, responsable et preuve. 4/20 = 20 %, 2/20 = 10 %, baisse 10 points ; causalité non prouvée si lots ou conditions diffèrent. Arrêt si tâche risquée, contrôle contourné ou qualité dégradée. Conserver/adapter/abandonner selon faits et faisabilité, puis mettre à jour la fiche si retenu.",
      },
      quiz: [],
    },
  ] satisfies AcademyModule[],
};
export const courseEightQuiz: QuizQuestion[] = [
  {
    id: "eight-q1",
    question: "Que doit montrer une carte d’activité utile ?",
    choices: [
      "Seulement les noms des personnes",
      "Entrées, résultats et dépendances du travail",
      "Un logiciel obligatoire",
    ],
    correct: 1,
    explanation:
      "La carte rend visible le fonctionnement et les passages entre activités, quel que soit l’outil.",
  },
  {
    id: "eight-q2",
    question:
      "Quatre tâches fictives de 90 minutes avec 300 minutes disponibles : quelle surcharge ?",
    choices: ["60 minutes à arbitrer", "Aucune", "360 minutes disponibles"],
    correct: 0,
    explanation:
      "Charge 4 × 90 = 360 minutes ; 360 − 300 = 60 minutes de surcharge, sans supprimer des pauses ni la qualité.",
  },
  {
    id: "eight-q3",
    question: "Une mesure nécessaire manque avant découpe. Que prévoit un bon processus ?",
    choices: [
      "Inventer la mesure",
      "Découper et masquer le doute",
      "Suspendre et demander la clarification prévue",
    ],
    correct: 2,
    explanation:
      "L’exception fait partie du processus ; aucune validation fictive ne doit remplacer l’entrée manquante.",
  },
  {
    id: "eight-q4",
    question: "Que contient une délégation claire ?",
    choices: [
      "Seulement « fais vite »",
      "Résultat, moyens, limites et contrôle",
      "Tous les mots de passe partagés",
    ],
    correct: 1,
    explanation:
      "La délégation définit l’autonomie et la preuve attendue avec compétences et accès autorisés.",
  },
  {
    id: "eight-q5",
    question: "Stock fictif 15 m, dont 5 m réservés : combien reste théoriquement disponible ?",
    choices: ["10 m à confronter à l’état réel", "20 m", "15 m sans tenir compte des réservations"],
    correct: 0,
    explanation:
      "Les réservations restent en stock physique mais réduisent le disponible : 15 − 5 = 10 m.",
  },
  {
    id: "eight-q6",
    question: "Comment vérifier une sauvegarde sans données sensibles ?",
    choices: [
      "Regarder le nom du dossier",
      "Supposer que la copie fonctionne",
      "Tester une restauration d’un exemple fictif",
    ],
    correct: 2,
    explanation:
      "La récupération testée apporte une preuve ; le seul nom « sauvegarde » n’en apporte pas.",
  },
  {
    id: "eight-q7",
    question:
      "Dix remises dues, neuf faites à temps, une toujours en attente : quel taux pédagogique ?",
    choices: [
      "100 % en oubliant l’attente",
      "90 % sur les dix dues",
      "Non mesurable car une attente existe",
    ],
    correct: 1,
    explanation:
      "9/10 = 90 %. La remise due non effectuée reste dans le dénominateur pour rendre le retard visible.",
  },
  {
    id: "eight-q8",
    question: "Comment lire un indicateur quand sa base est nulle ?",
    choices: ["Non calculable", "Parfait, donc 100 %", "Zéro automatiquement"],
    correct: 0,
    explanation:
      "Une division par zéro n’est pas définie ; indiquez l’absence d’observations au lieu de fabriquer un résultat.",
  },
  {
    id: "eight-q9",
    question: "Des reprises passent de 4/20 à 2/20 dans le cas fictif : quelle baisse ?",
    choices: [
      "10 % de baisse relative",
      "Une causalité garantie",
      "10 points de pourcentage, sans causalité prouvée",
    ],
    correct: 2,
    explanation:
      "20 % puis 10 % donnent une baisse de 10 points. Les conditions et petits effectifs limitent l’interprétation.",
  },
  {
    id: "eight-q10",
    question: "Que faire si un repli nécessite une tâche dangereuse sans compétence ?",
    choices: [
      "L’exécuter pour tenir le planning",
      "Suspendre la tâche et rechercher une aide compétente",
      "Contourner le contrôle",
    ],
    correct: 1,
    explanation:
      "La continuité ne justifie jamais de sacrifier sécurité, compétence ou autorisation.",
  },
];
export const operationsChecklistFields = [
  "Carte des activités : entrées, résultats et dépendances",
  "Charge, capacité utile et blocage observé",
  "Fiche de processus : étapes, contrôle, preuve et exception",
  "Responsabilités, validation et relais autorisé",
  "Planning réaliste, priorités, marges et coordination",
  "Délégation : moyens, limites et point de contrôle",
  "Stock théorique, physique, réservé et disponible",
  "Matériel critique, documents de référence et restauration testée",
  "Qualité et trois indicateurs : définition, source, période, base",
  "Risques, repli sûr et test d’amélioration documenté",
];
export const operationsThirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action:
      "Cartographier l’activité, observer une attente et comparer charge/capacité. Choisir un processus répété et écrire sa première fiche, avec contrôle et exception.",
  },
  {
    period: "Jours 8 à 14",
    action:
      "Clarifier responsabilités et relais autorisés ; construire un planning réalisable. Tester une délégation et un court point de coordination sans données privées.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Compter une ressource, distinguer réservé/disponible et examiner les écarts. Vérifier matériel et récupération d’un fichier fictif ; définir qualité et trois indicateurs cohérents.",
  },
  {
    period: "Jours 22 à 30",
    action:
      "Compléter trois risques et leurs réactions sûres. Tester une amélioration limitée, observer les faits puis conserver, adapter ou abandonner ; mettre à jour la fiche seulement si retenue. Sans données réelles, rester sur la simulation explicite.",
  },
];
export function operationsRate(numerator: number, denominator: number) {
  return denominator > 0 ? (numerator * 100) / denominator : null;
}
export function operationsStock(
  initial: number,
  received: number,
  consumed: number,
  unusable: number,
) {
  return initial + received - consumed - unusable;
}
export function operationsLoad(durations: readonly number[], capacity: number) {
  const load = durations.reduce((sum, value) => sum + value, 0);
  return { load, overload: Math.max(0, load - capacity) };
}
export function courseEightProgress(completed: string[]) {
  const lessons = courseEight.modules.flatMap((m) => m.lessons);
  const done = lessons.filter((l) => completed.includes(l.id)).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone: courseEight.modules.filter((m) => m.lessons.every((l) => completed.includes(l.id)))
      .length,
  };
}
export function courseEightResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseEightQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseEightPassPercent,
  };
}
