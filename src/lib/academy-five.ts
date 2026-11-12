import { gradeQuiz, type AcademyModule, type QuizQuestion } from "./academy";

export const courseFivePassPercent = 70;
export const courseFive: {
  number: number;
  title: string;
  description: string;
  audience: string;
  duration: string;
  prerequisites: string;
  skills: string[];
  modules: AcademyModule[];
} = {
  number: 5,
  title: "Rechercher un financement et préparer son dossier",
  description:
    "À partir de votre business plan existant, sélectionnez des pistes de financement vérifiables, préparez les preuves et pièces utiles, présentez votre demande et suivez-la en sécurité.",
  audience:
    "Entrepreneurs au Sénégal disposant d’une première étude de marché et d’un business plan, qui souhaitent préparer une recherche de financement sans présumer leur éligibilité ni un accord.",
  duration: "8 à 10 heures (durée indicative)",
  prerequisites:
    "Formations 1 à 4 recommandées ; business plan et prévisionnel datés, même provisoires, et premières preuves de marché disponibles.",
  skills: [
    "Qualifier les usages et le complément à financer",
    "Comparer six familles de financements et leurs contreparties",
    "Vérifier une source, un calendrier et l’éligibilité",
    "Préparer pièces, preuves et versions cohérentes",
    "Adapter la demande et présenter le projet",
    "Suivre le dépôt et repérer les promesses trompeuses",
  ],
  modules: [
    {
      id: "besoin-financement",
      title: "Transformer le business plan en demande de financement",
      lessons: [
        {
          id: "besoin-usage",
          title: "Définir le besoin, son usage et sa période",
          objective:
            "Extraire du business plan existant une demande précise et justifiée, sans refaire les tableaux financiers.",
          paragraphs: [
            "Vous avez construit votre business plan en formation 4. Ouvrez sa version datée et repérez les dépenses que les ressources déjà disponibles ne couvrent pas. Séparez équipement durable, stock, décalage de trésorerie et développement commercial : ces usages n’ont ni la même durée ni la même logique de financement. Pour chacun, notez le montant documenté, la date du besoin et la conséquence d’un financement partiel ou tardif.",
            "Rédigez une fiche de demande : usage précis, preuve du coût, ressources confirmées, complément recherché et résultat observable attendu. Ne comptez pas deux fois un même besoin dans plusieurs demandes. Une aide simplement envisagée reste « à rechercher » ; une sélection ou une lettre d’intention n’est pas forcément un versement. Identifiez aussi un scénario réduit qui reste viable si la réponse est négative.",
            "Cas fil rouge entièrement fictif : NDEYE ATELIER, petite activité de confection à Thiès, reprend son business plan déjà construit. Elle sépare l’achat d’un équipement et le stock nécessaire à une commande test. Elle ne demande pas « de l’argent pour grandir » : elle explique quel poste bloque la prochaine étape et quels devis ou observations justifient ce poste. Aucun prix réel, financement obtenu ou programme ouvert n’est associé à ce cas.",
          ],
          takeaway:
            "La demande part d’un besoin documenté et d’une période, pas du montant maximal annoncé par un programme.",
          sources: [],
        },
        {
          id: "ressources-ecart",
          title: "Séparer ressources confirmées et financement recherché",
          objective:
            "Déterminer le complément à rechercher et préparer des scénarios sans présumer un accord.",
          paragraphs: [
            "Reprenez le total des usages retenus, puis retirez uniquement les ressources effectivement disponibles pour ces mêmes usages et cette période. L’écart positif est le complément à rechercher. Conservez, à côté, les financements demandés mais non confirmés. Pour chaque ressource, vérifiez disponibilité, conditions d’utilisation et moment possible du versement : un montant accordé pour une autre dépense n’est pas librement interchangeable.",
            "Exemple pédagogique en unités monétaires fictives (UM) : NDEYE ATELIER retient 900 000 UM de besoins et dispose de 300 000 UM confirmées. Le complément est de 600 000 UM. Une subvention hypothétique de 200 000 UM ne réduit pas cet écart tant qu’elle n’est pas confirmée et utilisable pour ces dépenses. Ces nombres ne sont ni des prix sénégalais ni des montants recommandés.",
            "Préparez trois décisions : réalisation complète si les ressources sont sécurisées, phase réduite si elles sont insuffisantes, report si l’équilibre n’est pas possible. Relisez la trésorerie de formation 4 pour examiner la capacité de remboursement éventuelle ; ne la reconstruisez pas ici. Toute décision d’endettement ou de cession de capital exige l’examen des conditions réelles avec un professionnel qualifié, pas une recommandation personnalisée de cette formation.",
          ],
          takeaway:
            "Une ressource non confirmée ne finance pas encore le projet ; le scénario de repli doit être explicite.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "À partir de votre business plan daté, choisissez deux usages à financer. Pour chacun, indiquez preuve, période, ressources confirmées, complément recherché et scénario de repli. Calculez aussi le complément du cas fictif sans déduire l’aide hypothétique.",
        guide:
          "Corrigé indicatif : 900 000 − 300 000 = 600 000 UM à rechercher ; les 200 000 UM hypothétiques restent dans une colonne distincte. Chaque usage doit renvoyer à une preuve et à une période. Un total sans devis ou une ressource présentée comme acquise sans confirmation doit être corrigé. Le repli réduit ou reporte une étape, sans supposer une aide future.",
      },
      quiz: [],
    },
    {
      id: "familles-financements",
      title: "Comparer les familles de financements",
      lessons: [
        {
          id: "subvention-pret-capital",
          title: "Distinguer subvention, prêt et investissement en capital",
          objective:
            "Comparer trois mécanismes et leurs engagements plutôt que les considérer comme de l’argent gratuit.",
          paragraphs: [
            "Une subvention soutient généralement des dépenses ou objectifs définis dans des règles et une convention. Son avantage peut être l’absence de remboursement ordinaire, mais elle impose souvent des dépenses admissibles, des justificatifs, un suivi ou un cofinancement. Une utilisation non conforme peut entraîner une demande de restitution selon les conditions. Vérifiez avances, remboursement sur justificatifs, contrôles et cumul des aides : aucune de ces modalités n’est universelle.",
            "Un prêt apporte une ressource remboursable selon un contrat. Comparez le coût total, pas seulement le taux affiché : intérêts, frais, assurance éventuelle, garanties, pénalités, calendrier et conditions de remboursement anticipé sont à vérifier auprès de l’organisme. Un différé ne signifie pas nécessairement absence de coût. Relisez la trésorerie prudente existante : la dette reste un engagement même si les ventes sont plus faibles que prévu.",
            "Un investissement en capital fait entrer un investisseur dans la propriété de l’entreprise en échange d’un apport. Il peut apporter expertise et réseau, mais implique dilution, droits de décision, information à fournir et conditions de sortie à examiner. Il n’est pas une subvention et ne convient pas à toute forme juridique ou toute ambition. Valorisation, pacte, droits et fiscalité doivent être étudiés avec des professionnels compétents ; aucun taux, rendement ou pourcentage conseillé n’est fourni ici.",
          ],
          takeaway:
            "Subvention, dette et capital ont des contreparties différentes ; comparer les obligations avant de choisir.",
          sources: [],
        },
        {
          id: "concours-accompagnement-participatif",
          title: "Comprendre concours, accompagnement et financement participatif",
          objective: "Identifier ce qu’une offre apporte réellement et ce qu’elle ne garantit pas.",
          paragraphs: [
            "Un concours ou appel à projets est une procédure de sélection, pas une famille unique d’argent. Son résultat peut être une subvention, un prêt, un investissement, une prestation ou seulement une visibilité. Lisez règlement, sélection, livrables et convention plutôt que le titre. Le prix annoncé peut être en nature, conditionné ou partagé. L’inscription et l’éligibilité ne garantissent ni sélection ni versement.",
            "L’accompagnement peut proposer formation, conseil, mentorat, incubation ou préparation du dossier. Il peut être utile sans apporter de fonds. Vérifiez contenu, durée, critères, coûts éventuels et engagements ; ne présentez pas une structure d’appui comme prêteur sans preuve. Au Sénégal, le site institutionnel DER/FJ est une piste d’information à consulter, non une preuve qu’un dispositif convient à votre projet ou qu’il est ouvert aujourd’hui.",
            "Le financement participatif mobilise plusieurs contributeurs via un dispositif de collecte. Distinguez don, contrepartie ou prévente, prêt et capital : leurs obligations ne sont pas équivalentes. Vérifiez autorisation du dispositif selon son modèle, éligibilité du porteur, commissions, règles de collecte et de restitution, paiement, livraison et traitement des données. Une prévente crée un engagement envers les clients ; une collecte peut échouer. Cette formation ne recommande aucune plateforme ni n’affirme qu’un modèle est autorisé au Sénégal sans vérification.",
          ],
          takeaway:
            "Un appel est une sélection, un accompagnement peut être sans fonds, et le participatif dépend du modèle et des règles.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Construisez une grille pour les six familles : apport reçu, engagement, avantage possible, coût ou risque à vérifier et usage compatible avec votre besoin. Choisissez deux pistes conditionnelles pour le cas fictif, sans nommer de programme comme ouvert.",
        guide:
          "Corrigé indicatif : prêt = remboursement ; capital = partage de propriété et de décisions ; subvention = emploi conforme et justificatifs ; concours = sélection et nature du prix à lire ; accompagnement = service sans fonds garantis ; participatif = modèle, collecte et obligations envers contributeurs à vérifier. Une piste n’est retenue qu’après contrôle de ses conditions réelles, pas parce qu’elle semble gratuite.",
      },
      quiz: [],
    },
    {
      id: "recherche-eligibilite",
      title: "Rechercher des pistes et vérifier l’éligibilité",
      lessons: [
        {
          id: "recherche-sources",
          title: "Organiser une recherche à partir de sources officielles",
          objective:
            "Construire une liste courte de pistes vérifiables sans confondre communication et appel en cours.",
          paragraphs: [
            "Cherchez d’abord une information originale : site institutionnel, règlement de l’appel et canal de dépôt indiqué par l’organisme. Les opportunités publiées de TERANGA STARTUP et l’annuaire peuvent orienter, mais relisez toujours la source. Une annonce ancienne, un article de presse ou une capture partagée ne prouve pas l’ouverture actuelle. Notez URL, titre, date de consultation et version du document ; si la période n’est pas claire, écrivez « à vérifier auprès de l’organisme ».",
            "La page institutionnelle DER/FJ, consultée le 12 novembre 2026, présente une mission et des programmes. Elle sert ici de repère de recherche uniquement : ni ses actualités ni sa liste de programmes ne suffisent à établir un guichet ouvert, un taux ou une éligibilité. Les ressources BCEAO sur l’éducation financière aident à comprendre la protection des clients ; elles ne constituent pas une offre de financement. Aucun organisme n’est présenté comme partenaire de TERANGA STARTUP.",
            "Tenez un registre : organisme, mécanisme réel, usage visé, lien officiel, critères, pièces, calendrier vérifié, coût à vérifier, canal, date et prochaine action. Limitez-vous à quelques pistes que vous pouvez réellement contrôler. Ne payez pas un intermédiaire pour une promesse d’accès privilégié. Si une information est contradictoire, suspendez la candidature et demandez une confirmation par le canal officiel trouvé indépendamment.",
          ],
          takeaway:
            "Une piste doit avoir une source originale et une date ; une page institutionnelle n’est pas un appel ouvert.",
          sources: [],
        },
        {
          id: "criteres-preuves",
          title: "Lire les critères et décider de candidater",
          objective:
            "Séparer critères obligatoires, critères de sélection et pièces justificatives.",
          paragraphs: [
            "Les critères d’éligibilité indiquent qui peut déposer : statut, implantation, secteur, ancienneté, public visé, stade, dépenses admissibles ou apport demandé selon le règlement. Les critères de sélection servent ensuite à comparer les projets recevables : pertinence, preuve de marché, équipe ou impact, lorsqu’ils sont explicitement publiés. Une pièce prouve un critère ; son absence peut rendre le dossier incomplet. Ne transformez pas un critère habituel en règle de tous les financeurs.",
            "Créez une matrice « critère exact / source et page / situation du projet / preuve / manque / décision ». Utilisez trois états : satisfait avec preuve, non satisfait, à clarifier. Un critère éliminatoire non satisfait conduit à ne pas déposer ou à clarifier avant dépôt. Une incertitude ne doit pas être maquillée. Ne modifiez pas artificiellement une date, un statut ou une implantation pour correspondre à l’appel.",
            "Pour NDEYE ATELIER, exemple fictif, un règlement pédagogique exige un devis daté et une preuve d’activité. Le devis est disponible mais la preuve d’activité n’est pas encore constituée : la décision est « dossier à compléter », pas « éligible garanti ». Ce règlement fictif n’est associé à aucun organisme réel. Conservez les échanges de clarification et relisez les règles si leur version change avant votre dépôt.",
          ],
          takeaway:
            "L’éligibilité se vérifie critère par critère avec preuve ; elle ne garantit pas la sélection.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Pour une piste officielle ou un règlement pédagogique fictif clairement identifié, préparez cinq lignes de matrice d’éligibilité. Indiquez critères obligatoires, preuves, informations manquantes et votre décision : poursuivre, clarifier ou abandonner.",
        guide:
          "Corrigé indicatif : chaque critère est repris fidèlement avec sa source ; un manque est visible. Le devis seul ne prouve pas toute l’éligibilité. Un critère obligatoire non satisfait interdit de conclure que le projet est recevable. Un appel dont le calendrier n’a pas été confirmé reste « ouverture à vérifier », même si le projet satisfait les critères décrits.",
      },
      quiz: [],
    },
    {
      id: "dossier-preuves",
      title: "Préparer les pièces et rendre le dossier cohérent",
      lessons: [
        {
          id: "pieces-checklist",
          title: "Construire la checklist adaptée au financeur",
          objective:
            "Organiser un dossier à partir de la liste demandée sans supposer une liste administrative universelle.",
          paragraphs: [
            "Partez de la liste exacte du financeur : identité du porteur, situation juridique, présentation du projet, business plan existant, tableaux financiers, devis et preuves d’activité peuvent être demandés selon le dispositif. Les documents de formalisation renvoient à la formation 2 ; les chiffres viennent de la formation 4. N’ajoutez pas une pièce sensible par habitude si elle n’est pas requise. Cette formation n’affirme aucune liste obligatoire valable partout.",
            "Pour chaque pièce, notez référence du règlement, format, taille, période ou validité exigée, responsable et état : disponible, à mettre à jour, à obtenir ou non applicable confirmé. Nommez les fichiers de façon stable : projet_type_date_version. Préparez une version de travail et une version de dépôt verrouillée. Vérifiez signatures, lisibilité et concordance des noms ou montants avant l’envoi, sans inventer de délai de délivrance ni de frais.",
            "Protégez identité, relevés et contrats : conservez-les dans un espace sécurisé et transmettez uniquement ce qui est requis par le canal vérifié. N’inscrivez pas de numéro d’identité, code bancaire ou document confidentiel dans les exercices de cette formation. TERANGA STARTUP ne propose pas ici de stockage ou d’envoi de pièces jointes : la checklist est pédagogique et les notes sont temporaires.",
          ],
          takeaway:
            "La liste officielle du dispositif prime ; préparer et protéger les pièces, sans collecte superflue.",
          sources: [],
        },
        {
          id: "preuves-coherence",
          title: "Relier chaque affirmation à une preuve",
          objective:
            "Contrôler la cohérence entre demande, présentation, business plan et justificatifs.",
          paragraphs: [
            "Une affirmation convaincante est traçable : devis pour un coût, observation datée pour un besoin, commande pour une vente confirmée, compte rendu pour un entretien. Distinguez commande, intérêt exprimé et prévision. Un témoignage pédagogique ou une intention ne doit pas devenir une preuve de chiffre d’affaires. Anonymisez les informations clients lorsque cela suffit et ne fabriquez ni attestation ni engagement.",
            "Préparez un index de preuves : affirmation, pièce, date, limite et autorisation de partage si nécessaire. Relisez ensuite les documents ensemble : même besoin total, même montant demandé, même période, mêmes ressources confirmées et même équipe. Expliquez toute différence de version. Une présentation courte peut simplifier un tableau, mais ne doit pas cacher une dette, un risque ou une ressource seulement demandée.",
            "NDEYE ATELIER, cas fictif, dispose d’un devis et d’un retour client sur un prototype, pas d’une commande ferme. Son dossier indique « retour de test », non « client engagé ». Elle corrige un montant resté dans une ancienne synthèse et conserve une seule version finale. Un lecteur doit pouvoir retrouver la preuve sans parcourir un dossier inutilement volumineux.",
          ],
          takeaway:
            "Un dossier crédible est cohérent et vérifiable ; les hypothèses et limites restent visibles.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez votre checklist avec état, responsable et référence de chaque pièce, puis un index de trois preuves. Cherchez deux incohérences possibles entre synthèse, demande et tableaux existants. Utilisez des descriptions anonymisées, sans copier de document sensible.",
        guide:
          "Corrigé indicatif : la checklist suit la liste du dispositif, pas un modèle universel. Chaque preuve soutient une affirmation limitée : retour client ≠ commande ferme. Les montants et périodes concordent entre versions. Une pièce manquante reste visible avec prochaine action ; elle ne doit jamais être remplacée par un document inventé.",
      },
      quiz: [],
    },
    {
      id: "argumentaire-presentation",
      title: "Adapter l’argumentaire et présenter le projet",
      lessons: [
        {
          id: "argumentaire-financeur",
          title: "Parler au financeur sans déformer le projet",
          objective: "Adapter l’ordre des preuves et la demande au mécanisme de financement.",
          paragraphs: [
            "Pour un prêteur, rendez lisibles usage des fonds, remboursement selon la trésorerie existante, risques et garanties éventuellement demandées. Pour une subvention ou un appel, répondez aux objectifs et critères publiés, avec résultats observables et dépenses admissibles. Pour un investisseur, explicitez potentiel de développement, équipe, preuves de marché, gouvernance et usage du capital. Adapter ne signifie pas promettre un résultat ou cacher un risque.",
            "Écrivez une phrase de demande : « Nous recherchons [complément] pour [usage et période], appuyé par [preuve], afin de réaliser [étape mesurable], sous réserve de [incertitude]. » Répondez ensuite à la question du lecteur : pourquoi ce mécanisme, pourquoi ce montant, pourquoi maintenant ? Ne récitez pas tout le business plan ; sélectionnez les pages existantes utiles et proposez leur consultation.",
            "Dans le cas fictif, NDEYE ATELIER explique à un prêteur comment l’équipement soutient une activité et où apparaissent les remboursements dans le scénario prudent. Pour un appel pédagogique fictif, elle décrit les livrables demandés. Elle ne présente pas un impact social non mesuré comme résultat acquis et ne change pas ses chiffres pour plaire au lecteur.",
          ],
          takeaway:
            "Adapter l’argumentaire sélectionne les preuves pertinentes, sans modifier les faits.",
          sources: [],
        },
        {
          id: "pitch-questions",
          title: "Préparer une présentation et répondre aux questions",
          objective: "Présenter une demande claire et reconnaître les informations à confirmer.",
          paragraphs: [
            "Préparez un pitch court : problème et cible, solution, preuve, équipe, modèle existant, usage du financement, prochaine étape et risque principal. Si le financeur impose une durée ou un format, respectez-les ; sinon entraînez-vous sur une version courte et une version détaillée. Gardez quelques pages de preuves accessibles. La qualité de la présentation ne remplace pas l’éligibilité ou les pièces.",
            "Entraînez-vous aux objections : pourquoi ce montant ? que faites-vous en cas de ventes plus faibles ? quelle ressource est confirmée ? quelle preuve soutient cette demande ? Répondez par un fait, une hypothèse explicitée ou « je dois vérifier ce point ». Notez la question et la réponse attendue au lieu d’improviser un taux, une règle juridique ou un rendement.",
            "Faites jouer le lecteur à une personne de confiance : elle doit reformuler votre demande, repérer un risque et retrouver une preuve. Pour NDEYE ATELIER, cas fictif, la répétition révèle que le stock et l’équipement étaient confondus dans le pitch ; elle distingue les usages. Aucun jury réel, avis favorable ou promesse de financement n’est représenté par cet entraînement.",
          ],
          takeaway:
            "Un bon pitch rend la demande compréhensible, documentée et prudente ; savoir dire « à vérifier » renforce sa fiabilité.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Rédigez deux argumentaires courts pour votre même projet : l’un pour un prêt, l’autre pour un appel ou un investisseur conditionnel. Préparez un pitch et trois questions difficiles, avec preuve, hypothèse ou point à vérifier pour chaque réponse.",
        guide:
          "Corrigé indicatif : les faits et montants restent identiques ; seule la priorité des éléments change. Le prêt met en évidence le remboursement, l’appel ses critères publiés, le capital les perspectives et la gouvernance. Chaque version indique usage, étape et risque. Une réponse inconnue reste à vérifier ; aucun rendement garanti ni impact non prouvé ne doit apparaître.",
      },
      quiz: [],
    },
    {
      id: "suivi-securite",
      title: "Suivre la candidature et éviter les promesses trompeuses",
      lessons: [
        {
          id: "depot-suivi",
          title: "Déposer par le bon canal et suivre la candidature",
          objective:
            "Conserver une trace fiable du dépôt et des suites sans confondre réception et accord.",
          paragraphs: [
            "Avant dépôt, contrôlez une dernière fois règlement, calendrier et fuseau horaire éventuel, canal officiel, pièces et version finale. Gardez copie du dossier et preuve de réception ou numéro de suivi si le dispositif en fournit. Les dates et délais de réponse sont à vérifier auprès de l’organisme ; la formation ne promet aucun délai. Un accusé de réception prouve un dépôt, pas une décision favorable.",
            "Tenez un journal : date, canal, référence, version, interlocuteur vérifié, demande complémentaire, prochaine action et statut confirmé. Ne multipliez pas les dépôts identiques si le règlement l’interdit. Une relance doit suivre le canal et les indications de l’organisme. En cas de refus, demandez un retour lorsque cela est prévu et corrigez la prochaine candidature sans considérer un avis pédagogique comme validation officielle.",
            "Dans TERANGA STARTUP, seules les opportunités réellement publiées sont consultables et les candidatures liées suivent leurs statuts dans « Mes candidatures ». Cela ne remplace pas nécessairement le dépôt exigé par un organisme externe et ne garantit pas son accord. Les pièces jointes ne sont pas disponibles dans ce parcours. Après accord externe, relisez la convention et les conditions de versement avant tout engagement ; les modalités non vérifiées restent à clarifier.",
          ],
          takeaway:
            "Réception, sélection, convention et versement sont des étapes distinctes ; conserver les preuves de chacune.",
          sources: [],
        },
        {
          id: "arnaques-verification",
          title: "Repérer les arnaques et protéger ses informations",
          objective:
            "Suspendre une démarche douteuse et vérifier indépendamment l’identité et les conditions.",
          paragraphs: [
            "Les signaux d’alerte comprennent financement garanti sans examen, urgence artificielle, frais pour « débloquer » des fonds sur un compte personnel, demande de mot de passe ou de code à usage unique, identité introuvable et lien imitant un site officiel. Un seul signal justifie de suspendre et vérifier ; il ne suffit pas à prononcer une accusation. Ne transmettez jamais de code secret et ne partagez pas un document sensible via un canal inconnu.",
            "Retrouvez l’adresse officielle indépendamment du message reçu, comparez domaine et règlement, puis demandez confirmation de l’interlocuteur et des frais par ce canal. Vérifiez le statut de l’établissement auprès de l’autorité compétente pour son activité : un logo ou une immatriculation commerciale ne prouve pas une autorisation financière. Tout coût doit être expliqué dans les conditions officielles ; aucun frais administratif n’est déclaré normal par cette formation.",
            "Exemple fictif : NDEYE ATELIER reçoit un message promettant un financement certain après paiement immédiat à un particulier. Elle suspend, ne paie pas et vérifie directement auprès de l’organisme prétendument cité, sans répondre au lien du message. Si elle a déjà partagé une information sensible, elle contacte son prestataire par un canal vérifié pour protéger ses accès et conserve les preuves ; les voies de signalement compétentes sont à vérifier. Ce parcours n’est pas un conseil juridique, fiscal ou financier personnalisé.",
          ],
          takeaway:
            "Aucune promesse ne dispense de vérifier ; suspendre, protéger ses accès et confirmer par un canal indépendant.",
          sources: [],
        },
      ],
      exercise: {
        prompt:
          "Préparez un journal de suivi avec statuts séparés et une procédure de vérification en quatre étapes pour le message fictif. Complétez votre checklist et votre plan 30 jours ; identifiez ce qui empêche encore un dépôt sûr.",
        guide:
          "Corrigé indicatif : le journal distingue préparation, dépôt reçu, complément, décision, convention et versement. Face à la promesse fictive : suspendre sans payer, retrouver la source officielle indépendamment, confirmer identité et conditions, conserver les traces. Un accusé de réception n’est pas un accord. Un coût non confirmé ou un canal douteux reste un blocage, pas une formalité à ignorer.",
      },
      quiz: [],
    },
  ],
};

export const courseFiveQuiz: QuizQuestion[] = [
  {
    id: "five-q1",
    question: "Que déduire des besoins pour calculer le complément à rechercher ?",
    choices: [
      "Toutes les aides imaginées",
      "Les ressources confirmées et utilisables pour les mêmes usages",
      "Le montant maximal d’un appel",
    ],
    correct: 1,
    explanation:
      "Seules les ressources disponibles pour les mêmes usages et la même période réduisent le besoin restant.",
  },
  {
    id: "five-q2",
    question:
      "Avec 900 000 UM de besoins et 300 000 UM confirmées, quel complément fictif rechercher ?",
    choices: ["600 000 UM", "400 000 UM après une aide hypothétique", "1 200 000 UM"],
    correct: 0,
    explanation: "900 000 − 300 000 = 600 000 UM ; une aide non confirmée reste distincte.",
  },
  {
    id: "five-q3",
    question: "Quel engagement distingue principalement un prêt ?",
    choices: [
      "Aucun engagement après réception",
      "Une cession obligatoire de capital",
      "Un remboursement selon le contrat",
    ],
    correct: 2,
    explanation:
      "Le prêt est remboursable ; coût total, calendrier et garanties éventuelles doivent être vérifiés.",
  },
  {
    id: "five-q4",
    question: "Quelle contrepartie faut-il examiner lors d’un investissement en capital ?",
    choices: [
      "La dilution et les droits de décision",
      "Une absence garantie de contraintes",
      "Un prix de concours systématique",
    ],
    correct: 0,
    explanation:
      "Le capital partage la propriété et peut modifier la gouvernance ; les conditions doivent être examinées.",
  },
  {
    id: "five-q5",
    question: "Que prouve la présence d’un programme sur un site institutionnel ?",
    choices: [
      "Son ouverture actuelle garantie",
      "Une piste d’information à vérifier, pas un guichet ouvert",
      "L’éligibilité de tous les projets",
    ],
    correct: 1,
    explanation:
      "Une page institutionnelle ne suffit pas : règlement, calendrier et canal actuels sont à vérifier.",
  },
  {
    id: "five-q6",
    question: "Un critère obligatoire n’est pas satisfait. Quelle décision est prudente ?",
    choices: [
      "Inventer une pièce",
      "Déposer en affirmant l’éligibilité",
      "Clarifier ou ne pas déposer en l’état",
    ],
    correct: 2,
    explanation:
      "L’éligibilité exige les critères et preuves demandés ; elle ne peut être fabriquée.",
  },
  {
    id: "five-q7",
    question: "Comment présenter un retour favorable sur un prototype ?",
    choices: [
      "Comme une commande ferme",
      "Comme un retour de test daté avec ses limites",
      "Comme un financement obtenu",
    ],
    correct: 1,
    explanation: "Un intérêt exprimé n’est ni une commande ni un engagement de financement.",
  },
  {
    id: "five-q8",
    question: "Quel contrôle est nécessaire pour un financement participatif ?",
    choices: [
      "Seulement le nombre de contributeurs",
      "Aucun si le site semble professionnel",
      "Le modèle, le cadre applicable, les frais et les obligations",
    ],
    correct: 2,
    explanation:
      "Don, contrepartie, prêt et capital ont des règles et obligations distinctes à vérifier.",
  },
  {
    id: "five-q9",
    question: "Que signifie un accusé de réception de candidature ?",
    choices: [
      "Le dépôt a été reçu, pas que le financement est accordé",
      "Les fonds sont disponibles",
      "La convention est signée",
    ],
    correct: 0,
    explanation: "Réception, décision, convention et versement sont des étapes différentes.",
  },
  {
    id: "five-q10",
    question:
      "Une personne promet des fonds garantis après paiement immédiat sur son compte. Que faire ?",
    choices: [
      "Payer pour ne pas perdre la place",
      "Suspendre et confirmer par un canal officiel retrouvé indépendamment",
      "Partager un code bancaire pour vérifier",
    ],
    correct: 1,
    explanation:
      "La garantie et l’urgence sont des signaux d’alerte : ne pas payer ou partager de code, vérifier indépendamment.",
  },
];

export const fundingChecklistFields = [
  "Source officielle, règlement, version et date de vérification",
  "Calendrier et canal de dépôt confirmés auprès de l’organisme",
  "Matrice d’éligibilité : critères, preuves et manques",
  "Usage, période, complément demandé et ressources confirmées",
  "Liste exacte des pièces, formats et responsable de chacune",
  "Business plan et tableaux existants : version cohérente",
  "Index de preuves datées et limites des observations",
  "Argumentaire et présentation adaptés au mécanisme",
  "Coûts, risques, engagements et points à clarifier",
  "Copie finale, preuve de réception et journal de suivi",
];
export const fundingThirtyDayPlan = [
  {
    period: "Jours 1 à 7",
    action:
      "Extraire les besoins du business plan, distinguer ressources confirmées et recherchées, définir un scénario réduit et contrôler les premières sources.",
  },
  {
    period: "Jours 8 à 14",
    action:
      "Comparer les mécanismes, vérifier calendrier et éligibilité des pistes, établir la checklist officielle et repérer les pièces manquantes.",
  },
  {
    period: "Jours 15 à 21",
    action:
      "Organiser les preuves et versions, adapter l’argumentaire, répéter le pitch et clarifier coûts, risques et conditions par les canaux officiels.",
  },
  {
    period: "Jours 22 à 30",
    action:
      "Contrôler le dossier ; déposer uniquement si les conditions et le canal sont confirmés, sinon compléter ou reporter. Préparer le suivi sans présumer de décision.",
  },
];
export const fundingResources = [
  {
    name: "DER/FJ — informations institutionnelles",
    url: "https://www.der.sn/",
    note: "Mission et programmes : point de départ pour la recherche, sans confirmation d’ouverture ni de conditions.",
    consultedAt: "12 novembre 2026",
  },
  {
    name: "BCEAO — Expérience du Sénégal en matière d’éducation financière",
    url: "https://www.bceao.int/sites/default/files/inline-files/Exp%C3%A9rience%20du%20S%C3%A9n%C3%A9gal%20en%20mati%C3%A8re%20d%27Education%20financi%C3%A8re.pdf",
    note: "Présentation historique de l’OQSF, atelier des 28–29 octobre 2019 : éducation et protection des clients, pas une offre actuelle ni un canal de contact.",
    consultedAt: "12 novembre 2026",
  },
];

export function fundingGap(needs: number, confirmed: number) {
  return Math.max(0, needs - confirmed);
}

export function courseFiveProgress(completed: string[]) {
  const lessons = courseFive.modules.flatMap((module) => module.lessons);
  const done = lessons.filter((lesson) => completed.includes(lesson.id)).length;
  return {
    done,
    total: lessons.length,
    percent: Math.round((done * 100) / lessons.length),
    modulesDone: courseFive.modules.filter((module) =>
      module.lessons.every((lesson) => completed.includes(lesson.id)),
    ).length,
  };
}

export function courseFiveResult(answers: Record<string, number>) {
  const result = gradeQuiz(courseFiveQuiz, answers);
  return {
    ...result,
    passed: result.complete && (result.correct * 100) / result.total >= courseFivePassPercent,
  };
}
