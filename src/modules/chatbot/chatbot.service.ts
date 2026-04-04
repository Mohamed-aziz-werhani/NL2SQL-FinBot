import { Injectable } from '@nestjs/common';
import { Twilio } from 'twilio';
import axios from 'axios';
import { schemaPromptJson } from 'src/common/schema.prompt';
import { DataSource } from 'typeorm';

@Injectable()
export class ChatBotService {
  
 private client: Twilio;
 private readonly API_URL = 'https://openrouter.ai/api/v1/chat/completions';

  constructor(private dataSource: DataSource) {
    this.client = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
async handleWhatsapp(num:string,message:string) {
    try{
    if(!num||!message) throw new Error("le messsage ou numero a été vide !")
     console.log('Message reçu de:', num);
     console.log('Contenu:', message);
     // Réponse automatique simple
   
   const mesI= await this.client?.messages?.create({
      from: 'whatsapp:+14155238886', // numéro Twilio
      to: num,
      body: `Vous avez envoyé: ${message} `
    });
   return mesI;
    }catch(err){
    throw err;
    }

   /* 

  
    res.status(200).send('OK');*/
  }

   async getText2Sql(prompt:string){
      try {
        if(!prompt) throw new Error("le prompt n'est pas encore define!")
           const details: string = `Génère uniquement une requête SQL MySQL. QUESTION UTILISATEUR : ${prompt}. SCHEMA DE LA BASE DE DONNÉES : ${JSON.stringify(schemaPromptJson, null, 2)}. Utilise uniquement les tables et colonnes du schéma, respecte les relations, utilise JOIN si nécessaire. La requête doit être valide en MySQL. Ne retourne aucun texte, aucune explication, aucun commentaire, aucun markdown ou balise. Retourne uniquement une seule requête SQL au format : SELECT ... FROM ... JOIN ... WHERE ...;`;
      const response = await axios.post(
        this.API_URL,
        {
          model: "anthropic/claude-3-haiku",
          messages: [
            { role: 'user', content: details }
          ],
          max_tokens: 800
        },
        {
          headers: {
            'Authorization': `Bearer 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`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'http://localhost:3000', // optionnel, mais recommandé
            'X-Title': 'MyApp', 
          }
        }
      );

     /* if (response?.data?.choices[0]) {
        return response.data.choices[0].message?.content;
      } else {
        throw new Error('La réponse ne contient pas de données attendues '+response);
      }*/
     return response?.data;
    } catch (error) {
      console.error('Erreur OpenRouter:', error?.response?.data || error.message);
      throw new Error('Erreur lors de la génération AI');
    }
  }
  //sql2Text * insere la reponse dans twilio .

  async getjsonTosql(req:string){
    try{
     if(req?.length==0) throw new Error("la traduction des requete ne fonctione plus")
      const res=this.dataSource.query(req);
     if(!res) throw new Error("il n'y a pas des reponses pour ce question ")
      //if(!res) return "il n'y a pas des reponses pour ce question "
   return res;
    }catch(err){
  throw err;
    }


  }
}
