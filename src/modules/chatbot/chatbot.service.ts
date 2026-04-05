import { Injectable } from '@nestjs/common';
import { Twilio } from 'twilio';
import axios from 'axios';
import { schemaPromptJson } from 'src/common/schema.prompt';
import { DataSource } from 'typeorm';
import { ChatResp, IResponse } from 'src/common/response.interface';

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
      body: `${message}`


    });
   return mesI;
    }catch(err){
    throw err;
    }

   /* 

  
    res.status(200).send('OK');*/
  }

  async aIgenreate(details:string)
  {
     try {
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
            'Authorization': `Bearer ${process.env.OPEN_ROUTER_TOKEN}`,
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
  

   async getText2Sql(prompt:string){
      try {
        if(!prompt) throw new Error("le prompt n'est pas encore define!")
           const details: string = `Génère uniquement une requête SQL MySQL. QUESTION UTILISATEUR : ${prompt}. SCHEMA DE LA BASE DE DONNÉES : ${JSON.stringify(schemaPromptJson, null, 2)}. Utilise uniquement les tables et colonnes du schéma, respecte les relations, utilise JOIN si nécessaire. La requête doit être valide en MySQL. Ne retourne aucun texte, aucune explication, aucun commentaire, aucun markdown ou balise. Retourne uniquement une seule requête SQL au format : SELECT ... FROM ... JOIN ... WHERE ...;`;
          const res=await this.aIgenreate(details);
          if(!res) throw new Error("il y a une erreur sur le traduction de prompt en sql")
          return res;
       
    } catch (error) {
     throw error;
    }
  }
  //sql2Text * insere la reponse dans twilio .

  async getjsonTosql(req:string):Promise<ChatResp>{
    try{
     if(req?.length==0) throw new Error("la traduction des requete ne fonctione plus")
      const res:any[]=await this.dataSource.query(req);
     if(res?.length==0||!res) {return {
    data:"il n'y a pas des reponses pour ce question *",
    code:0
   }
  }else{
     return {
    data:res,
    code:1
   }
  
  }

      //if(!res) return "il n'y a pas des reponses pour ce question "
   
    }catch(err){
      throw err;
    }
  }

  async getResToJson(question:string,jsonRes:any[])
  {
    try{
  const promptToText = `
Question: ${question}, Données:${JSON.stringify(jsonRes)} , reformuler une réponse en français de manière claire et naturelle.
- 1 résultat → phrase simple
- plusieurs → liste ou résumé
- aucun → "Aucun résultat trouvé"
Ne parle pas de JSON, SQL ou base de données.
`;
//toujours
const res=await this.aIgenreate(promptToText);
if(!res) throw new Error("il n'y a pas des reponses pour ce question *")
  return res;

    }catch(err){
  throw err;
    }
  }
}
