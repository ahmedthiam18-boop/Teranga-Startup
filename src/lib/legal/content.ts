import { DIAGNOSTIC_REPORT_OFFER, formatFcfa } from "@/lib/diagnostic-offer";
import { LEGAL_SETTINGS, type LegalDocKey } from "./config";

/** A paragraph, a bullet list, or a gap only the owner can fill (shown « À compléter »). */
export type LegalBlock = string | { list: readonly string[] } | { todo: string };
export type LegalSection = { id: string; title: string; blocks: readonly LegalBlock[] };

/** Confirmed value when the owner has set it, otherwise an explicit gap. Never a guess. */
const setting = (value: string | null, missing: string): LegalBlock => value ?? { todo: missing };

const contact = setting(
  LEGAL_SETTINGS.contactEmail && `Contact : ${LEGAL_SETTINGS.contactEmail}`,
  "Adresse de contact de TERANGA STARTUP (pour toute question ou demande relative à ce document).",
);

const cgu: LegalSection[] = [
  {
    id: "objet",
    title: "1. Objet",
    blocks: [
      "Les présentes conditions encadrent l’accès à la plateforme TERANGA STARTUP et son utilisation. La plateforme a pour vocation d’informer, de former, d’orienter et de connecter les acteurs de l’entrepreneuriat au Sénégal.",
      "En créant un compte, vous acceptez ces conditions. La simple consultation des pages publiques ne nécessite pas de compte.",
    ],
  },
  {
    id: "services",
    title: "2. Services proposés",
    blocks: [
      {
        list: [
          "Consultation d’opportunités, d’actualités, de ressources et d’un annuaire de structures de l’écosystème.",
          "TERANGA ACADEMY : formations en ligne en libre accès, avec suivi des leçons terminées pour les comptes connectés.",
          "Diagnostic entrepreneurial : questionnaire et aperçu gratuits ; un rapport complet payant est prévu (voir les conditions générales de vente).",
          "Espace personnel : profil, favoris, candidatures aux opportunités publiées et alertes.",
          "Assistante TÉRA : aide à la navigation et réponses générales, pouvant s’appuyer sur un service d’intelligence artificielle.",
          "Offres professionnelles et de visibilité, sur demande, décrites sur la page Nos offres.",
        ],
      },
      "Les services essentiels destinés aux entrepreneurs sont gratuits. Certains contenus sont des exemples : ils portent la mention « Donnée de démonstration » et ne décrivent pas des personnes, structures ou opportunités réelles.",
    ],
  },
  {
    id: "compte",
    title: "3. Compte utilisateur",
    blocks: [
      "La création d’un compte nécessite une adresse email, un mot de passe, un nom et le choix d’un profil (entrepreneur, startup, investisseur, partenaire ou institution). Le numéro de téléphone est facultatif.",
      "Vous vous engagez à fournir des informations exactes, à garder votre mot de passe confidentiel et à ne pas utiliser le compte d’un tiers. Vous êtes responsable de l’activité réalisée depuis votre compte.",
    ],
  },
  {
    id: "engagements",
    title: "4. Engagements de l’utilisateur",
    blocks: [
      {
        list: [
          "Utiliser la plateforme conformément à sa finalité et aux lois applicables.",
          "Ne pas publier ni transmettre de contenu faux, trompeur, illicite ou portant atteinte aux droits de tiers.",
          "Ne pas tenter d’accéder à des données ou à des espaces qui ne vous sont pas destinés, ni perturber le fonctionnement du service.",
          "Ne pas collecter les données d’autres utilisateurs.",
        ],
      },
    ],
  },
  {
    id: "informations",
    title: "5. Nature des informations et absence de garantie",
    blocks: [
      "Les opportunités, formations, ressources, résultats de diagnostic et réponses de l’assistante sont fournis à titre d’information et d’orientation. Ils ne constituent pas un conseil juridique, fiscal, comptable ou financier personnalisé.",
      "TERANGA STARTUP ne garantit ni l’obtention d’un financement, ni l’éligibilité à un programme, ni la sélection d’une candidature, ni un résultat particulier à l’issue d’un diagnostic ou d’une formation. Les décisions relatives aux opportunités appartiennent aux organismes qui les proposent ; vérifiez toujours les conditions auprès de la source officielle.",
      "Les formations de la TERANGA ACADEMY ne délivrent pas de diplôme ni de certification.",
    ],
  },
  {
    id: "candidatures",
    title: "6. Candidatures et propositions de structures",
    blocks: [
      "Une candidature déposée depuis la plateforme est examinée par l’équipe d’administration ; son dépôt ne vaut pas acceptation. Une structure proposée pour l’annuaire n’est publiée qu’après vérification, sans engagement de publication.",
    ],
  },
  {
    id: "propriete",
    title: "7. Propriété intellectuelle",
    blocks: [
      "Les contenus de la plateforme (textes, formations, visuels, marque et logo TERANGA STARTUP) sont protégés. Ils sont mis à disposition pour un usage personnel ; toute reproduction ou diffusion à d’autres fins nécessite un accord préalable.",
      "Vous conservez vos droits sur les contenus que vous déposez et autorisez leur utilisation pour les besoins du service auquel ils se rapportent.",
    ],
  },
  {
    id: "disponibilite",
    title: "8. Disponibilité et évolution du service",
    blocks: [
      "La plateforme est en cours de développement. Elle est fournie en l’état, sans engagement de disponibilité continue ; des fonctionnalités peuvent être ajoutées, modifiées ou retirées.",
    ],
  },
  {
    id: "suspension",
    title: "9. Suspension et fermeture de compte",
    blocks: [
      "En cas de manquement aux présentes conditions, l’accès au compte peut être suspendu ou fermé. La plateforme ne propose pas encore de suppression automatique de compte depuis l’espace personnel : la demande doit être adressée à l’équipe.",
      contact,
    ],
  },
  {
    id: "donnees",
    title: "10. Données personnelles",
    blocks: [
      "Le traitement de vos données est décrit dans la politique de confidentialité, à consulter séparément.",
    ],
  },
  {
    id: "modifications",
    title: "11. Modification des conditions et droit applicable",
    blocks: [
      "Ces conditions peuvent évoluer. Chaque version est datée ; la version acceptée lors de la création du compte est conservée avec sa date.",
      "Le droit applicable et les modalités de règlement des différends seront précisés à l’issue de la relecture juridique.",
      {
        todo: "Droit applicable, juridiction compétente et modalités de réclamation, à valider par un juriste.",
      },
    ],
  },
];

