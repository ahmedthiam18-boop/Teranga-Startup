import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseSevenPassPercent = 70;
export const courseSeven = {
  number: 7,
  title: "Développer ses ventes, négocier et fidéliser ses clients",
  description:
    "Organisez vos échanges commerciaux, construisez une proposition claire, négociez sans pression et suivez vos clients avec des engagements réalistes et des indicateurs utiles.",
  audience:
    "Entrepreneurs sénégalais de petites entreprises, services, commerce, artisanat, activités rurales ou numériques qui ont une offre et souhaitent structurer leurs premières ventes ou mieux suivre leurs clients.",
  duration: "8 à 10 heures (durée indicative)",
  prerequisites:
    "Niveau intermédiaire. Une offre et une cible déjà précisées, avec vos capacités et limites connues. Les formations 3 à 6 sont recommandées : reprenez leurs conclusions sans refaire étude de marché, prévisionnel, financement ou production de contenus. Aucun carnet client ni vente préalable obligatoire ; utilisez des cas fictifs dans les exercices.",
  skills: [
    "Définir six étapes commerciales et une prochaine action par prospect",
    "Qualifier une demande et conduire une découverte avec cinq questions ouvertes",
    "Rédiger une proposition reliant besoin, bénéfice, preuve et conditions",
    "Traiter une objection et préparer une concession avec contrepartie acceptable",
    "Vérifier un devis, confirmer une commande et organiser son suivi",
    "Résoudre une réclamation et calculer trois indicateurs sur une période définie",
  ],
  modules: [
    {
      id: "vente-processus",
      title: "Organiser un processus commercial simple",
      lessons: [
        {
          id: "vente-etapes",
          title: "De la demande au suivi : rendre chaque étape observable",
          objective:
            "Définir six étapes et leurs critères de passage sans confondre intérêt et achat.",
          paragraphs: [
            "Reprenez l’offre, la cible et les limites de capacité déjà travaillées en formations 3 et 4. La formation 6 a organisé la visibilité et les demandes ; ici, vous travaillez la conversation et l’exécution d’une vente. Ne refaites ni enquête de marché ni calendrier de publications. Un processus simple est : contact attendu, qualification, découverte, proposition, décision/commande, livraison et suivi. Les étapes peuvent se chevaucher ; elles servent à savoir ce qui manque, pas à enfermer le client dans un scénario.",
            "Choisissez une preuve de passage : une demande exprimée ouvre la qualification ; un besoin reformulé et confirmé permet la proposition ; l’accord explicite sur offre et conditions permet la commande selon le circuit applicable. Un « intéressant », un devis envoyé ou une promesse vague n’est pas une vente confirmée. Distinguez commande, prestation livrée et paiement reçu : ces événements n’ont pas toujours la même date. Pour une réparation, un diagnostic peut précéder le devis ; pour une récolte, volume et disponibilité doivent être confirmés avant engagement.",
            "Cas fil rouge entièrement fictif : NATA VANNERIE, atelier pédagogique à Thiès, échange avec une boutique fictive souhaitant des paniers de rangement. Noms, demandes, quantités et valeurs de ce cours ne représentent aucune entreprise ni donnée de marché réelle. L’artisane note d’abord le besoin, vérifie sa capacité puis prépare une proposition. Une activité numérique fictive peut suivre les mêmes étapes pour une maintenance, avec périmètre et accès nécessaires à préciser. Aucun nombre de ventes ni délai de conclusion n’est garanti.",
          ],
          takeaway:
            "Une étape est franchie avec une information ou un accord vérifiable, jamais sur la seule impression du vendeur.",
          sources: [],
        },
        {
          id: "vente-priorites",
          title: "Tenir un suivi minimal et choisir la prochaine action",
          objective:
            "Construire un tableau commercial et prioriser les demandes selon besoin et capacité.",
          paragraphs: [
            "Un tableau sur papier ou dans un outil déjà disponible peut suffire : identifiant interne, besoin, étape, date du dernier échange, responsable, prochaine action, date convenue et motif de clôture. Dans les exercices, ne saisissez ni numéro, ni nom réel, ni document client. Pour une activité réelle, gardez seulement les données nécessaires, protégez leur accès et vérifiez le cadre applicable à leur conservation ; ce cours ne détermine pas vos obligations juridiques.",
            "Priorisez selon adéquation de l’offre, clarté du besoin, faisabilité et prochaine décision attendue, non selon apparence, quartier, genre ou jugement sur la richesse. Une demande rurale peut exiger de vérifier transport et calendrier de disponibilité ; une commande d’organisation peut impliquer plusieurs interlocuteurs. Ne les rejetez pas sur des stéréotypes. Classez : avancer, clarifier, différer avec accord ou clôturer. Un refus clair appelle clôture, pas une série de relances.",
            "Dans NATA VANNERIE, cas fictif, P01 attend une confirmation de dimensions : prochaine action envoyer une photo à l’échelle à la date convenue. P02 demande un volume supérieur à la capacité : vérifier un lot partiel ou refuser honnêtement. P03 a décliné : clôturer, sans contourner par un autre canal. Prévoir un moment de revue adapté à votre activité aide à éviter les devis oubliés, mais aucune fréquence universelle ni outil payant n’est requis.",
          ],
          takeaway:
            "Tout prospect actif a une prochaine action utile et un responsable ; un refus n’est pas un obstacle à contourner.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Dessinez les six étapes pour votre activité fictive. Créez trois lignes P01–P03 avec besoin, preuve de l’étape, prochaine action et décision avancer/clarifier/clôturer. N’inscrivez aucune coordonnée réelle.",
        guide:
          "Corrigé indicatif NATA VANNERIE : P01 dimensions à confirmer → découverte → demander l’usage et envoyer la photo convenue ; P02 volume impossible → qualification → proposer seulement une capacité vérifiée ; P03 refus explicite → clôture → aucune relance commerciale. Le devis envoyé reste une proposition, pas une commande. Une bonne réponse distingue aussi livraison et paiement.",
      },
      quiz: [],
    },
    {
      id: "vente-decouverte",
      title: "Qualifier et découvrir le besoin sans présumer",
      lessons: [
        {
          id: "vente-qualification",
          title: "Qualifier une demande avec respect",
          objective:
            "Vérifier adéquation, faisabilité, décision et ressources sans collecte excessive.",
          paragraphs: [
            "Qualifier signifie vérifier si une conversation commerciale peut être utile aux deux parties. Demandez usage recherché, quantité ou périmètre, zone de service, échéance souhaitée et manière de décider. Le client peut ne pas connaître son budget : proposez une fourchette issue de votre offre réelle si vous en disposez, ou expliquez ce qu’il faut préciser avant chiffrage. Un budget non communiqué n’autorise pas à inventer une capacité de paiement ni à exiger des informations sensibles.",
            "Distinguez demandeur, utilisateur, valideur et payeur lorsque plusieurs personnes interviennent. Demandez simplement : « Qui doit confirmer cette proposition et sur quels critères ? » Une boutique peut vouloir voir un échantillon avant décision ; un service numérique peut nécessiter l’accord d’un responsable sur le périmètre. Ne réclamez pas de codes d’accès ou de pièce d’identité pour une simple qualification. Ne promettez pas une solution avant de vérifier capacité, qualité attendue et conditions.",
            "Dans le cas fictif, la boutique souhaite des paniers empilables mais n’a pas encore validé les dimensions. NATA VANNERIE peut avancer sur la découverte, pas annoncer une commande acquise. Pour une petite activité agricole fictive, confirmez disponibilité réelle et lieu de remise plutôt qu’une livraison supposée. Si la demande ne correspond pas, expliquez la limite sans rabaisser la personne et n’inventez pas un partenaire de remplacement.",
          ],
          takeaway:
            "Qualifiez le besoin et le circuit de décision, pas la personne sur des suppositions.",
          sources: [],
        },
        {
          id: "vente-ecoute",
          title: "Poser des questions ouvertes et reformuler",
          objective: "Préparer cinq questions et obtenir confirmation d’une synthèse du besoin.",
          paragraphs: [
            "Commencez avec une permission : « Puis-je vous poser quelques questions pour proposer quelque chose d’adapté ? » Posez une question à la fois. Cinq questions possibles : à quoi servira le produit ? qu’est-ce qui pose problème aujourd’hui ? qu’est-ce qui est indispensable ? quelles contraintes de quantité, lieu et date faut-il respecter ? comment choisirez-vous et confirmerez-vous ? Écoutez avant d’argumenter et distinguez souhait, exigence et point encore inconnu.",
            "Reformulez dans les mots du client : « Vous cherchez des paniers qui se rangent dans cette étagère, avec une finition facile à entretenir ; la taille compte davantage que la couleur. Ai-je bien compris ? » C’est un exemple fictif, pas une affirmation sur une vraie clientèle. Faites confirmer les compromis acceptables. Choisissez la langue que les interlocuteurs comprennent réellement, français, wolof ou autre selon le contexte ; ne supposez ni langue ni niveau de lecture. Un résumé écrit simple, un croquis ou une démonstration peut aider, avec accord.",
            "Une découverte utile produit une fiche courte : besoin confirmé, critères prioritaires, contraintes, inconnues et prochaine étape convenue. Pour un service, demandez quel livrable permettra de dire que le travail est accepté ; pour un commerce, vérifiez usage et taille ; pour un artisan, vérifiez personnalisation possible. Ne transformez pas une hésitation en obligation d’achat. Si la personne ne veut pas poursuivre, remerciez-la et arrêtez la conversation commerciale.",
          ],
          takeaway:
            "La meilleure synthèse est celle que le client peut confirmer ou corriger avant la proposition.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Jouez vendeur et client avec une demande fictive de paniers ou de service. Rédigez cinq questions ouvertes, une synthèse et deux informations manquantes. Décidez si vous pouvez chiffrer ou devez d’abord clarifier.",
        guide:
          "Corrigé indicatif : questions sur usage, difficulté actuelle, critère indispensable, lieu/date/volume et décision. Synthèse : paniers pour une étagère, dimensions prioritaires, finition à montrer ; dimensions exactes et validation de l’échantillon restent inconnues. Clarifier avant devis définitif. « Quel budget avez-vous ? » seul ne remplace pas la découverte ; une question orientée « vous voulez le plus cher ? » n’est pas une écoute ouverte.",
      },
      quiz: [],
    },
    {
      id: "vente-proposition",
      title: "Construire une proposition et un argumentaire crédibles",
      lessons: [
        {
          id: "vente-offre",
          title: "Relier besoin, bénéfice, preuve et conditions",
          objective: "Rédiger une offre en quatre parties sans promesse non vérifiée.",
          paragraphs: [
            "À partir du besoin confirmé, présentez la solution précise, son bénéfice pour l’usage, une preuve disponible et ses conditions. Une caractéristique décrit le produit ; un bénéfice explique ce qu’elle permet pour ce client. « Dimensions compatibles avec votre étagère » est un bénéfice à vérifier avec mesure ; « le meilleur panier du Sénégal » n’est pas une preuve. Échantillon, démonstration et description exacte valent mieux qu’une réputation inventée.",
            "Cas fictif : NATA VANNERIE propose un modèle de panier dont les dimensions seront validées sur échantillon, indique le nombre envisagé, la finition et le lieu de remise convenus. Elle montre un panier témoin et précise que la fabrication commencera après confirmation des conditions retenues. Si une personnalisation est impossible, elle le dit. Pour un service numérique, écrivez ce qui sera livré, ce qui n’est pas inclus, les informations nécessaires et la manière de vérifier le livrable.",
            "Présentez le prix réel et sa base, les frais éventuels, modalités de paiement proposées, calendrier réalisable, validité de la proposition et limites pertinentes. Ici, aucune taxe, mention obligatoire, garantie légale ou délai officiel n’est inventé : les exigences applicables à votre transaction sont à vérifier auprès du service compétent ou d’un professionnel. Les valeurs UM des exercices sont fictives ; elles ne recommandent pas un tarif sénégalais.",
          ],
          takeaway:
            "Une proposition utile répond au besoin confirmé avec une preuve et des limites explicites.",
          sources: [],
        },
        {
          id: "vente-argumentaire",
          title: "Présenter, démontrer et vérifier la compréhension",
          objective: "Préparer un argumentaire court et une question de validation.",
          paragraphs: [
            "Ouvrez par la synthèse du besoin, puis montrez un ou deux bénéfices prioritaires avec leur preuve. Demandez : « Cela répond-il à votre usage ? Que faut-il encore préciser ? » Ne récitez pas toutes les caractéristiques. Une démonstration doit montrer le produit réel et ses limites, pas masquer un défaut. Pour une activité rurale, expliquez préparation et remise selon les conditions connues ; pour un service, montrez un exemple autorisé ou fictif, jamais les données privées d’un autre client.",
            "Argumentaire fictif : « Vous avez besoin de rangement compatible avec cette étagère. Voici l’échantillon à mesurer ensemble et la finition proposée. La quantité et la date seront confirmées après vérification de notre capacité. Souhaitez-vous valider les dimensions avant le devis ? » L’argumentaire ne force pas la conclusion. Une preuve encore absente doit être notée à produire, pas remplacée par un faux avis ou une certification non détenue.",
            "Adaptez format et langue aux préférences exprimées : courte explication orale, devis lisible, croquis ou message récapitulatif. Ne cachez pas les conditions dans un long audio difficile à retrouver. Si plusieurs personnes décident, proposez un résumé qu’elles peuvent examiner avec accord. Terminez par une prochaine étape précise, sans fausse rareté, compte à rebours inventé ou pression liée à la relation familiale ou communautaire.",
          ],
          takeaway: "Argumenter consiste à rendre la décision éclairée, pas à empêcher un refus.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Rédigez une proposition fictive : besoin, solution, deux bénéfices, preuves, inclus/exclus, conditions à préciser et prochaine étape. Présentez-la en quelques phrases puis ajoutez une question de compréhension.",
        guide:
          "Corrigé indicatif : dimensions compatibles → échantillon mesuré ; finition souhaitée → panier témoin. Quantité, prix, remise et date à confirmer selon capacité. Personnalisation non incluse si impossible. Question : « Le modèle répond-il à votre usage et quelle condition reste à préciser ? » Ne pas affirmer une livraison garantie ou inventer un témoignage. Une preuve à produire reste explicitement manquante.",
      },
      quiz: [],
    },
    {
      id: "vente-negociation",
      title: "Traiter les objections et négocier de façon éthique",
      lessons: [
        {
          id: "vente-objections",
          title: "Comprendre l’objection avant de répondre",
          objective: "Traiter une objection par écoute, clarification, réponse et vérification.",
          paragraphs: [
            "Une objection peut exprimer manque d’information, contrainte réelle, doute ou refus. Ne la traitez pas automatiquement comme une technique à vaincre. Écoutez sans couper, reformulez, demandez une précision puis répondez sur les faits. « Trop cher » peut signifier budget insuffisant, comparaison d’un autre périmètre ou bénéfice mal compris. Demandez ce qui est comparé plutôt que critiquer le concurrent ou baisser immédiatement le prix.",
            "Exemple fictif : la boutique dit « un autre modèle coûte moins ». NATA VANNERIE demande dimensions, finition et conditions comparées, explique son périmètre et propose un modèle plus simple seulement s’il est réellement réalisable. Si le prix reste incompatible, elle accepte de ne pas vendre. À « j’ai peur de la qualité », elle montre un échantillon ; à « je dois réfléchir », elle demande si une information manque puis laisse le temps de décider.",
            "Une réponse utile termine par « Cela clarifie-t-il votre question ? » ou une prochaine étape autorisée. N’inventez pas une garantie, un rabais exceptionnel ou une échéance pour fermer la discussion. Une réclamation passée peut justifier une preuve supplémentaire, pas un dénigrement du client. Un « non, ne me recontactez pas » met fin aux relances commerciales. Ne multipliez pas les canaux pour contourner ce refus.",
          ],
          takeaway:
            "Clarifiez la raison avant de répondre ; certaines objections conduisent honnêtement à ne pas vendre.",
          sources: [],
        },
        {
          id: "vente-concessions",
          title: "Préparer limites, options et contreparties acceptables",
          objective:
            "Définir une limite de négociation et une concession conditionnelle sans manipulation.",
          paragraphs: [
            "Avant l’échange, reprenez vos coûts et limites de formation 4 sans refaire le prévisionnel. Notez ce qui est négociable : quantité, finition, remise, calendrier ou périmètre ; notez aussi ce qui ne doit pas être sacrifié : sécurité, qualité promise, droits des personnes et capacité réelle. Préparez une option de repli et le cas où vous refuserez. Une limite choisie n’est pas une règle de prix officielle ni un conseil financier personnalisé.",
            "Illustration entièrement fictive en unités monétaires UM : un panier proposé à 5 000 UM a un coût variable supposé de 3 000 UM. Sa contribution avant charges fixes est de 2 000 UM. Une baisse de 500 UM la réduit à 1 500 UM, soit 25 % de contribution en moins, non 25 % de prix en moins ; le prix baisse de 10 %. Ces calculs n’établissent pas la rentabilité totale. La remise ne se décide donc pas uniquement parce qu’elle paraît petite.",
            "Formulez une option conditionnelle claire : « Si vous retenez la finition simple et la remise au lieu convenu, je peux proposer cette autre offre, sous réserve de capacité confirmée. » La contrepartie doit être réelle, comprise et librement acceptée. Ne cachez pas une baisse de qualité derrière le même nom de produit ; ne demandez pas un faux avis, une donnée privée ou un service personnel en échange. Résumez toute modification et faites confirmer avant engagement. Si aucun accord soutenable n’existe, refusez poliment.",
          ],
          takeaway:
            "Une concession change l’accord en transparence ; savoir refuser protège aussi la relation.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Traitez l’objection fictive « trop cher » en quatre étapes. Avec prix 5 000 UM, coût variable 3 000 UM et baisse 500 UM, calculez contributions avant/après et leur variation. Proposez une alternative conditionnelle et votre motif de refus.",
        guide:
          "Corrigé : écouter → préciser l’offre comparée → expliquer périmètre/preuve ou alternative → vérifier la compréhension. Contributions fictives : 2 000 puis 1 500 UM ; perte 500/2 000 = 25 %, baisse du prix 500/5 000 = 10 %. Charges fixes non déduites. Alternative : finition simple et remise convenue à confirmer, pas même produit dégradé en secret. Refuser si capacité ou qualité ne peut être tenue, sans pression ni fausse urgence.",
      },
      quiz: [],
    },
    {
      id: "vente-commande",
      title: "Sécuriser la commande et tenir les engagements",
      lessons: [
        {
          id: "vente-devis",
          title: "Vérifier devis, accord et confirmation de commande",
          objective: "Contrôler une proposition et distinguer envoi, acceptation et confirmation.",
          paragraphs: [
            "Un devis rend la proposition lisible ; son envoi ne suffit pas à prouver l’accord. Comme repère pédagogique, indiquez référence/version, offre et quantité ou périmètre, prix et base de calcul, frais éventuels, conditions de paiement, lieu/date proposés, validité et conditions à confirmer. Vérifiez les exigences juridiques, fiscales et sectorielles réellement applicables auprès du service compétent ou d’un professionnel : cette liste n’est pas un modèle légal complet ni une règle sur la forme d’acceptation.",
            "Avant confirmation, vérifiez que les interlocuteurs parlent de la même version et ont compris inclus/exclus, quantité, total et engagements. Recherchez l’accord explicite dans le circuit applicable ; ne présentez pas un silence ou un message ambigu comme une acceptation. Pour un achat par une organisation, demandez quelles validations et pièces sont requises sans inventer une procédure universelle. Un acompte éventuel relève des conditions convenues et du cadre à vérifier, pas d’un pourcentage obligatoire annoncé ici.",
            "Cas fictif : dix paniers à 5 000 UM donnent un total produits de 50 000 UM, avant tout poste non défini. Si le client demande ensuite une personnalisation, l’offre initiale ne couvre pas automatiquement ce changement. Vérifiez faisabilité, présentez une nouvelle version et faites confirmer les conditions. Contrôlez un paiement reçu par votre propre canal fiable ; une capture envoyée par un tiers ne suffit pas à établir l’encaissement. Aucun paiement n’est demandé ni effectué dans ce cours.",
          ],
          takeaway:
            "Une commande repose sur une offre et des conditions comprises et confirmées, pas sur un devis simplement envoyé.",
          sources: [],
        },
        {
          id: "vente-suivi-livraison",
          title: "Conclure sans pression, livrer et suivre le paiement",
          objective:
            "Préparer un récapitulatif de commande et un suivi séparant livraison et encaissement.",
          paragraphs: [
            "Pour conclure, posez une question claire : « Souhaitez-vous confirmer cette offre ou manque-t-il une information ? » Respectez un non ou une décision différée. Après accord conforme au circuit applicable, récapitulez offre/version, responsable, prochaine étape et modalités retenues. Ne lancez pas une fabrication personnalisée sur un « peut-être » ni sur une date que vous savez impossible. Les relations de confiance n’éliminent pas l’utilité d’une trace compréhensible et partagée.",
            "Préparez l’exécution : disponibilité des intrants, contrôle qualité, quantité, lieu de remise, personne responsable et preuve de réception appropriée. Pour un service numérique, vérifiez le livrable convenu et l’acceptation sans conserver des accès plus longtemps que nécessaire. Pour un produit rural, confirmez état et transport réellement possibles. Si un retard apparaît, informez le client dès que vous avez des faits et proposez une nouvelle étape réaliste à confirmer, sans fabriquer une explication.",
            "Tenez séparément montant de commande confirmé, éléments livrés, échéance convenue, encaissements vérifiés et reste à régler. Un paiement mobile ou autre doit être contrôlé par le vendeur sur son canal fiable, sans demander le code secret du client. Relancez une échéance sur les faits et selon les conditions applicables, sans humiliation publique ni menace. Pour NATA VANNERIE, cas fictif, la remise des paniers et la confirmation de paiement sont deux événements à documenter. Un litige appelle clarification et, si nécessaire, un conseil compétent.",
          ],
          takeaway:
            "Conclure engage à exécuter ; suivre la livraison et le paiement évite de confondre commande et argent reçu.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Contrôlez un devis fictif de dix paniers à 5 000 UM : total produits, inclus/exclus, frais à préciser, version, accord et capacité. Rédigez une confirmation puis un message si la date ne peut plus être tenue. Séparez livraison et paiement.",
        guide:
          "Corrigé : total produits 50 000 UM, sans inventer frais ni taxes. Vérifier version, finition, quantité, conditions et accord explicite ; nouvelle personnalisation → offre modifiée à confirmer. Confirmation : résumer ce qui est accepté et la prochaine étape réelle. Retard : exposer le fait, proposer une date faisable à valider et respecter les options applicables, sans prétendre une garantie universelle. Livraison reçue et paiement réellement vérifié ont deux cases distinctes.",
      },
      quiz: [],
    },
    {
      id: "vente-relation",
      title: "Traiter les réclamations, fidéliser et mesurer",
      lessons: [
        {
          id: "vente-fidelisation",
          title: "Résoudre une réclamation et demander une recommandation avec accord",
          objective: "Rédiger une réponse factuelle et un suivi client proportionné.",
          paragraphs: [
            "Accueillez une réclamation sans contester immédiatement : écoutez, reformulez problème et attente, recueillez seulement les faits nécessaires puis vérifiez l’accord initial. En public, reconnaissez le sujet et proposez un échange privé sans exposer nom, numéro ou commande. Exemple fictif : « Vous signalez une dimension différente de celle confirmée. Vérifions ensemble la mesure et la version retenue pour proposer une solution adaptée. » N’accusez pas et ne demandez pas au client de publier ses documents.",
            "Vérifiez la cause, proposez une solution réalisable selon l’engagement et les droits applicables, faites confirmer puis vérifiez sa mise en œuvre. Correction, échange ou autre réponse ne sont pas des options automatiquement dues ou exclues par ce cours : faites vérifier les règles de votre transaction, surtout en cas de litige. Notez une cause opérationnelle et une prévention, par exemple mesure validée avant fabrication. Une réclamation résolue est un apprentissage, pas une garantie que le client rachètera.",
            "Fidéliser commence par une prestation conforme et un suivi utile : entretien du panier, vérification de l’usage ou rappel d’une étape de service attendue. Les promotions demandent un accord approprié et une possibilité d’arrêt ; ne transformez pas une commande en abonnement forcé. Vous pouvez demander une recommandation de façon facultative. Laissez le client transmettre lui-même votre contact au lieu de vous donner le numéro d’un tiers sans accord. Avis ou photo ne sont publiés qu’avec autorisation spécifique, sans déformation ni faux témoignage. Aucune remise ou récompense n’est obligatoire.",
          ],
          takeaway:
            "Une relation durable repose sur l’exécution et le respect ; une réclamation ou recommandation ne justifie jamais l’exposition des personnes.",
          sources: [],
        },
        {
          id: "vente-indicateurs",
          title: "Lire les indicateurs de vente et choisir une amélioration",
          objective:
            "Calculer transformation, panier moyen et réachat avec période et dénominateurs.",
          paragraphs: [
            "Définissez une période et les événements comptés. Convention pédagogique : transformation des propositions = propositions acceptées ÷ propositions ayant une décision connue × 100. Excluez celles encore en attente de cette base et comptez les refus ; ne confondez pas avec transformation de tous les prospects. Panier moyen de commande = total des commandes confirmées ÷ nombre de ces commandes, sur une base de prix cohérente. Ce total n’est ni bénéfice ni forcément encaissement. Réachat = clients de la cohorte retenue ayant commandé de nouveau sur la période ÷ clients de cette cohorte × 100, sans les compter deux fois.",
            "Jeu de données entièrement fictif : 12 propositions, dont 8 décidées et 4 encore en attente ; 4 acceptées parmi les 8 donnent 50 % de transformation des décisions connues, pas 50 % de toutes les demandes. Quatre commandes confirmées totalisent 80 000 UM : panier moyen de 20 000 UM. Dans une cohorte distincte de 10 clients observés sur la période choisie, 3 rachètent : 30 %. Les cohortes sont des groupes de suivi pédagogiques, pas une statistique sénégalaise ni un objectif recommandé. Si le dénominateur est nul, le ratio est non calculable.",
            "Suivez aussi temps entre proposition et décision connue, motifs de refus explicitement donnés, retards, réclamations et paiements vérifiés. Une durée moyenne exige des dates fiables sur les mêmes événements ; une origine client inconnue doit rester inconnue. Les petits nombres ne prouvent pas une tendance. Si beaucoup de devis restent en attente, vérifiez compréhension et prochaine étape autorisée ; si les réclamations portent sur les dimensions, améliorez validation et contrôle avant livraison plutôt que multiplier les promotions.",
            "Sur votre plan de 30 jours, choisissez une seule amélioration, un responsable et une preuve à observer. Comparez des périodes et définitions compatibles, notez ce qui a changé et les limites. Vous pouvez décider de réduire les engagements pour mieux livrer. Aucun taux de conversion, chiffre d’affaires ou fidélité n’est garanti ; les ratios orientent des questions, pas un verdict sur un entrepreneur.",
          ],
          takeaway:
            "Un indicateur se lit avec période, population et limites ; il sert une décision concrète, pas une promesse.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Rédigez une réponse à la réclamation fictive sur les dimensions et une demande facultative de recommandation. Calculez transformation (4 acceptées/8 décidées, 4 en attente), panier (80 000 UM/4 commandes) et réachat (3/10 clients). Choisissez une amélioration et le cas où le ratio est non calculable.",
        guide:
          "Corrigé : reconnaître le problème, vérifier dimensions et accord en privé, proposer puis confirmer une solution réellement applicable ; améliorer validation sur échantillon. Recommandation : « Si vous le souhaitez, vous pouvez transmettre notre contact ; aucune obligation. » Ratios fictifs : 50 %, 20 000 UM par commande et 30 %. Quatre propositions en attente ne sont ni refus ni acceptations. Base nulle → non calculable. Une action de contrôle des dimensions répond à la cause observée sans garantir réachat ou ventes.",
      },
      quiz: [],
    },
  ] satisfies AcademyModule[],
};

export const courseSevenQuiz: QuizQuestion[] = [
  {
    id: "seven-q1",
    question: "Un devis envoyé correspond-il à une commande confirmée ?",
    choices: [
      "Oui automatiquement",
      "Non, un accord explicite sur les conditions reste à vérifier",
      "Oui si le client ne répond pas",
    ],
    correct: 1,
    explanation:
      "Envoi et accord sont distincts ; le silence ne devient pas une confirmation commerciale dans ce processus.",
  },
  {
    id: "seven-q2",
    question: "Que faut-il qualifier en priorité ?",
    choices: [
      "Besoin, faisabilité et circuit de décision",
      "Richesse supposée du client",
      "Nombre de contacts privés à récupérer",
    ],
    correct: 0,
    explanation:
      "La qualification vérifie l’adéquation de l’offre sans stéréotype ni collecte excessive.",
  },
  {
    id: "seven-q3",
    question: "Quelle question aide une découverte ouverte ?",
    choices: [
      "Vous voulez le modèle le plus cher ?",
      "Vous allez acheter maintenant ?",
      "À quel usage destinez-vous ce produit ?",
    ],
    correct: 2,
    explanation:
      "Une question ouverte révèle l’usage ; une reformulation confirmée précède la proposition.",
  },
  {
    id: "seven-q4",
    question: "Quel argumentaire est crédible ?",
    choices: [
      "Une supériorité nationale sans preuve",
      "Un bénéfice adapté, une preuve et des conditions claires",
      "Une fausse urgence",
    ],
    correct: 1,
    explanation: "Les faits et limites permettent une décision éclairée sans manipulation.",
  },
  {
    id: "seven-q5",
    question: "Face à « trop cher », quelle première réponse convient ?",
    choices: [
      "Clarifier ce qui est comparé et la contrainte",
      "Dénigrer le concurrent",
      "Baisser immédiatement sans examiner ses limites",
    ],
    correct: 0,
    explanation:
      "Le prix peut masquer une différence de périmètre, un doute ou une contrainte ; écoutez avant de négocier.",
  },
  {
    id: "seven-q6",
    question:
      "Prix fictif 5 000 UM, coût variable 3 000 UM, remise 500 UM : quelle contribution après remise ?",
    choices: ["2 000 UM", "4 500 UM", "1 500 UM avant charges fixes"],
    correct: 2,
    explanation:
      "4 500 − 3 000 = 1 500 UM ; ce n’est pas le bénéfice total. La contribution initiale de 2 000 UM baisse de 25 %.",
  },
  {
    id: "seven-q7",
    question: "Le client demande une personnalisation après le devis. Que faire ?",
    choices: [
      "La promettre sans vérifier",
      "Vérifier capacité, modifier l’offre et faire confirmer les conditions",
      "Changer discrètement le produit",
    ],
    correct: 1,
    explanation: "Un changement doit être faisable, transparent et compris avant l’engagement.",
  },
  {
    id: "seven-q8",
    question: "Comment répondre à une réclamation publique ?",
    choices: [
      "Reconnaître le sujet et vérifier les faits en privé sans exposer le client",
      "Publier son numéro",
      "Promettre toute solution sans vérifier",
    ],
    correct: 0,
    explanation:
      "La réponse protège les données, vérifie l’accord et organise une solution réalisable selon les règles applicables.",
  },
  {
    id: "seven-q9",
    question:
      "Quatre propositions acceptées sur huit décidées, quatre encore en attente : quel taux pédagogique de transformation des décisions connues ?",
    choices: [
      "100 %",
      "33 % en comptant les attentes comme refus",
      "50 % sur la base des huit décidées",
    ],
    correct: 2,
    explanation:
      "4 ÷ 8 × 100 = 50 %. La base annoncée exclut les attentes et ne décrit pas tous les prospects.",
  },
  {
    id: "seven-q10",
    question: "Comment demander une recommandation de façon respectueuse ?",
    choices: [
      "Exiger les numéros des proches",
      "Inviter facultativement le client à transmettre votre contact",
      "Conditionner le service à un faux avis",
    ],
    correct: 1,
    explanation:
      "Le client peut refuser ; un tiers doit pouvoir décider lui-même de vous contacter, sans transfert imposé de coordonnées.",
  },
];

export const salesChecklistFields = [
  "Offre, cible et capacité reprises sans refaire les formations précédentes",
  "Étapes commerciales et preuve de passage pour chaque étape",
  "Qualification : besoin, faisabilité et circuit de décision",
  "Cinq questions ouvertes et synthèse confirmée",
  "Proposition : bénéfices, preuves, inclus/exclus et conditions",
  "Objections, limites de négociation et options conditionnelles",
  "Devis/version, accord et exigences applicables à vérifier",
  "Commande, contrôle qualité, remise et paiement suivis séparément",
  "Réclamation : faits, solution, confirmation et prévention",
  "Suivi consenti, recommandation facultative et indicateurs définis",
];
export const salesThirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action:
      "Reprendre offre et capacité ; définir les six étapes et le suivi minimal. Préparer cinq questions de découverte et simuler une qualification sans données privées.",
  },
  {
    period: "Jours 8 à 14",
    action:
      "Rédiger une proposition avec preuve et limites ; jouer deux objections et une négociation. Vérifier contribution, options et motif de refus sans engagement impossible.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Contrôler devis, version et accord ; organiser exécution, qualité et paiement. Tester une confirmation et une réponse à un retard ou une réclamation sur un cas fictif, ou un échange réel autorisé.",
  },
  {
    period: "Jours 22 à 30",
    action:
      "Organiser un suivi utile et consenti ; proposer une recommandation facultative. Relire les indicateurs documentés, choisir une amélioration et sa preuve ; sans données réelles disponibles, rester sur la simulation explicitement fictive.",
  },
];
export function salesRate(numerator: number, denominator: number) {
  return denominator > 0 ? (numerator * 100) / denominator : null;
}
export function salesAverage(total: number, orders: number) {
  return orders > 0 ? total / orders : null;
}
export function salesContribution(price: number, variableCost: number) {
  return price - variableCost;
}
export function courseSevenProgress(completed: string[]) {
  const lessons = courseSeven.modules.flatMap((module) => module.lessons);
  const done = lessons.filter((lesson) => completed.includes(lesson.id)).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone: courseSeven.modules.filter((module) =>
      module.lessons.every((lesson) => completed.includes(lesson.id)),
    ).length,
  };
}
export function courseSevenResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseSevenQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseSevenPassPercent,
  };
}
