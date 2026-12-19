"use strict";

/*
 * Base de données ADR (transport de marchandises dangereuses par route).
 * Fichier purement déclaratif : aucune manipulation du DOM ici.
 * Le rendu est fait dans script.js (buildAdrView et compagnie).
 *
 * Sources : Accord ADR (ONU/CEE), arrêté TMD français, INRS.
 * Les couleurs sont indicatives (elles servent à dessiner les losanges
 * en SVG inline) et ne remplacent pas les étiquettes officielles.
 */

/* ============================================================
 * LES PLAQUES-ÉTIQUETTES DE DANGER (losanges)
 * Liste complète des classes et sous-classes ADR.
 * ============================================================ */

const ADR_LABELS = [
  // ---------- Classe 1 : explosibles ----------
  {
    code: "1",
    label: "Matières et objets explosibles",
    color: "#e87722",
    symbol: "explosion",
    example: "Explosifs, munitions, artifices",
  },
  {
    code: "1.4",
    label: "Matières et objets explosibles (risque mineur)",
    color: "#e87722",
    symbol: "explosion",
    example: "Munitions de petit calibre",
  },
  {
    code: "1.5",
    label: "Matières explosibles très peu sensibles",
    color: "#e87722",
    symbol: "explosion",
    example: "Explosifs industriels",
  },
  {
    code: "1.6",
    label: "Objets extrêmement peu sensibles",
    color: "#e87722",
    symbol: "explosion",
    example: "Objets explosifs très stables",
  },

  // ---------- Classe 2 : gaz ----------
  {
    code: "2.1",
    label: "Gaz inflammable",
    color: "#c8102e",
    symbol: "flamme",
    example: "Propane, butane, hydrogène",
  },
  {
    code: "2.2",
    label: "Gaz non inflammable, non toxique",
    color: "#17803f",
    symbol: "bouteille",
    example: "Oxygène, azote, argon",
  },
  {
    code: "2.3",
    label: "Gaz toxique",
    color: "#ffffff",
    symbol: "tete-mort",
    example: "Chlore, ammoniac",
  },

  // ---------- Classe 3 : liquides inflammables ----------
  {
    code: "3",
    label: "Liquides inflammables",
    color: "#c8102e",
    symbol: "flamme",
    example: "Essence, fioul, alcool",
  },

  // ---------- Classe 4 : solides inflammables ----------
  {
    code: "4.1",
    label: "Matières solides inflammables",
    color: "#c8102e",
    symbol: "flamme",
    example: "Allumettes, charbon, magnésium",
  },
  {
    code: "4.2",
    label: "Matières sujettes à inflammation spontanée",
    color: "#c8102e",
    symbol: "flamme",
    example: "Phosphore blanc, chiffons huilés",
  },
  {
    code: "4.3",
    label: "Matières dangereuses au contact de l'eau",
    color: "#1a5fbf",
    symbol: "flamme",
    example: "Sodium, calcium, carbure de calcium",
  },

  // ---------- Classe 5 : comburants et peroxydes ----------
  {
    code: "5.1",
    label: "Matières comburantes",
    color: "#f6c915",
    symbol: "comburant",
    example: "Eau oxygénée, engrais nitratés",
  },
  {
    code: "5.2",
    label: "Peroxydes organiques",
    color: "#f6c915",
    symbol: "comburant",
    example: "Peroxyde de benzoyle",
  },

  // ---------- Classe 6 : toxiques et infectieux ----------
  {
    code: "6.1",
    label: "Matières toxiques",
    color: "#ffffff",
    symbol: "tete-mort",
    example: "Pesticides, cyanure",
  },
  {
    code: "6.2",
    label: "Matières infectieuses",
    color: "#ffffff",
    symbol: "infectieux",
    example: "Déchets infectieux, prélèvements",
  },

  // ---------- Classe 7 : radioactifs ----------
  {
    code: "7",
    label: "Matières radioactives",
    color: "#ffffff",
    symbol: "radioactif",
    example: "Sources médicales, uranium",
  },

  // ---------- Classe 8 : corrosifs ----------
  {
    code: "8",
    label: "Matières corrosives",
    color: "#ffffff",
    symbol: "corrosif",
    example: "Acide sulfurique, soude",
  },

  // ---------- Classe 9 : divers ----------
  {
    code: "9",
    label: "Matières et objets dangereux divers",
    color: "#ffffff",
    symbol: "divers",
    example: "Batteries lithium, amiante",
  },
];

