import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Twilio } from 'twilio';
import axios from 'axios';
import { schemaPromptJson } from 'src/common/schema.prompt';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ChatResp, IResponse } from 'src/common/response.interface';
import { AuditLogEntity } from 'src/models/audit-log.entity';
import { EmployeEntity } from 'src/models/employe.entity';
import { Parser } from 'json2csv';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ChatBotService {
  
 private client: Twilio;
 private readonly API_URL = 'https://openrouter.ai/api/v1/chat/completions';

  constructor(
    private dataSource: DataSource,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    @InjectRepository(AuditLogEntity) private auditLogRepo: Repository<AuditLogEntity>
  ) {
    this.client = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );

    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }
  }

  async generateCsv(data: any[]): Promise<string> {
    try {
      const parser = new Parser();
      const csv = parser.parse(data);
      const filename = `report_${Date.now()}.csv`;
      const filePath = path.join(process.cwd(), 'temp', filename);
      fs.writeFileSync(filePath, csv);
      return filename;
    } catch (err) {
      console.error('Erreur génération CSV:', err);
      throw err;
    }
  }

  async logAudit(details: {
    question: string;
    sql_query?: string;
    action_type: string;
    status: string;
    error_message?: string;
    whatsapp_number: string;
    employe?: EmployeEntity;
  }) {
    try {
      const log = this.auditLogRepo.create(details);
      await this.auditLogRepo.save(log);
    } catch (err) {
      console.error('Erreur lors de la sauvegarde de l\'audit:', err);
    }
  }

  async setPendingAction(num: string, sql: string, originalQuestion: string) {
    await this.cacheManager.set(`pending_${num}`, { sql, originalQuestion });
  }

  async getPendingAction(num: string): Promise<{ sql: string; originalQuestion: string } | null> {
    return await this.cacheManager.get(`pending_${num}`);
  }

  async clearPendingAction(num: string) {
    await this.cacheManager.del(`pending_${num}`);
  }

  isWriteQuery(sql: string): boolean {
    const upper = sql.trim().toUpperCase();
    return upper.startsWith('INSERT') || upper.startsWith('UPDATE') || upper.startsWith('DELETE');
  }

async handleWhatsapp(num:string,message:string) {
    try{
    if(!num||!message) throw new Error("le messsage ou numero a été vide !")
     console.log('Message reçu de:', num);
     console.log('Contenu:', message);
   
   const mesI= await this.client?.messages?.create({
      from: 'whatsapp:+14155238886',
      to: num,
      body: `${message}`
    });
   return mesI;
    }catch(err){
    throw err;
    }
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
          max_tokens: 600
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPEN_ROUTER_TOKEN}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'MyApp', 
          }
        }
      );
     return response?.data;
    } catch (error) {
      console.error('Erreur OpenRouter:', error?.response?.data || error.message);
      throw new Error('Erreur lors de la génération AI');
    }
  }
  

   async getText2Sql(prompt:string){
      try {
        if(!prompt) throw new Error("le prompt n'est pas encore define!")
      const details1:string=`Génère uniquement une requête SQL MySQL.
         QUESTION UTILISATEUR :
       ${prompt}
  SCHEMA DE LA BASE DE DONNÉES :
  ${JSON.stringify(schemaPromptJson, null, 2)}
RÈGLES IMPORTANTES :
- Utilise uniquement les tables et colonnes du schéma.
- Respecte les relations entre les tables.
- Utilise JOIN si nécessaire.
- Toutes les colonnes id sont des UUID.
- Pour chaque INSERT, générer automatiquement l'id avec UUID().
- Les colonnes obligatoires ne doivent jamais être omises.
- La requête doit être valide en MySQL.
- Ne retourne aucun texte, aucune explication, aucun commentaire, aucun markdown ou balise.
- Retourne uniquement une seule requête SQL valide.
- Échapper les apostrophes SQL avec deux apostrophes ('')
`
          const res=await this.aIgenreate(details1);
          if(!res) throw new Error("il y a une erreur sur le traduction de prompt en sql")
          return res;
       
    } catch (error) {
     throw error;
    }
  }

async getjsonTosql(req: string): Promise<ChatResp> {
  try {
    if (req?.length == 0) throw new Error("la traduction des requêtes ne fonctionne plus");

    // L'exécution SQL renverra une erreur automatiquement (via les triggers) 
    // si les règles budgétaires ou métier ne sont pas respectées.
    const res: any[] = await this.dataSource.query(req);

    const upper = req.trim().toUpperCase();
    const isInsertOrUpdate = upper.startsWith('INSERT') || upper.startsWith('UPDATE');

    if (isInsertOrUpdate) {
      return { data: "Opération effectuée avec succès ✅ (Vérifiée par Triggers SQL)", code: 1 };
    }

    if (!res || res.length == 0) {
      return { data: "il n'y a pas de réponses pour cette question *", code: 0 };
    }

    return { data: res, code: 1 };

  } catch (err) {
    if (err.message && err.message.includes('Erreur :')) {
      return { data: `❌ Action refusée : ${err.message}`, code: -1 };
    }
    return { data: `❌ Erreur SQL : ${err.message}`, code: -1 };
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
-eviter de montre l'identifiant
`;
const res=await this.aIgenreate(promptToText);
if(!res) throw new Error("il n'y a pas des reponses pour ce question *")
  return res;

    }catch(err){
  throw err;
    }
  }


async findEmployeByPhone(phone: string) {
  const cleanPhone = phone?.replace('whatsapp:', '').trim();
  const [employe] = await this.dataSource.query(
    `SELECT id, nom, prenom, role FROM employe WHERE telephone = ?`,
    [cleanPhone]
  );
  return employe ?? null;
}

}