const privacy: LegalSection[] = [
  {
    id: "principes",
    title: "1. Principes",
    blocks: [
      "Cette politique explique quelles données personnelles TERANGA STARTUP traite, pourquoi, et quels sont vos choix. Elle décrit uniquement les traitements réellement en place sur la plateforme.",
      "TERANGA STARTUP ne vend pas vos données personnelles. Un profil entrepreneur reste privé tant que vous ne choisissez pas de le rendre public.",
      contact,
    ],
  },
  {
    id: "donnees",
    title: "2. Données traitées",
    blocks: [
      {
        list: [
          "Compte : adresse email, mot de passe (géré par le service d’authentification, jamais lisible par l’équipe), nom, téléphone s’il est fourni, profil choisi, version des CGU acceptée et date d’acceptation.",
          "Profil entrepreneur, si vous le remplissez : secteur, stade et description du projet, site web, région, et de façon facultative département et commune, choix de visibilité publique ou privée.",
          "Diagnostic : vos réponses au questionnaire, l’étape atteinte et la date d’achèvement.",
          "Activité dans votre espace : favoris, candidatures et contenu des dossiers déposés, leçons de formation terminées, alertes et leur état de lecture.",
          "Demandes commerciales : organisation, nom du contact, email et message ; demandes d’essai et offres activées.",
          "Proposition d’une structure pour l’annuaire : informations sur la structure et coordonnées transmises dans le formulaire.",
          "Assistante TÉRA : le texte des questions que vous lui posez.",
          "Accès au rapport complet du diagnostic : état du droit d’accès. Aucune donnée de carte ou de moyen de paiement n’est collectée, le paiement en ligne n’étant pas en service.",
        ],
      },
    ],
  },
  {
    id: "finalites",
    title: "3. Finalités",
    blocks: [
      {
        list: [
          "Créer et sécuriser votre compte, et vous envoyer les emails nécessaires à son fonctionnement (confirmation d’adresse, réinitialisation du mot de passe).",
          "Fournir les services demandés : diagnostic et orientation, suivi des formations, favoris, candidatures, alertes.",
          "Traiter les demandes commerciales, les essais et les propositions de structures.",
          "Administrer la plateforme : modération, vérification des contenus et journal des actions d’administration.",
          "Établir des statistiques d’ensemble. Les tableaux de bord internes sont agrégés et masquent les groupes de moins de trois personnes.",
        ],
      },
      "Le fondement juridique de chaque traitement (exécution du service, consentement, intérêt légitime) sera précisé lors de la relecture juridique.",
      { todo: "Fondement juridique de chaque traitement, à valider par un juriste." },
    ],
  },
  {
    id: "assistante",
    title: "4. Assistante TÉRA et intelligence artificielle",
    blocks: [
      "Lorsque l’assistante ne trouve pas de réponse dans ses questions fréquentes, votre question peut être transmise à un service d’intelligence artificielle pour produire une réponse. N’y saisissez pas d’informations sensibles ou confidentielles. L’assistante n’a pas accès à votre espace personnel.",
    ],
  },
  {
    id: "mesure",
    title: "5. Mesure de fréquentation et stockage sur votre appareil",
    blocks: [
      "TERANGA STARTUP tient des compteurs quotidiens d’ouverture des pages publiques et des opportunités publiées. Ces compteurs ne contiennent aucun identifiant de visiteur.",
      "Lorsque le site est servi par l’hébergement Lovable, un outil de mesure d’audience est actif. Il n’utilise pas de cookies, ne stocke rien sur votre appareil, ne conserve pas les adresses IP et ne permet pas de vous identifier. Lovable collecte ces données pour nous. La politique de confidentialité de Lovable (https://lovable.dev/privacy) explique comment elles sont traitées.",
      "Cet outil enregistre : les pages visitées, la provenance des visiteurs, leur pays, leur navigateur, leur système d’exploitation et leur type d’appareil, la durée de la visite, la vitesse de chargement des pages, les erreurs et les clics. Les données détaillées sont conservées 90 jours et les synthèses quotidiennes un an.",
      "Nous enregistrons les clics et autres actions pour chaque visiteur, sauf si votre navigateur envoie un signal Global Privacy Control. Nous comptons des statistiques de visite de base pour chaque visiteur : pages visitées, temps passé, vitesse des pages et erreurs. Cela n’utilise aucun cookie et ne vous identifie pas.",
      "Notre hébergeur dépose un cookie strictement nécessaire. Il garantit que chaque page chargée provient de la même version du site. Il ne contient aucune information vous concernant et expire sous 7 jours.",
      "Lorsque vous êtes connecté, votre session est conservée dans le stockage de votre navigateur afin de vous éviter de vous reconnecter à chaque page. La plateforme n’utilise pas de cookies publicitaires.",
    ],
  },
  {
    id: "destinataires",
    title: "6. Destinataires et prestataires",
    blocks: [
      "Vos données sont accessibles à vous-même, et à l’équipe d’administration pour ce qui est nécessaire au traitement de vos demandes. Les fiches publiées (opportunités, structures vérifiées, profils rendus publics) sont visibles de tous.",
      "La plateforme s’appuie sur des prestataires techniques pour l’hébergement, la base de données, l’authentification et l’intelligence artificielle. Leur liste précise et leur localisation restent à confirmer.",
      setting(
        LEGAL_SETTINGS.hostingAndProcessors,
        "Liste des hébergeurs et prestataires techniques, pays d’hébergement des données et éventuels transferts hors du Sénégal.",
      ),
    ],
  },
  {
    id: "conservation",
    title: "7. Durées de conservation",
    blocks: [
      "Vos données sont conservées tant que votre compte existe. À la fin d’un essai, votre compte et vos données sont conservés ; seuls les avantages payants sont suspendus.",
      setting(
        LEGAL_SETTINGS.retentionPeriods,
        "Durées de conservation par catégorie de données (compte inactif, demandes commerciales, candidatures, journaux d’administration).",
      ),
    ],
  },
  {
    id: "securite",
    title: "8. Sécurité",
    blocks: [
      "L’accès aux données est restreint par des règles appliquées dans la base de données : chaque utilisateur n’accède qu’à ses propres informations privées, et les fonctions d’administration sont réservées aux comptes autorisés. Aucune mesure ne garantit une sécurité absolue.",
    ],
  },
  {
    id: "droits",
    title: "9. Vos droits",
    blocks: [
      "Vous pouvez consulter et modifier les informations de votre profil depuis votre espace. Vous pouvez également demander l’accès à vos données, leur rectification, leur suppression ou vous opposer à un traitement, dans les conditions prévues par la réglementation sénégalaise sur la protection des données personnelles.",
      "L’export et la suppression de compte ne sont pas encore automatisés : ces demandes sont traitées manuellement par l’équipe.",
      contact,
    ],
  },
  {
    id: "evolution",
    title: "10. Évolution de cette politique",
    blocks: [
      "Cette politique sera mise à jour à mesure que la plateforme évolue. Chaque version est datée.",
    ],
  },
];