/* ============================================================
 * CODES DANGER (chiffre du haut de la plaque orange)
 * Le premier chiffre = danger principal, les suivants = dangers
 * secondaires. Un chiffre dédoublé intensifie le danger.
 * ============================================================ */

const ADR_DANGER_CODES = [
  { code: "1", meaning: "Explosion" },
  { code: "2", meaning: "Émanation de gaz" },
  { code: "3", meaning: "Liquide inflammable" },
  { code: "4", meaning: "Solide inflammable" },
  { code: "5", meaning: "Matière comburante" },
  { code: "6", meaning: "Matière toxique ou infectieuse" },
  { code: "7", meaning: "Matière radioactive" },
  { code: "8", meaning: "Matière corrosive" },
  { code: "9", meaning: "Réaction dangereuse spontanée" },
];

/* ============================================================
 * EXEMPLES DE PLAQUES ORANGE COMPLÈTES
 * danger = code danger (chiffres du haut)
 * onu    = numéro ONU (chiffres du bas)
 * ============================================================ */

const ADR_PLATE_EXAMPLES = [
  {
    danger: "33",
    onu: "1203",
    meaning: "Essence — liquide très inflammable",
  },
  {
    danger: "X423",
    onu: "1428",
    meaning: "Sodium — solide inflammable, dangereux au contact de l'eau, eau interdite",
  },
  {
    danger: "266",
    onu: "1017",
    meaning: "Chlore — gaz toxique et comburant",
  },
  {
    danger: "80",
    onu: "1830",
    meaning: "Acide sulfurique — matière corrosive",
  },
  {
    danger: "30",
    onu: "1202",
    meaning: "Gazole — liquide inflammable",
  },
];

/* ============================================================
 * RÈGLES DE LECTURE D'UNE PLAQUE ORANGE
 * Utilisées par la page ADR pour le schéma commenté.
 * ============================================================ */

const ADR_PLATE_RULES = [
  {
    zone: "top",
    label: "Code danger",
    text: "Chiffres du haut : le premier indique le danger principal, les suivants les dangers secondaires. Un chiffre dédoublé intensifie le danger (33 = très inflammable).",
  },
  {
    zone: "bottom",
    label: "Numéro ONU",
    text: "Chiffres du bas : numéro à 4 chiffres qui identifie précisément la matière transportée (1203 = essence).",
  },
  {
    zone: "prefix",
    label: "Préfixe X",
    text: "Si le code danger commence par X, l'eau est interdite comme agent extincteur (risque de réaction dangereuse).",
  },
];

/* ============================================================
 * MARQUAGES COMPLÉMENTAIRES (hors classes 1 à 9)
 * ============================================================ */

const ADR_EXTRA_MARKS = [
  {
    code: "LQ",
    label: "Quantité limitée",
    text: "Marchandises dangereuses conditionnées en quantités limitées (Limited Quantity).",
  },
  {
    code: "EQ",
    label: "Quantité exceptée",
    text: "Marchandises dangereuses en quantité exceptée, soumises à des règles allégées.",
  },
  {
    code: "ENV",
    label: "Danger pour l'environnement",
    text: "Matière dangereuse pour le milieu aquatique (pictogramme poisson/arbre mort).",
  },
  {
    code: "HOT",
    label: "Produits chauds",
    text: "Matière transportée à température élevée (pictogramme thermomètre).",
  },
];
