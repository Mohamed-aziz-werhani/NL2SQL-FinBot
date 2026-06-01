/*export const schemaPromptJson={
  "Company": {
      "id":"string",
      "nom": "string",
      "siret": "string",
      "secteur": "string",
      "pays": "string"
  },
  "Agence": {
    
      "id":"string",
      "nom": "string",
      "ville": "string",
      "adresse": "string",
      "companyId":"string"
    },
  "Service": {
     "id":"string",
      "nom": "string",
      "code": "string",
      "agenceId":"string"
  },
  "compte": {
    "id":"string",
      "numero": "string (unique)",
      "intitule": "string",
      "solde": "decimal(15,2)",
      "devise": "string",
      "type": "string",
      "serviceId":"string"
  },

  "budget": {
       "id":"string",
      "montant_alloue": "decimal(15,2)",
      "montant_utilise": "decimal(15,2)",
      "annee": "number",
      "periode": "string",
      "compteId":"string"
  },

  "Employe": {
       "id":"string",
      "nom": "string",
      "prenom": "string",
      "telephone": "string (unique)",
      "email": "string (unique)",
      "poste": "string",
      "role": "string",
      "companyId":"string"
  },

  "Transaction": {
       "id":"string",
      "montant": "decimal(15,2)",
      "type": "enum",
      "categorie": "string",
      "description": "string",
      "date_operation": "date",
       "compteId":"string",
       "creePar":"string"  //creePar c'est comme employeId//
  }
}*/

export const schemaPromptJson = {
  Company: {
    id: "string (uuid, PK)",
    nom: "string",
    siret: "string (unique)",
    secteur: "string",
    pays: "string",
    // relations
    agences: "Agence[]",
    employes: "Employe[]",
  },
 
  Agence: {
    id: "string (uuid, PK)",
    nom: "string",
    ville: "string",
    adresse: "string",
    // FK
    companyId: "string (FK → Company.id)",
    // relations
    services: "Service[]",
  },
 
  Service: {
    id: "string (uuid, PK)",
    nom: "string",
    code: "string",
    // FK
    agenceId: "string (FK → Agence.id)",
    // relations
    comptes: "Compte[]",
  },
 
  Compte: {
    id: "string (uuid, PK)",
    numero: "string (unique)",
    intitule: "string",
    solde: "decimal(15,2)",
    devise: "string (ex: EUR, USD)",
    type: "string (ex: courant, epargne, investissement)",
    // FK
    serviceId: "string (FK → Service.id)",
    // relations
    budgets: "Budget[]",
    transfertsSource: "TransfertInterne[]",
    transfertsDestination: "TransfertInterne[]",
  },
 
  Budget: {
    id: "string (uuid, PK)",
     numero: "string (unique)",
    montant_alloue: "decimal(15,2)",
    montant_utilise: "decimal(15,2)",
    annee: "number",
    periode: "string (ex: mensuel, trimestriel, annuel)",
    // FK — relié au COMPTE (et non plus au service)
    compteId: "string (FK → Compte.id)",
  },
 
  Employe: {
    id: "string (uuid, PK)",
    nom: "string",
    prenom: "string",
    telephone: "string (unique) — utilisé pour l'auth WhatsApp",
    email: "string (unique)",
    poste: "string",
    role: "enum: ADMIN | FINANCE_ADMIN | PROJECT_MANAGER | EMPLOYEE",
    // FK
    companyId: "string (FK → Company.id)",
    // relations
    transactions: "Transaction[]",
  },
 
  Client: {
    id: "string (uuid, PK)",
    nom: "string",
    email: "string (unique)",
    telephone: "string",
    adresse: "string",
    // FK
    companyId: "string (FK → Company.id)",
    // relations
    factures: "Facture[]",
  },
 
  Facture: {
    id: "string (uuid, PK)",
    numero: "string (unique)",
    montant_ht: "decimal(15,2)",
    montant_ttc: "decimal(15,2)",
    taux_tva: "decimal(5,2)",
    statut: "enum: BROUILLON | EMISE | PAYEE | ANNULEE",
    date_emission: "date",
    date_echeance: "date",
    date_paiement: "date (nullable)",
    // FKs
    clientId: "string (FK → Client.id)",
    compteId: "string (FK → Compte.id)",
    projetId: "string (FK → Projet.id, nullable)",
    creeParId: "string (FK → Employe.id)",
    // relations
    transactions: "Transaction[]",
  },
 
  Projet: {
    id: "string (uuid, PK)",
    nom: "string",
    description: "string",
    statut: "enum: ACTIF | SUSPENDU | TERMINE | ANNULE",
    date_debut: "date",
    date_fin: "date (nullable)",
    budget_previsionnel: "decimal(15,2)",
    // FK
    companyId: "string (FK → Company.id)",
    responsableId: "string (FK → Employe.id)",
    // relations
    factures: "Facture[]",
    transactions: "Transaction[]",
  },
 
  Transaction: {
    id: "string (uuid, PK)",
    montant: "decimal(15,2)",
    type: "enum: CREDIT | DEBIT | TRANSFERT",
    categorie: "string (ex: cloud, salaire, prestation, remboursement...)",
    description: "string",
    date_operation: "date",
    // FKs
    budgetId: "string (FK → Budget.id)",
    creeParId: "string (FK → Employe.id)",
    factureId: "string (FK → Facture.id, nullable)",
    projetId: "string (FK → Projet.id, nullable)",
  },
 
  TransfertInterne: {
    id: "string (uuid, PK)",
    montant: "decimal(15,2)",
    devise: "string",
    motif: "string",
    statut: "enum: EN_ATTENTE | VALIDE | REJETE",
    date_transfert: "date",
    // FKs
    compteSourceId: "string (FK → Compte.id)",
    compteDestinationId: "string (FK → Compte.id)",
    initiePar: "string (FK → Employe.id)", 
  },
};