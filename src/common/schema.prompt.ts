export const schemaPromptJson={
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
}