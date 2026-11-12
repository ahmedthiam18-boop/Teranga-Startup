import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseTenPassPercent = 70;
export const courseTen = {
  number: 10,
  title: "Développer son entreprise : stratégie de croissance, partenariats et nouveaux marchés",
  description:
    "Choisissez une croissance compatible avec vos moyens, testez un nouvel axe à petite échelle et cadrez les partenariats pour préserver qualité, trésorerie et expérience client avant d’élargir votre activité.",
  audience:
    "Entrepreneurs sénégalais et responsables de TPE/PME de commerce, artisanat, services, activités rurales ou numériques, disposant d’une activité existante ou d’un cas documenté à simuler.",
  duration: "10 à 12 heures (durée indicative)",
  prerequisites:
    "Niveau intermédiaire/avancé. Formations 1 à 9 recommandées : reprenez votre proposition de valeur, vos preuves de marché, moyens financiers, engagements clients, capacité et compétences sans refaire leurs cours. Aucun partenariat réel ni financement requis ; un carnet et le cas fictif suffisent. Les vérifications juridiques, sectorielles et territoriales restent distinctes.",
  skills: [
    "Construire un diagnostic de préparation avec preuves, limites et inconnues",
    "Comparer trois axes et sélectionner une hypothèse de croissance différenciée",
    "Choisir entre développement interne et partenariat avec une solution de repli",
    "Rédiger un cadre de partenariat avec contributions, décisions, suivi et sortie à confirmer",
    "Préparer un pilote de nouveau segment, territoire ou canal avec garde-fous de capacité et de trésorerie",
    "Définir une feuille de route sur 30 jours, des indicateurs et une décision poursuivre, adapter ou arrêter",
  ],
  modules: [
    {
      id: "croissance-diagnostic",
      title: "Évaluer la préparation à croître",
      lessons: [
        {
          id: "croissance-preparation",
          title: "Vérifier la solidité de l’activité avant de l’élargir",
          objective:
            "Établir un diagnostic fondé sur cinq dimensions et distinguer fait, hypothèse et inconnue.",
          paragraphs: [
            "La croissance n’est pas seulement vendre davantage : elle peut élargir l’usage d’une offre, un canal, un territoire ou la capacité de servir. Avant de l’envisager, reprenez les preuves déjà recueillies : valeur utile pour les clients, résultats économiques, tenue des engagements, capacité opérationnelle et compétences. Pour chaque dimension, notez preuve datée, limite et question ouverte. Ce diagnostic pédagogique ne calcule aucun score d’éligibilité ni ne garantit une réussite. Une activité fragile ne devient pas plus solide parce qu’elle change de taille.",
            "Séparez demande ponctuelle et besoin récurrent, chiffre d’affaires et encaissement, capacité annoncée et capacité vérifiée. Une commande importante peut masquer des reprises, un transport incertain ou une trésorerie immobilisée. Dans un commerce, une nouvelle zone peut accroître les demandes sans améliorer la disponibilité ; dans un service numérique, un nouveau contrat peut dépendre d’une seule compétence. Une activité rurale doit tenir compte des conditions observées de matière, stockage et acheminement sans supposer une règle sectorielle. Vous réutilisez les travaux antérieurs, pas une nouvelle étude complète.",
            "Cas fil rouge entièrement fictif : SUNU PANIER, petite entreprise pédagogique d’accessoires tressés à Saint-Louis, envisage de servir un canal de boutiques dans une autre ville sénégalaise. Entreprise, personnes, lieux de vente et chiffres de simulation sont inventés ; aucune boutique réelle ni partenariat existant n’est présenté. L’équipe constate une offre appréciée dans ses exercices mais un conditionnement encore irrégulier. Elle note ce point comme limite avant d’imaginer une expansion. Vous pouvez produire le diagnostic sans contacter personne et sans données privées.",
          ],
          takeaway:
            "Une préparation crédible relie croissance envisagée et preuves de solidité, avec les limites toujours visibles.",
          sources: [],
        },
        {
          id: "croissance-conditions",
          title: "Définir les conditions de départ et les garde-fous",
          objective:
            "Écrire trois conditions de départ, une limite de ressources et deux motifs de suspension.",
          paragraphs: [
            "Distinguez ce qui doit être résolu avant le test de ce qui peut être appris pendant un pilote limité. Une condition de départ est vérifiable : conditionnement validé sur un exemple, responsable disponible ou ressource effectivement confirmée. Une hypothèse à tester pourrait être l’intérêt pour un format d’offre déjà défini. Ne lancez pas une activité risquée, un engagement juridique ambigu ou une opération sans autorisation en les appelant apprentissage. Pour toute exigence contractuelle, sectorielle ou territoriale, obtenir une confirmation adaptée avant de s’engager.",
            "Fixez un périmètre et une limite décidés selon vos moyens : offre concernée, canal, durée choisie, charge maximale et dépenses que vous pouvez réellement assumer. Ces limites sont des conventions pédagogiques, pas un budget conseillé. Dans SUNU PANIER, fictif, l’équipe choisit de tester le conditionnement et un passage de relais sur un petit lot simulé, sans promettre un lancement national. La demande estimée ne remplace ni commande confirmée ni capacité disponible ; les inconnues restent dans le registre.",
            "Définissez les signaux de suspension avant de commencer : risque pour les personnes, qualité non maîtrisée, dépenses au-delà de la limite, retard incompatible avec les engagements existants ou accès non autorisé. Précisez qui peut arrêter, qui informe et ce qu’il faut vérifier avant une reprise. Un garde-fou ne consiste pas à poursuivre coûte que coûte jusqu’à la fin des trente jours. Décider de différer la croissance peut être cohérent si le socle ou les confirmations nécessaires manquent, sans jugement d’échec entrepreneurial.",
          ],
          takeaway:
            "Un test de croissance n’autorise pas à contourner sécurité, qualité, droits ou capacité ; ses conditions d’arrêt sont décidées à l’avance.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Pour SUNU PANIER fictif, préparez cinq dimensions de diagnostic avec preuve/limite/inconnue. Le conditionnement varie : proposez trois conditions avant pilote, une limite de ressources et deux signaux d’arrêt, sans donnée réelle ni obligation inventée.",
        guide:
          "Corrigé indicatif : valeur, économie/encaissement, engagements, capacité, compétences ; les preuves proviennent de la simulation, pas du marché réel. Conditions : exemple de conditionnement contrôlé, référent disponible, moyens confirmés. Limite choisie compatible avec la simulation, sans montant recommandé. Arrêt si qualité non maîtrisée ou engagement existant mis en risque ; suspendre aussi tout danger ou accès non autorisé. Ce qui n’est pas vérifié reste explicitement inconnu.",
      },
      quiz: [],
    },
    {
      id: "croissance-axe",
      title: "Choisir un axe et protéger la différenciation",
      lessons: [
        {
          id: "croissance-options",
          title: "Comparer les axes sans tout lancer en même temps",
          objective:
            "Comparer trois options par valeur, effort, dépendance et réversibilité, puis choisir une hypothèse.",
          paragraphs: [
            "Partez de votre proposition de valeur et des conclusions de marché des formations 1 et 3. Trois familles de choix peuvent être examinées : mieux servir un usage connu avec l’offre existante, adapter une offre à un besoin déjà documenté, ou atteindre un nouveau segment, territoire ou canal. Ce sont des repères de réflexion, pas un programme obligatoire. Évitez de changer simultanément produit, client, lieu et distribution : si le test varie tout, il devient difficile de comprendre ce qui aide ou bloque.",
            "Construisez un tableau par option : bénéfice client à prouver, preuve déjà disponible, effort additionnel, dépendance, risque et possibilité de revenir en arrière. Aucun score universel n’est requis. Un nouvel assortiment peut sembler attractif mais compliquer production et contrôle ; un autre canal peut garder l’offre mais ajouter une coordination. Une TPE de services peut élargir un usage sans ouvrir un bureau ; un artisan peut essayer un canal sans multiplier les références. Les coûts et contraintes doivent être examinés dans votre situation, pas déduits de ces illustrations.",
            "SUNU PANIER, fictif, compare assortiment supplémentaire, nouvelle ville en direct et boutique relais sur une gamme existante. L’équipe choisit une hypothèse limitée de boutique relais parce qu’elle change surtout le canal, tout en gardant comme inconnues les conditions du relais et le transport. Cela n’atteste ni demande réelle ni partenaire disponible. Documentez pourquoi une option est retenue, pourquoi les autres attendent et quelle preuve pourrait faire changer la décision. Renoncer à un axe provisoirement préserve la capacité d’apprendre.",
          ],
          takeaway:
            "Un axe limité avec une raison et une preuve attendue est plus interprétable que plusieurs expansions simultanées.",
          sources: [],
        },
        {
          id: "croissance-valeur",
          title: "Adapter la proposition de valeur sans perdre ce qui distingue",
          objective:
            "Formuler une promesse à vérifier et trois éléments à préserver dans l’offre élargie.",
          paragraphs: [
            "La différenciation correspond à une utilité que le client peut constater, pas à l’affirmation « nous sommes les meilleurs ». Reprenez votre cible, besoin et preuve sans refaire la méthode d’étude de marché. Demandez ce qui doit rester vrai quand le volume, le canal ou la distance change : usage, finition, information claire, service ou délai réellement convenu. Distinguez attribut utile et décoration coûteuse. Une promesse nouvelle doit être testée avant d’être annoncée comme acquise.",
            "Dans le cas fictif, SUNU PANIER souhaite préserver finition régulière, explication de l’entretien à faire vérifier selon le produit et suivi lisible d’une difficulté. Un relais pourrait mieux présenter la gamme mais aussi perdre une information. Préparez une fiche d’offre courte avec bénéfice, preuve disponible, limite et point à vérifier, plutôt qu’une campagne marketing complète. Pour un service numérique, la différence peut être compréhension du livrable ; pour une activité rurale, une information de traçabilité doit rester exacte et conforme aux exigences à confirmer. Aucun label, certification ou garantie n’est inventé.",
            "Testez cohérence entre ce qui est dit, livré et pris en charge en cas de difficulté. Faites reformuler l’offre lors d’un jeu de rôle pour repérer les ambiguïtés. Si la proposition dépend d’une compétence rare ou d’une étape de qualité coûteuse, incluez-la dans la décision de capacité plutôt que la retirer en silence. Changer d’échelle peut justifier d’ajuster un périmètre, mais jamais de masquer une limitation ou une différence. Les clients et partenaires doivent recevoir une information honnête avant tout engagement réel.",
          ],
          takeaway:
            "La valeur doit rester démontrable au nouveau périmètre ; une expansion ne justifie pas de promettre ce que l’on ne peut plus tenir.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Comparez assortiment nouveau, vente directe dans une autre ville et boutique relais fictive sur gamme existante. Retenez un axe et une hypothèse à vérifier. Écrivez une proposition de valeur prudente, trois invariants et une option reportée.",
        guide:
          "Corrigé indicatif : boutique relais sur gamme existante change surtout le canal, mais dépend d’un interlocuteur et du transport à vérifier ; assortiment change production et ville en direct ajoute une organisation. Hypothèse : le relais peut expliquer et remettre l’offre sans dégrader les invariants. Préserver finition, information exacte et circuit de suivi ; ne pas annoncer délai ou certification inconnus. Reporter l’assortiment pour ne pas cumuler les changements. D’autres choix sont possibles si preuves, limites et justification restent explicites.",
      },
      quiz: [],
    },
    {
      id: "croissance-partenaires",
      title: "Choisir entre développement interne et partenariat",
      lessons: [
        {
          id: "croissance-mode",
          title: "Comparer croissance organique et capacité apportée par un partenaire",
          objective:
            "Distinguer ce que l’entreprise maîtrise seule de ce qui dépend d’un tiers et prévoir un repli.",
          paragraphs: [
            "Dans ce cours, croissance organique signifie développer l’activité avec ses moyens et compétences internes ; ce terme ne signifie pas automatiquement acquisition gratuite ni absence de financement. Un partenariat combine des contributions entre acteurs, sans définir à lui seul une forme juridique. Comparez maîtrise de l’expérience client, délai d’apprentissage, ressources supplémentaires et dépendance. Une compétence ou un canal externe peut aider, mais coordonner, contrôler et suivre reste du travail. Le partenariat n’est ni une croissance garantie ni un raccourci autour des obligations.",
            "Pour chaque mode, précisez qui sait faire quoi aujourd’hui, ce qui doit être appris, ce qui doit être acheté ou confirmé, et le coût d’une interruption. SUNU PANIER, fictif, pourrait apprendre à servir une nouvelle zone en direct ou travailler avec un relais qui connaît son contexte. Le relais pourrait réduire certains besoins internes et en créer d’autres : transmission de consignes, stock confié, suivi des paiements et réclamations. Aucun avantage n’est considéré comme acquis tant qu’une preuve ne l’établit pas.",
            "Identifiez ce que vous ne voulez pas perdre : contrôle d’une promesse, accès à l’information nécessaire, capacité de suspendre et continuité pour les engagements existants. Décrivez un repli si le partenaire devient indisponible, sans supposer qu’un contrat peut être rompu sans conséquence. Dans un service numérique, l’accès client doit rester autorisé ; dans une activité rurale, un transporteur ne remplace pas les vérifications de sécurité et de conservation applicables. Le choix peut être de tester d’abord en interne si la dépendance externe n’est pas clarifiée.",
          ],
          takeaway:
            "Le partenaire apporte une contribution et une dépendance ; comparer les deux est aussi important que comparer les ressources.",
          sources: [],
        },
        {
          id: "croissance-selection",
          title: "Vérifier la complémentarité et sélectionner un partenaire",
          objective:
            "Préparer une grille de sélection avec preuves, alertes et questions non résolues.",
          paragraphs: [
            "Décrivez la contribution recherchée avant de choisir un interlocuteur : distribution, savoir-faire, capacité de production ou connaissance d’un contexte. Critères utiles : complémentarité, capacité démontrable, cohérence avec la promesse, fiabilité des échanges, transparence et traitement des difficultés. Une recommandation ou une présence en ligne n’atteste pas la capacité ni le pouvoir d’engager une organisation. Vérifiez l’identité professionnelle, les informations et l’autorité de votre interlocuteur par les moyens officiels adaptés, sans utiliser une fiche démo comme preuve réelle.",
            "Posez des questions sur des situations concrètes : comment l’information est transmise, qui décide d’un changement, comment un défaut est signalé, quelle ressource est réellement disponible et que se passe-t-il si elle manque ? Demandez seulement les éléments nécessaires et autorisés ; protégez les données et les informations confidentielles. Un exemple de travail contrôlé peut aider à évaluer une contribution, sans considérer le test comme preuve universelle de sérieux. Notez ce que vous avez vu, ce qui a seulement été déclaré et ce qui reste à confirmer.",
            "Dans SUNU PANIER, fictif, un relais promet une couverture large mais ne précise ni disponibilité ni circuit de retour. C’est une inconnue à clarifier, pas un motif pour annoncer l’expansion. Les alertes comprennent promesses invérifiables, pression pour payer immédiatement, demande d’accès inutile, exclusivité non expliquée ou refus de documenter les engagements. Suspendre la discussion peut être nécessaire. Le cours ne valide aucun partenaire, n’en recommande aucun et n’autorise aucune transmission de fonds ou de données privées.",
          ],
          takeaway:
            "Sélectionner exige des preuves de contribution et des inconnues documentées ; la notoriété ou une promesse ne suffisent pas.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Comparez développement interne et relais fictif pour SUNU PANIER. Préparez quatre critères de partenaire, une preuve par critère et un repli. Le relais promet une couverture large sans détails : rédigez les questions et une décision provisoire.",
        guide:
          "Corrigé indicatif : interne → plus de maîtrise mais apprentissage/charge à examiner ; relais → contribution de canal mais dépendance/coordination. Critères : disponibilité vérifiée, compréhension de l’offre sur exemple, circuit de défaut explicité, interlocuteur autorisé à confirmer. Repli : limiter le pilote ou revenir au périmètre maîtrisé dans des conditions contractuelles à vérifier. Couverture déclarée reste inconnue ; demander périmètre et moyens, ne pas payer ni annoncer la croissance sur cette seule promesse.",
      },
      quiz: [],
    },
    {
      id: "croissance-gouvernance",
      title: "Cadrer la coopération et son pilotage",
      lessons: [
        {
          id: "croissance-accord",
          title: "Préparer une discussion de partenariat et un cadre écrit",
          objective:
            "Rédiger les points à discuter sur contributions, risques, valeur partagée et limites d’engagement.",
          paragraphs: [
            "La formation 7 a traité les techniques de vente et de négociation ; ici, réutilisez l’écoute et la clarification pour concevoir une coopération durable. Préparez intérêt de chaque acteur, contribution attendue, alternative si l’accord ne se fait pas et points non négociables liés à sécurité, droits et transparence. Ne confondez pas discussion exploratoire, accord de principe et engagement applicable. Les effets juridiques d’un écrit ou d’un échange doivent être confirmés par un professionnel compétent selon la situation.",
            "Un cadre pédagogique peut lister périmètre, contributions, résultats à vérifier, ressources, responsabilités, répartition de valeur à discuter, calendrier choisi et conditions de changement. Précisez les questions sur stock confié, transport, paiement, retours, marque, données et éventuelle exclusivité plutôt que leur inventer des réponses. Une exclusivité peut créer une dépendance ; ne la présentez pas comme automatique ou sans risque. Les modalités de propriété, de responsabilité et de partage d’information exigent une confirmation adaptée avant signature.",
            "Dans le cas fictif, SUNU PANIER propose d’abord un périmètre limité, une consigne de présentation et un retour d’information. Les acteurs doivent clarifier qui supporte une reprise et comment une modification se valide. La fiche n’est pas un contrat prêt à signer ; aucun pourcentage de commission, frais ou règle de responsabilité n’est fixé ici. Un intérêt commun ne supprime pas un désaccord. Si un point essentiel reste ambigu, suspendre l’engagement plutôt que remplir l’inconnue par une promesse orale supposée suffisante.",
          ],
          takeaway:
            "Le cadre de discussion rend les inconnues visibles ; il ne remplace pas un accord juridiquement vérifié.",
          sources: [],
        },
        {
          id: "croissance-decisions",
          title: "Organiser décisions, suivi, désaccord et sortie",
          objective:
            "Définir les décisions réservées, les preuves de suivi et les questions de sortie à confirmer.",
          paragraphs: [
            "Une gouvernance simple explique qui peut décider de quoi, qui est consulté et qui est informé. Distinguez décision courante dans un périmètre autorisé et changement qui affecte prix, promesse, marque, accès, volume ou territoire. Préparez un suivi avec résultat observé, problème, action et responsable, pas une réunion sans trace. Un message envoyé n’est pas une validation ; une consigne ne devient pas applicable parce qu’un tiers l’a modifiée seul.",
            "SUNU PANIER, fictif, prévoit que la présentation de l’offre suit la fiche approuvée ; toute promesse différente attend une décision des interlocuteurs autorisés. Un retour de qualité identifie le lot simulé et ce qui doit être contrôlé, sans diffuser les données d’un client. En cas de désaccord, garder les faits et versions, clarifier le point contesté et utiliser le circuit convenu. Pour les situations juridiques ou sensibles, rechercher un appui compétent plutôt qu’improviser une sanction ou publier les détails.",
            "Préparer la sortie ne signifie pas rompre librement : listez les questions sur engagements en cours, stock, données, usage de marque, accès et continuité client, avec obligations à confirmer avant accord. Définissez aussi ce qui peut être suspendu en cas de danger ou d’accès non autorisé, selon les règles applicables. Une coopération doit pouvoir être revue sans laisser les clients sans information ni perdre les preuves. Le pilote n’annule pas les droits et obligations éventuels ; sa durée pédagogique ne vaut pas délai juridique.",
          ],
          takeaway:
            "Une coopération se pilote par décisions autorisées et preuves ; ses conditions de sortie se vérifient avant l’engagement.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Rédigez un cadre exploratoire fictif pour le relais : contributions, valeur à discuter, décisions réservées, suivi d’un défaut et sortie à confirmer. Le relais annonce un délai non validé : préparez une action sans improviser de sanction ni contrat.",
        guide:
          "Corrigé indicatif : gamme/périmètre limités, présentation et retour d’information ; prix/commission/transport/stock restent à discuter et confirmer. Modification de promesse réservée aux interlocuteurs autorisés ; signaler le délai non validé, corriger l’information honnêtement et clarifier avant poursuite. Suivi = fait/version/action/responsable. Sortie = engagements, stock, données, accès et continuité à vérifier avec un professionnel. La fiche pédagogique ne vaut pas contrat ni pouvoir de résiliation.",
      },
      quiz: [],
    },
    {
      id: "croissance-pilote",
      title: "Tester un nouveau périmètre sans fragiliser le socle",
      lessons: [
        {
          id: "croissance-nouveaux-marches",
          title: "Explorer un segment, territoire ou canal par un pilote limité",
          objective:
            "Définir une seule variation, une preuve attendue et les confirmations préalables.",
          paragraphs: [
            "Un segment désigne ici un groupe de clients partageant un besoin documenté ; un territoire, un périmètre géographique ; un canal, une manière de rendre l’offre accessible. Changer de canal n’est pas nécessairement changer de client. Reprenez les conclusions de marché déjà établies et choisissez la question nouvelle liée à l’expansion. Ne refaites pas la recherche complète ni les campagnes marketing. Votre pilote doit isoler une variation principale et expliciter les différences restantes.",
            "Un commerce peut tester la remise par un relais ; un service numérique, un usage voisin avec un livrable limité ; une activité rurale, un acheminement à confirmer sans supposer les conditions de stockage. Pour chaque cas, vérifier accès réel, coûts additionnels, compréhension de l’offre, support client et contraintes applicables. Dans SUNU PANIER, fictif, le test simule une gamme existante présentée et remise par un relais dans une autre ville, sans présenter une boutique réelle comme partenaire ni une demande réelle comme acquise.",
            "Écrivez hypothèse, périmètre, moyens, observation attendue, limite et décision. Une intention exprimée n’est pas une commande ; une commande n’est pas un encaissement. Si le pilote implique un autre territoire, un produit réglementé ou une activité transfrontalière, les autorisations, règles commerciales, douanières, fiscales et sectorielles doivent être confirmées auprès des services compétents avant l’opération ; aucune procédure ou droit uniforme n’est affirmé ici. Une simulation papier peut servir à détecter les inconnues mais ne prouve pas l’intérêt réel du nouveau marché.",
          ],
          takeaway:
            "Le pilote apprend une question précise et garde les confirmations préalables visibles ; une simulation ne valide pas un marché réel.",
          sources: [],
        },
        {
          id: "croissance-echelle",
          title: "Protéger capacité, qualité et expérience client à l’échelle",
          objective:
            "Examiner la capacité résiduelle et une expérience de bout en bout avec garde-fous.",
          paragraphs: [
            "Réutilisez la capacité, les contrôles et les compétences des formations 8 et 9 ; ici, évaluez ce que le nouveau périmètre ajoute et ce qu’il pourrait dégrader. La capacité résiduelle est la capacité utile vérifiée moins les engagements existants, avec contraintes et marge à examiner. Exemple entièrement fictif : 40 unités de capacité utile pour la période, 30 déjà engagées et 8 prévues pour le pilote donnent 38 unités de charge et 2 restantes. Ces chiffres ne sont ni une norme ni un niveau prudent recommandé ; un défaut ou une autre contrainte peut rendre le test irréalisable malgré cette différence positive.",
            "La qualité à l’échelle demande que l’offre soit expliquée, préparée, contrôlée, remise et suivie avec cohérence même quand un tiers intervient. Décrivez les invariants, points de contrôle, preuve du relais et circuit de difficulté. SUNU PANIER, fictif, suit la référence du lot et la version de fiche d’offre pour éviter deux promesses. Le client doit savoir quel interlocuteur peut répondre, sans que le cours invente un contact. Vous ne refaites pas la méthode de fidélisation : vous vérifiez que le passage à l’échelle ne la casse pas.",
            "Testez le parcours par jeu de rôle : information comprise, remise conforme, problème signalé, décision autorisée et réponse cohérente. Une hausse de volume qui multiplie les reprises ou surcharge une compétence n’est pas validée par le chiffre d’affaires seul. Pour une tâche risquée, accès sensible ou contrôle manquant, suspendre et rechercher une aide compétente. Préserver le socle peut conduire à réduire le pilote, différer l’expansion ou revoir le mode de coopération ; aucune cadence, qualité parfaite ou résultat futur n’est promis.",
          ],
          takeaway:
            "Une capacité résiduelle positive ne suffit pas : qualité, compétences et expérience de bout en bout doivent aussi être vérifiées.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez un pilote fictif changeant surtout le canal, avec hypothèse, preuve, confirmations et arrêt. Calculez la capacité restante pour 40 unités utiles, 30 engagées et 8 pilotes. Ajoutez un point de qualité et un cas où la capacité positive ne suffit pas.",
        guide:
          "Corrigé indicatif : gamme existante au relais simulé, observer compréhension et passage de main ; confirmer responsabilités/conditions avant toute opération réelle. Charge 30 + 8 = 38 ; restant 40 − 38 = 2, sans garantie de faisabilité. Pièce ou conditionnement contrôlé, fiche d’offre actuelle et suivi du défaut. Compétence indisponible, risque ou transport non confirmé → réduire/suspendre malgré les 2 unités, sans sacrifier les engagements existants. La simulation ne prouve pas la demande réelle.",
      },
      quiz: [],
    },
    {
      id: "croissance-pilotage",
      title: "Financer prudemment et décider avec des indicateurs",
      lessons: [
        {
          id: "croissance-ressources",
          title: "Relier besoin additionnel et ressources réellement confirmées",
          objective:
            "Identifier le besoin de trésorerie supplémentaire et les étapes conditionnelles sans refaire un dossier de financement.",
          paragraphs: [
            "Reprenez le prévisionnel et les preuves des formations 4 et 5 : ce cours ne recalcule pas tout le business plan ni ne choisit un programme de financement. Examinez seulement ce que l’axe de croissance ajoute : préparation, matériel, stock, déplacement, coordination, accompagnement et décalage d’encaissement. Une contribution de partenaire peut être en travail ou en capacité, sans être de l’argent disponible. Séparez montant estimé, ressource confirmée et promesse non acquise, en précisant quand chacun intervient.",
            "Illustration entièrement fictive en unités monétaires pédagogiques (UM), sans équivalence officielle : décaissements additionnels avant encaissement 120 UM, ressources confirmées disponibles à ce moment 90 UM, écart 30 UM. Une vente prévue plus tard ne comble pas cet écart aujourd’hui. La formule pédagogique compare les montants au même moment ; elle ne constitue pas une analyse exhaustive de solvabilité ou un conseil financier. Vérifiez aussi une situation défavorable : encaissement reporté ou coût de reprise ajouté, sans inventer la probabilité de cet événement.",
            "Répondez à l’écart par une décision conditionnelle : réduire le périmètre, différer, modifier le séquencement dans des conditions convenues, ou confirmer une ressource avant lancement. Toute avance, dette, apport ou modalité partenaire exige examen des termes, risques et obligations applicables ; aucun taux, montant de financement ouvert ni accord garanti n’est annoncé. Ne financez pas la croissance en cachant une difficulté aux clients ou partenaires, ni en sacrifiant les engagements du socle. Si la ressource n’est pas confirmée, elle reste inconnue et ne devient pas disponible par le quiz.",
          ],
          takeaway:
            "Le besoin additionnel se compare aux ressources confirmées au bon moment ; un encaissement futur prévu n’est pas de la trésorerie actuelle.",
          sources: [],
        },
        {
          id: "croissance-feuille-route",
          title: "Construire la feuille de route et décider de poursuivre, adapter ou arrêter",
          objective:
            "Définir quatre périodes, trois indicateurs et une décision avec faits et limites d’interprétation.",
          paragraphs: [
            "Votre plan sur 30 jours est un calendrier pédagogique adaptable, pas une promesse de croissance ni un délai administratif. Il mène du diagnostic à un axe limité, du cadre de coopération à un pilote, puis à une revue. Pour chaque étape : livrable, responsable, moyen confirmé, dépendance, preuve et décision. Une confirmation indispensable non obtenue décale l’étape suivante ; ne lancez pas une opération réelle pour tenir le calendrier. Les exercices peuvent rester entièrement sur SUNU PANIER fictif.",
            "Choisissez trois indicateurs reliés aux garde-fous, avec définition, base, période et source : remises conformes sans reprise sur remises contrôlées ; décaissements additionnels suivis face à la limite choisie ; engagements du socle tenus sur engagements dus pendant la période, en gardant ceux non réalisés dans la base. Ajoutez si utile les demandes réellement qualifiées du pilote, sans confondre portée, intention, commande et encaissement. Exemple fictif : 9 remises conformes sur 10 contrôlées donnent 90 %, sans objectif recommandé ; sans contrôle, le taux est non calculable, pas parfait. Un petit effectif ou une simulation ne prouve pas une performance future.",
            "La revue relie faits, inconnues, effets sur le socle et prochaine décision. Poursuivre progressivement seulement si conditions et moyens restent confirmés ; adapter si un problème peut être corrigé sans dépasser les limites ; arrêter ou suspendre si sécurité, qualité, trésorerie ou droits ne sont pas maîtrisés. Noter ce qui pourrait faire revoir la décision. Si le partenaire a contribué, examiner aussi la qualité de la coopération, pas seulement le volume. Une croissance de ventes peut coexister avec une expérience dégradée ou un manque de trésorerie.",
            "Le livrable final est une checklist de préparation, un cadre exploratoire et une feuille de route avec preuves, pas un contrat, un audit ou une certification. Les ressources de référence sont les formations internes déjà suivies. Aucun programme, partenaire réel, règle juridique ou statistique externe n’est nécessaire à ces conventions pédagogiques ; toutes les exigences applicables restent à confirmer pour la situation. Une décision de ne pas élargir maintenant peut être justifiée et n’empêche pas de reprendre plus tard avec de nouvelles preuves.",
          ],
          takeaway:
            "Le pilotage décide aussi de réduire ou d’arrêter ; une hausse de volume ne remplace pas les garde-fous et preuves nécessaires.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Sur SUNU PANIER fictif, calculez l’écart de ressources pour 120 UM à décaisser avant encaissement et 90 UM confirmées. Définissez trois indicateurs et leur décision, calculez 9 remises conformes/10 contrôlées puis traitez le cas sans contrôle. Terminez par poursuivre/adapter/suspendre avec justification et plan 30 jours.",
        guide:
          "Corrigé indicatif : écart 120 − 90 = 30 UM à résoudre avant engagement, une vente future ne le comble pas. Qualité au premier passage, dépenses face à limite et engagements du socle tenus/dus ; définition/base/période/source/décision. 9/10 = 90 % fictif, sans objectif universel ; base nulle → non calculable. Adapter le périmètre ou suspendre si moyens/qualité non confirmés. Plan : diagnostic/garde-fous ; axe/cadre ; pilote limité ; revue/documentation. Poursuivre seulement avec confirmations, sans croissance garantie ni lancement juridique improvisé.",
      },
      quiz: [],
    },
  ] satisfies AcademyModule[],
};
export const courseTenQuiz: QuizQuestion[] = [
  {
    id: "ten-q1",
    question: "Quelle preuve suffit à elle seule pour élargir l’activité ?",
    choices: [
      "Une commande importante",
      "Aucune : examiner aussi moyens, qualité, trésorerie et compétences",
      "Une promesse de partenaire",
    ],
    correct: 1,
    explanation:
      "La demande seule ne démontre pas la solidité du socle ni la faisabilité de l’expansion.",
  },
  {
    id: "ten-q2",
    question: "Pourquoi choisir une variation principale pour le pilote ?",
    choices: [
      "Pour comprendre ce qui aide ou bloque",
      "Pour garantir la croissance",
      "Pour supprimer les vérifications",
    ],
    correct: 0,
    explanation:
      "Changer plusieurs dimensions simultanément rend les observations difficiles à interpréter.",
  },
  {
    id: "ten-q3",
    question: "La croissance organique signifie-t-elle ici absence de dépenses ?",
    choices: [
      "Oui, toujours",
      "Oui, si le canal est numérique",
      "Non : développement avec moyens internes, ressources à examiner",
    ],
    correct: 2,
    explanation:
      "Le développement interne peut demander des moyens ; il n’est pas synonyme d’acquisition gratuite.",
  },
  {
    id: "ten-q4",
    question: "Un partenaire promet une large couverture sans détails. Que faire ?",
    choices: [
      "Annoncer l’expansion",
      "Demander preuves, périmètre et moyens ; garder les inconnues visibles",
      "Payer immédiatement",
    ],
    correct: 1,
    explanation:
      "Une déclaration non vérifiée ne prouve ni disponibilité ni pouvoir d’engager une organisation.",
  },
  {
    id: "ten-q5",
    question: "Le cadre pédagogique de partenariat vaut-il contrat prêt à signer ?",
    choices: [
      "Non : effets, modalités et obligations restent à confirmer",
      "Oui, pour toutes les situations",
      "Oui, dès qu’un acteur accepte oralement",
    ],
    correct: 0,
    explanation:
      "La fiche organise les points de discussion sans fixer de règle juridique ni remplacer une vérification adaptée.",
  },
  {
    id: "ten-q6",
    question: "Le relais souhaite changer la promesse de l’offre. Que faire ?",
    choices: [
      "Laisser changer sans contrôle",
      "Masquer la différence au client",
      "Utiliser le circuit de décision autorisé avant modification",
    ],
    correct: 2,
    explanation:
      "Les décisions qui affectent la valeur et l’expérience doivent rester explicites et l’information honnête.",
  },
  {
    id: "ten-q7",
    question: "Capacité fictive 40, engagements 30, pilote 8 : que conclure ?",
    choices: [
      "Croissance garantie",
      "2 unités restent, sans garantie de qualité ni faisabilité",
      "10 unités restent après pilote",
    ],
    correct: 1,
    explanation: "40 − 30 − 8 = 2. Les autres contraintes et garde-fous restent à vérifier.",
  },
  {
    id: "ten-q8",
    question: "120 UM à décaisser avant encaissement et 90 UM confirmées : quel écart ?",
    choices: [
      "30 UM à résoudre avant l’engagement",
      "Aucun, grâce à une vente prévue plus tard",
      "210 UM disponibles",
    ],
    correct: 0,
    explanation:
      "120 − 90 = 30 UM ; une vente future estimée n’est pas une ressource actuelle confirmée.",
  },
  {
    id: "ten-q9",
    question: "Sans remise contrôlée, quel taux de conformité annoncer ?",
    choices: ["100 %", "0 % automatiquement", "Non calculable, pas de preuve de conformité"],
    correct: 2,
    explanation:
      "Une base nulle ne permet pas de calculer le taux ; ne pas fabriquer une performance.",
  },
  {
    id: "ten-q10",
    question: "Les ventes augmentent mais le socle et la qualité se dégradent. Quelle décision ?",
    choices: [
      "Continuer obligatoirement",
      "Adapter ou suspendre selon les garde-fous et les faits",
      "Ignorer les engagements existants",
    ],
    correct: 1,
    explanation:
      "Une hausse de volume ne suffit pas ; le pilotage peut décider de réduire ou d’arrêter.",
  },
];
export const growthChecklistFields = [
  "Diagnostic : valeur, économie, engagements, capacité et compétences",
  "Conditions de départ, limite de ressources et signaux de suspension",
  "Axe choisi : preuve attendue, différenciation et options reportées",
  "Mode interne ou partenaire : contributions, dépendances et repli",
  "Sélection du partenaire : preuves, autorité et inconnues",
  "Cadre exploratoire : responsabilités, valeur et modalités à confirmer",
  "Gouvernance : décisions, information, désaccord et sortie à vérifier",
  "Pilote : segment/territoire/canal, variation et confirmations préalables",
  "Capacité, qualité et expérience client ; besoin additionnel confirmé",
  "Indicateurs, faits, limites et décision poursuivre/adapter/suspendre",
];
export const growthThirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action:
      "Reprendre les preuves du socle, écrire limites/inconnues et conditions de départ ; comparer trois axes et en sélectionner un. Simulation explicite possible, sans contacter ni engager un partenaire.",
  },
  {
    period: "Jours 8 à 14",
    action:
      "Comparer mode interne et partenariat ; préparer critères, contributions et cadre exploratoire. Clarifier décisions et questions contractuelles avant toute opération réelle, sans supposer qu’une fiche vaut contrat.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Préparer un pilote limité et ses garde-fous de capacité, qualité et trésorerie. Vérifier le passage de relais par simulation ; une confirmation essentielle manquante reporte le lancement.",
  },
  {
    period: "Jours 22 à 30",
    action:
      "Examiner les observations et les effets sur le socle ; documenter indicateurs, inconnues et décision poursuivre, adapter ou suspendre. Calendrier pédagogique adaptable, aucune croissance ni échéance juridique garantie.",
  },
];
export function growthRemainingCapacity(capacity: number, existing: number, pilot: number) {
  return capacity - existing - pilot;
}
export function growthFundingGap(beforeReceipts: number, confirmedAvailable: number) {
  return Math.max(0, beforeReceipts - confirmedAvailable);
}
export function growthRate(numerator: number, denominator: number) {
  return denominator > 0 ? (numerator * 100) / denominator : null;
}
export function courseTenProgress(completed: string[]) {
  const lessons = courseTen.modules.flatMap((m) => m.lessons);
  const done = lessons.filter((l) => completed.includes(l.id)).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone: courseTen.modules.filter((m) => m.lessons.every((l) => completed.includes(l.id)))
      .length,
  };
}
export function courseTenResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseTenQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseTenPassPercent,
  };
}
