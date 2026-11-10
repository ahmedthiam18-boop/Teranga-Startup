export const academyVerifiedAt = "2026-11-09";
export const existenceDeclarationDays = 20;
export const academySources = {
  apix: {
    name: "APIX — Bureau de Création d’Entreprise",
    url: "https://investinsenegal.sn/services/creation-dentreprise/",
  },
  ei: {
    name: "APIX — Constitution d’une entreprise individuelle (fiche datée de 2018)",
    url: "https://investinsenegal.sn/wp-content/uploads/2023/07/Constitution-dune-entreprise-individuelle.pdf",
  },
  societies: {
    name: "OHADA — Sociétés commerciales et GIE",
    url: "https://www.ohada.org/droit-des-societes-commerciales-et-du-gie/",
  },
  rccm: {
    name: "OHADA — Droit commercial général",
    url: "https://www.ohada.org/droit-commercial-general/",
  },
  ninea: { name: "DGID — NINEA", url: "https://www.dgid.sn/fiches/ninea" },
  existence: {
    name: "DGID — Déclaration d’existence",
    url: "https://www.dgid.sn/fiches/declaration-existence",
  },
};
export type AcademySource = keyof typeof academySources;
export type QuizQuestion = {
  id: string;
  question: string;
  choices: string[];
  correct: number;
  explanation: string;
};
export type AcademyLesson = {
  id: string;
  title: string;
  objective: string;
  paragraphs: string[];
  takeaway: string;
  sources: AcademySource[];
};
export type AcademyModule = {
  id: string;
  title: string;
  lessons: AcademyLesson[];
  exercise: { prompt: string; guide: string };
  quiz: QuizQuestion[];
};
export const courseTwo: {
  number: number;
  title: string;
  description: string;
  modules: AcademyModule[];
} = {
  number: 2,
  title: "Créer et formaliser son entreprise au Sénégal",
  description:
    "Choisir sa forme juridique, préparer son dossier et organiser ses obligations : un parcours concret pour avancer avec les bons repères.",
  modules: [
    {
      id: "cadrer",
      title: "Cadrer son activité",
      lessons: [
        {
          id: "activite",
          title: "Décrire son projet avant les démarches",
          objective: "Définir ce que votre entreprise fera réellement.",
          paragraphs: [
            "Commencez par une phrase précise : ce que vous vendez, à qui, où et avec quelles ressources. Distinguez votre activité actuelle de vos ambitions futures.",
            "Identifiez les personnes qui porteront le projet, le lieu d’activité et les besoins de financement. Ces éléments préparent votre échange avec le BCE ; ils ne remplacent aucun document administratif.",
          ],
          takeaway:
            "Une fiche projet claire aide à poser les bonnes questions avant de déposer un dossier.",
          sources: ["apix"],
        },
        {
          id: "formalisation",
          title: "Formaliser ne signifie pas tout autoriser",
          objective: "Distinguer création, fiscalité et autorisations d’activité.",
          paragraphs: [
            "L’APIX présente le BCE comme un point d’appui à la formalisation : enregistrement des statuts, déclaration d’ouverture d’établissement, registre de commerce, identifiant fiscal et déclaration d’existence.",
            "N’en déduisez pas que toute activité peut commencer avec ces seuls documents. Avant de démarrer, demandez au service compétent si votre activité nécessite une autorisation particulière. Aucun permis sectoriel n’est attesté par ce cours.",
          ],
          takeaway:
            "La formalisation est une étape ; les exigences propres à votre activité restent à vérifier.",
          sources: ["apix", "existence"],
        },
      ],
      exercise: {
        prompt:
          "Rédigez votre fiche projet : activité, clientèle, lieu, porteurs et deux questions administratives à vérifier.",
        guide:
          "Votre fiche doit distinguer ce que vous savez déjà de ce qui demande confirmation. Exemple pédagogique : une activité de vente alimentaire doit faire vérifier ses exigences propres, sans supposer qu’un NINEA suffit.",
      },
      quiz: [
        {
          id: "q1",
          question: "Que peut-on conclure de la formalisation au BCE ?",
          choices: [
            "Toutes les autorisations sectorielles sont acquises",
            "Des formalités de création sont réalisées ; les autres exigences restent à vérifier",
            "La fiscalité ne s’applique plus",
          ],
          correct: 1,
          explanation:
            "Les missions du BCE ne constituent pas une garantie générale d’autorisation pour toute activité.",
        },
      ],
    },
    {
      id: "forme",
      title: "Choisir sa forme juridique",
      lessons: [
        {
          id: "ei-societe",
          title: "Entreprise individuelle ou société ?",
          objective: "Comprendre la distinction de départ.",
          paragraphs: [
            "L’APIX distingue l’entreprise individuelle, portée par une personne physique, des sociétés. Son catalogue inclut notamment la SARL et la SAS.",
            "Ne choisissez pas uniquement sur une idée de coût ou de rapidité. Comparez les porteurs, les modalités de décision, les besoins d’investissement et les conséquences juridiques avec un professionnel. Le cours ne calcule ni responsabilité personnelle ni régime fiscal pour votre situation.",
          ],
          takeaway:
            "Le choix doit suivre le projet et ses contraintes, pas une promesse de formalité universelle.",
          sources: ["apix", "societies"],
        },
        {
          id: "sarl-sas",
          title: "SARL, SAS : préparer un choix éclairé",
          objective: "Préparer les questions à poser sur une société.",
          paragraphs: [
            "La SARL signifie société à responsabilité limitée ; la SAS, société par actions simplifiée. L’APIX les recense parmi les formes de création. Le droit des sociétés commerciales et du GIE est encadré par un Acte uniforme OHADA.",
            "Avant de finaliser les statuts, clarifiez qui apporte quoi, qui décide, qui représente la société et comment une entrée ou une sortie d’associé sera organisée. Demandez une explication des règles applicables à la forme retenue. Aucun capital minimum ni frais de constitution n’est annoncé ici.",
          ],
          takeaway:
            "Préparez une comparaison et faites confirmer les conséquences de chaque option.",
          sources: ["apix", "societies"],
        },
      ],
      exercise: {
        prompt:
          "Comparez entreprise individuelle et société pour votre projet : porteurs, décisions, apports, questions à poser. Proposez un choix provisoire et sa justification.",
        guide:
          "Il n’y a pas de réponse universelle. Un bon raisonnement cite les besoins du projet et les points à confirmer avec le BCE ou un conseil juridique.",
      },
      quiz: [
        {
          id: "q2",
          question: "Quelle approche convient pour choisir une forme juridique ?",
          choices: [
            "Choisir celle promise comme la plus rapide",
            "Prendre automatiquement une SAS",
            "Comparer les besoins et confirmer les conséquences juridiques",
          ],
          correct: 2,
          explanation:
            "L’existence d’une forme dans le catalogue APIX ne prouve pas qu’elle convient à tous les projets.",
        },
      ],
    },
    {
      id: "dossier",
      title: "Préparer son dossier",
      lessons: [
        {
          id: "pieces-ei",
          title: "Lire une liste officielle de pièces",
          objective: "Construire une checklist sans généraliser une ancienne fiche.",
          paragraphs: [
            "La fiche APIX de constitution d’une entreprise individuelle, datée de 2018 et consultée le 9 novembre 2026, cite deux copies de CNI pour les nationaux ou du passeport pour les étrangers, un casier judiciaire de moins de trois mois ou une déclaration sur l’honneur, et un certificat de résidence.",
            "Elle cite aussi le casier du pays d’origine pour les étrangers et une copie du certificat de mariage. Le dépôt est prévu par le requérant ou un mandataire avec mandat spécial légalisé. Cette fiche ancienne est un repère documentaire : faites confirmer la liste actuelle et l’applicabilité de chaque pièce au BCE avant dépôt. Ses frais et délais ne sont pas repris dans le cours.",
          ],
          takeaway:
            "Vérifiez la date du document, votre situation et la liste en vigueur ; ne transmettez pas vos pièces à TERANGA.",
          sources: ["ei", "apix"],
        },
        {
          id: "pieces-societe",
          title: "Préparer une société et identifier les pièces manquantes",
          objective: "Distinguer dossier de constitution et dossier NINEA.",
          paragraphs: [
            "L’APIX indique que le BCE permet l’enregistrement des statuts. La DGID cite une copie des statuts pour les demandeurs de NINEA constitués sous forme sociétaire.",
            "La fiche NINEA n’est pas la liste complète de constitution d’une SARL ou d’une SAS. Préparez identité des porteurs, projet de statuts et justificatif du siège à discuter, puis demandez la checklist correspondant exactement à votre forme et à votre situation. N’utilisez pas automatiquement la checklist d’une entreprise individuelle.",
          ],
          takeaway:
            "Une liste liée à une démarche ne vaut pas liste complète pour toutes les autres.",
          sources: ["apix", "ninea"],
        },
      ],
      exercise: {
        prompt:
          "Préparez un tableau : pièce ou question, source officielle, applicable à mon cas ?, disponible ?, à confirmer auprès de qui ? Ne copiez aucun numéro d’identité.",
        guide:
          "Séparez les pièces déjà établies des pièces à confirmer. Notez explicitement la date de la fiche APIX et les différences entre constitution et identification fiscale.",
      },
      quiz: [
        {
          id: "q3",
          question: "La fiche NINEA constitue-t-elle le dossier complet de création d’une SAS ?",
          choices: [
            "Non, elle concerne l’identification NINEA",
            "Oui, pour toute société",
            "Oui, seulement à Dakar",
          ],
          correct: 0,
          explanation:
            "Les pièces d’identification fiscale ne doivent pas être présentées comme une checklist complète de constitution.",
        },
      ],
    },
    {
      id: "identifiants",
      title: "Comprendre RCCM et NINEA",
      lessons: [
        {
          id: "rccm",
          title: "Le registre du commerce et du crédit mobilier",
          objective: "Identifier le rôle du RCCM.",
          paragraphs: [
            "RCCM signifie Registre du commerce et du crédit mobilier. Le droit commercial général OHADA organise ce registre et l’immatriculation, notamment des personnes physiques et morales commerçantes.",
            "L’APIX cite la délivrance du registre de commerce dans les missions du BCE. Conservez vos documents reçus et vérifiez la cohérence du nom, de la forme et de l’adresse. Ne confondez pas cette immatriculation avec le NINEA.",
          ],
          takeaway: "RCCM et NINEA correspondent à des fonctions distinctes.",
          sources: ["rccm", "apix"],
        },
        {
          id: "ninea",
          title: "L’identification NINEA",
          objective: "Comprendre l’identification administrative et fiscale.",
          paragraphs: [
            "Selon la DGID, le NINEA est le numéro unique par lequel une personne physique ou morale est enregistrée dans le répertoire des contribuables, établissements et associations.",
            "La fiche DGID cite une demande manuscrite, une pièce d’identité pour les personnes physiques, une copie du certificat d’immatriculation au registre du commerce, un contrat de location ou acte de propriété du lieu d’activité et les statuts pour une société. Elle distingue les demandes auprès du centre fiscal de celles transmises par les agences telles que l’APIX. Confirmez le circuit de votre dossier pour éviter les dépôts inutiles.",
          ],
          takeaway:
            "Le NINEA identifie l’entité ; ce n’est ni une attestation de conformité générale ni une dispense d’impôt.",
          sources: ["ninea"],
        },
      ],
      exercise: {
        prompt:
          "Expliquez à un partenaire la différence entre RCCM et NINEA en deux phrases, puis indiquez les documents que vous devrez conserver.",
        guide:
          "Votre réponse doit relier RCCM à l’immatriculation au registre et NINEA à l’identification dans le répertoire décrit par la DGID.",
      },
      quiz: [
        {
          id: "q4",
          question: "Quelle affirmation est correcte ?",
          choices: [
            "Le NINEA remplace toujours le RCCM",
            "RCCM et NINEA ont des fonctions distinctes",
            "Le RCCM dispense des déclarations fiscales",
          ],
          correct: 1,
          explanation:
            "L’immatriculation commerciale et l’identification décrite par la DGID ne sont pas interchangeables.",
        },
      ],
    },
    {
      id: "obligations",
      title: "Organiser ses obligations après création",
      lessons: [
        {
          id: "existence",
          title: "La déclaration d’existence",
          objective: "Repérer une obligation fiscale et son point de départ.",
          paragraphs: [
            "La DGID définit la déclaration d’existence comme l’information de l’administration fiscale sur la création de l’entreprise et le démarrage d’activités donnant lieu à une obligation déclarative fiscale.",
            `La fiche DGID indique un délai de ${existenceDeclarationDays} jours à compter de l’ouverture de l’établissement ou du commencement de l’exploitation, même si le revenu ou bénéfice imposable est exonéré. Il s’agit d’un délai légal de déclaration, pas d’un délai promis de traitement. Le destinataire est le Centre des services fiscaux territorialement compétent, sauf exception réglementaire.`,
            "La fiche cite un document d’identification, le NINEA et un justificatif de l’adresse ou du siège. Demandez au BCE ce qui a déjà été accompli et au centre fiscal ce qui reste à faire ; conservez les preuves.",
          ],
          takeaway:
            "Notez le vrai point de départ et confirmez les formalités effectuées, sans supposer que tout est automatique.",
          sources: ["existence", "apix"],
        },
        {
          id: "suivi",
          title: "Fiscalité, salariés et suivi administratif",
          objective: "Préparer les confirmations nécessaires après création.",
          paragraphs: [
            "Le régime fiscal et les obligations applicables doivent être confirmés auprès du centre fiscal selon votre situation. Ne déduisez pas un taux ou un calendrier de la seule présence d’un NINEA. Tenez vos documents et vos preuves de déclarations organisés.",
            "Si vous envisagez d’employer du personnel, faites confirmer les formalités auprès de l’Inspection du travail, de la CSS et de l’IPRES. La fiche historique Sénégal Services sur l’IPRES redirige vers un portail qui ne présente plus son contenu ; ses pièces, cotisations et délais ne sont donc pas validés ici. Aucun taux ni délai social n’est annoncé.",
          ],
          takeaway:
            "Créez une liste de questions et un calendrier fondé sur les réponses officielles à votre cas.",
          sources: ["existence", "ninea"],
        },
      ],
      exercise: {
        prompt:
          "Établissez votre suivi : date réelle de début d’activité, déclaration d’existence, interlocuteur fiscal, preuves à conserver et questions liées à un éventuel recrutement.",
        guide:
          "Le délai de déclaration d’existence part de l’ouverture ou du commencement de l’exploitation. Ne renseignez pas une date inventée et n’assimilez pas les 20 jours à un délai de délivrance du NINEA.",
      },
      quiz: [
        {
          id: "q5",
          question: "À quoi correspondent les 20 jours indiqués par la DGID ?",
          choices: [
            "Au délai garanti de création",
            "Au traitement d’une demande NINEA",
            "Au délai de déclaration d’existence depuis l’ouverture ou le commencement de l’exploitation",
          ],
          correct: 2,
          explanation:
            "La DGID fixe un délai de déclaration ; elle ne promet pas ici un délai de traitement.",
        },
      ],
    },
    {
      id: "plan",
      title: "Construire son plan de formalisation",
      lessons: [
        {
          id: "plan-action",
          title: "Transformer les repères en actions",
          objective: "Organiser des étapes adaptées à votre projet.",
          paragraphs: [
            "Rassemblez votre fiche activité, une comparaison des formes, la checklist confirmée par le service compétent et les questions encore ouvertes. Assignez un responsable à chaque action et gardez la référence de la source consultée.",
            "Suivez les actions sans annoncer une date de création garantie : confirmation du dossier, dépôt auprès du service indiqué, vérification des documents reçus, clarification des obligations fiscales et, si nécessaire, sociales ou sectorielles. Une date cible personnelle n’est pas un délai administratif officiel.",
          ],
          takeaway:
            "Un plan utile distingue la prochaine action, son responsable et la confirmation attendue.",
          sources: ["apix", "existence"],
        },
        {
          id: "controle",
          title: "Vérifier avant de démarrer",
          objective: "Identifier ce qui est établi et ce qui reste incertain.",
          paragraphs: [
            "Comparez votre dossier à la checklist officielle confirmée. Vérifiez l’exactitude des documents délivrés et les formalités encore nécessaires pour votre activité. Le cours ne remplace ni une validation du BCE ni un conseil juridique ou fiscal personnalisé.",
            "Les sources ont été consultées le 9 novembre 2026. Elles peuvent évoluer ; consultez-les à nouveau avant votre démarche. Aucun frais ni délai de traitement n’est annoncé dans cette formation. Avoir terminé les leçons ne signifie pas que votre entreprise est créée ou conforme.",
          ],
          takeaway:
            "La fin du cours produit un plan personnel, pas une immatriculation ou une attestation officielle.",
          sources: ["apix", "societies", "existence"],
        },
      ],
      exercise: {
        prompt:
          "Rédigez cinq prochaines actions : action, responsable, service à contacter, preuve attendue et point à confirmer. Terminez par votre première action réalisable.",
        guide:
          "Votre plan doit contenir une vérification des sources, un dossier adapté et un suivi après création. Ne promettez aucun financement, autorisation ou délai officiel.",
      },
      quiz: [
        {
          id: "q6",
          question: "Quel est le résultat de cette formation ?",
          choices: [
            "Un plan de formalisation à confirmer auprès des services compétents",
            "Une immatriculation automatique",
            "Une attestation administrative officielle",
          ],
          correct: 0,
          explanation:
            "TERANGA ACADEMY propose une orientation pédagogique ; aucune démarche n’est transmise aux administrations.",
        },
      ],
    },
  ] satisfies AcademyModule[],
};
export const finalQuiz: QuizQuestion[] = courseTwo.modules.flatMap((module) => module.quiz);
export const formalizationChecklist = [
  "Mon activité et ses porteurs sont décrits",
  "Le choix de forme est motivé et reste à confirmer",
  "La checklist actuelle du dossier est à confirmer ou confirmée",
  "Je distingue RCCM et NINEA",
  "J’ai repéré la déclaration d’existence et son point de départ",
  "Mes questions fiscales, sociales et sectorielles sont listées",
  "Mes prochaines actions et preuves attendues sont définies",
];
export function gradeQuiz(questions: QuizQuestion[], answers: Record<string, number>) {
  const answered = questions.filter((q) => {
    const answer = answers[q.id];
    return (
      answer !== undefined && Number.isInteger(answer) && answer >= 0 && answer < q.choices.length
    );
  }).length;
  return {
    answered,
    total: questions.length,
    correct: questions.filter((q) => answers[q.id] === q.correct).length,
    complete: answered === questions.length,
  };
}
export function lessonProgress(completed: string[]) {
  const lessons = courseTwo.modules.flatMap((m) => m.lessons);
  const done = lessons.filter((l) => completed.includes(l.id)).length;
  return { done, total: lessons.length, percent: Math.round((done / lessons.length) * 100) };
}
