export const schemaPromptJson={
  "Company": {
    "fields": {
      "nom": "string",
      "siret": "string (unique)",
      "secteur": "string",
      "pays": "string"
    },
    "relations": {
      "1->*": ["Agence", "Employe"]
    }
  },

  "Agence": {
    "fields": {
      "nom": "string",
      "ville": "string",
      "adresse": "string"
    },
    "relations": {
      "*->1": "Company",
      "1->*": "Service"
    }
  },

  "Service": {
    "fields": {
      "nom": "string",
      "code": "string"
    },
    "relations": {
      "*->1": "Agence",
      "1->*": ["Account", "Budget"]
    }
  },

  "Account": {
    "fields": {
      "numero": "string (unique)",
      "intitule": "string",
      "solde": "decimal(15,2)",
      "devise": "string",
      "type": "string"
    },
    "relations": {
      "*->1": "Service",
      "1->*": "Transaction"
    }
  },

  "Budget": {
    "fields": {
      "montant_alloue": "decimal(15,2)",
      "montant_utilise": "decimal(15,2)",
      "annee": "number",
      "periode": "string"
    },
    "relations": {
      "*->1": "Service"
    }
  },

  "Employe": {
    "fields": {
      "nom": "string",
      "prenom": "string",
      "telephone": "string (unique)",
      "email": "string (unique)",
      "poste": "string",
      "role": "enum"
    },
    "relations": {
      "*->1": "Company",
      "1->*": "Transaction"
    }
  },

  "Transaction": {
    "fields": {
      "montant": "decimal(15,2)",
      "type": "enum",
      "categorie": "string",
      "description": "string",
      "date_operation": "date"
    },
    "relations": {
      "*->1": ["Account", "Employe"]
    }
  }
}