const cgv = (): LegalSection[] => [
  {
    id: "champ",
    title: "1. Champ d’application",
    blocks: [
      "Les présentes conditions s’appliquent aux services payants de TERANGA STARTUP. Les services essentiels destinés aux entrepreneurs restent gratuits et ne sont soumis à aucun abonnement obligatoire.",
      "À ce jour, aucun paiement en ligne n’est encaissé sur la plateforme et aucun prélèvement automatique n’existe.",
    ],
  },
  {
    id: "services",
    title: "2. Services payants",
    blocks: [
      {
        list: [
          `${DIAGNOSTIC_REPORT_OFFER.name} : ${formatFcfa(DIAGNOSTIC_REPORT_OFFER.priceFcfa)} (${DIAGNOSTIC_REPORT_OFFER.priceNote.toLowerCase()}). Le questionnaire et l’aperçu du diagnostic restent gratuits. Le rapport complet n’est pas encore ouvert à la vente : le paiement en ligne n’est pas disponible.`,
          "Offres professionnelles (structures d’accompagnement, investisseurs, institutions) et offres de visibilité : leur contenu et leurs tarifs figurent sur la page Nos offres.",
        ],
      },
      "Le rapport complet est un outil d’orientation fondé sur vos réponses. Il ne garantit ni un financement, ni une éligibilité, ni un résultat.",
    ],
  },
  {
    id: "tarifs",
    title: "3. Tarifs",
    blocks: [
      "Les tarifs affichés sur la plateforme sont des tarifs de lancement indicatifs, exprimés en FCFA et soumis à devis ou à confirmation. Ils peuvent être modifiés. Seul le montant confirmé par écrit lors de la souscription engage les parties.",
      { todo: "Régime de taxes applicable aux prix affichés, à valider." },
    ],
  },
  {
    id: "souscription",
    title: "4. Demande et souscription",
    blocks: [
      "Une offre professionnelle ou de visibilité se demande depuis la page Nos offres (devis ou démonstration). L’envoi d’une demande n’est pas une commande et n’entraîne aucune obligation de paiement.",
      "L’activation d’une offre est réalisée manuellement par l’équipe, après échange et accord explicite. Les offres professionnelles ne sont proposées qu’aux profils auxquels elles sont destinées.",
    ],
  },
  {
    id: "essai",
    title: "5. Essai gratuit",
    blocks: [
      "Un essai gratuit de 30 jours peut être demandé pour une offre PRO ou INVEST, par un compte qui choisit explicitement cette offre. Il démarre à l’activation de l’offre, après validation par l’équipe. Un seul essai est accordé par compte.",
      "À l’échéance, aucun prélèvement automatique n’a lieu : une souscription explicite est nécessaire pour continuer. Sans souscription, seuls les avantages payants sont suspendus ; le compte et les données sont conservés.",
    ],
  },
  {
    id: "paiement",
    title: "6. Paiement et facturation",
    blocks: [
      setting(LEGAL_SETTINGS.paymentMethods, "Moyens de paiement acceptés et moment du paiement."),
      setting(
        LEGAL_SETTINGS.billingTerms,
        "Modalités de facturation, périodicité et éventuels frais.",
      ),
    ],
  },
  {
    id: "duree",
    title: "7. Durée, résiliation et remboursement",
    blocks: [
      setting(
        LEGAL_SETTINGS.cancellationTerms,
        "Durée d’engagement, renouvellement et modalités de résiliation des offres.",
      ),
      setting(
        LEGAL_SETTINGS.refundPolicy,
        "Conditions de remboursement et, le cas échéant, de rétractation.",
      ),
    ],
  },
  {
    id: "engagements",
    title: "8. Engagements et limites",
    blocks: [
      "Les offres de visibilité donnent lieu à des contenus identifiés comme sponsorisés. Les offres professionnelles n’autorisent pas la vente de données personnelles et ne donnent accès qu’aux profils publics ou pour lesquels un accord a été donné.",
      "TERANGA STARTUP s’engage à fournir les services souscrits avec soin, sans garantir un volume de contacts, de candidatures ou de retombées.",
    ],
  },
  {
    id: "contact",
    title: "9. Réclamations et droit applicable",
    blocks: [
      contact,
      {
        todo: "Droit applicable, juridiction compétente et procédure de réclamation, à valider par un juriste.",
      },
    ],
  },
];

export function legalSections(doc: LegalDocKey): LegalSection[] {
  if (doc === "cgu") return cgu;
  if (doc === "privacy") return privacy;
  return cgv();
}

/** Every gap still shown « À compléter » for a document. */
export function legalTodos(doc: LegalDocKey): string[] {
  const out = new Set<string>();
  for (const s of legalSections(doc))
    for (const b of s.blocks) if (typeof b === "object" && "todo" in b) out.add(b.todo);
  return [...out];
}

export function legalPlainText(doc: LegalDocKey): string {
  return legalSections(doc)
    .flatMap((s) => [
      s.title,
      ...s.blocks.map((b) =>
        typeof b === "string" ? b : "list" in b ? b.list.join("\n") : b.todo,
      ),
    ])
    .join("\n");
}
