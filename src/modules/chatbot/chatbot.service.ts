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
 private pendingRequests = new Map<string, string>();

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
          model: /*anthropic/claude-3-haiku*/"anthropic/claude-3-haiku",
          messages: [
            { role: 'user', content: details }
          ],
          max_tokens: 600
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
           const details: string = `Génère uniquement une requête SQL MySQL. QUESTION UTILISATEUR : ${prompt}. SCHEMA DE LA BASE DE DONNÉES : ${JSON.stringify(schemaPromptJson, null, 2)}. 
      Utilise uniquement les tables et colonnes du schéma, 
      respecte les relations, utilise JOIN si nécessaire. La requête doit être valide en MySQL.
      Ne retourne aucun texte, aucune explication, aucun commentaire, 
      aucun markdown ou balise. Retourne uniquement une seule requête SQL au format : SELECT ... FROM ... JOIN ... WHERE ...;`;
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

//validation//
private async resolveSubSelects(sql: string): Promise<string> {
  // Trouve tous les (SELECT ... ) imbriqués dans VALUES
  const subSelectRegex = /\(\s*SELECT\s+[^)]+\)/gi;
  const matches = sql.match(subSelectRegex);
  if (!matches) return sql; // pas de sous-SELECT, rien à faire

  let resolved = sql;
  for (const subQuery of matches) {
    const inner = subQuery.slice(1, -1).trim(); // retire les parenthèses externes
    try {
      const rows = await this.dataSource.query(inner);
      if (rows?.length > 0) {
        const firstValue = Object.values(rows[0])[0] as string;
        // Remplace (SELECT ...) par la vraie valeur entre apostrophes
        resolved = resolved.replace(subQuery, `'${firstValue}'`);
      }
    } catch {
      // sous-SELECT invalide, on laisse tel quel
    }
  }
  return resolved;
}

// ── Extraction robuste : gère les virgules dans les sous-SELECTs ──
private splitValues(valuesStr: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';

  for (const char of valuesStr) {
    if (char === '(') depth++;
    else if (char === ')') depth--;

    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

private extractNumber(sql: string, field: string): number | null {
  // Regex amélioré qui capture même avec des sous-SELECTs
  const colMatch = sql.match(/\(([^)]+)\)\s*VALUES\s*\(([\s\S]+)\)\s*;?\s*$/i);
  if (!colMatch) return null;
  const cols = colMatch[1].split(',').map(c => c.trim().replace(/`/g, ''));
  const vals = this.splitValues(colMatch[2]).map(v => v.replace(/'/g, '').trim());
  const idx = cols.findIndex(c => c.toLowerCase() === field.toLowerCase());
  if (idx === -1) return null;
  const n = Number(vals[idx]);
  return isNaN(n) ? null : n;
}

private extractString(sql: string, field: string): string | null {
  const colMatch = sql.match(/\(([^)]+)\)\s*VALUES\s*\(([\s\S]+)\)\s*;?\s*$/i);
  if (!colMatch) return null;
  const cols = colMatch[1].split(',').map(c => c.trim().replace(/`/g, ''));
  const vals = this.splitValues(colMatch[2]).map(v => v.replace(/'/g, '').trim());
  const idx = cols.findIndex(c => c.toLowerCase() === field.toLowerCase());
  if (idx === -1) return null;
  return vals[idx] ?? null;
}

// ── checkFinancialLogic mis à jour ────────────────────────────
private async checkFinancialLogic(sql: string): Promise<string | null> {
  const upper = sql.trim().toUpperCase();
  const isInsertOrUpdate = upper.startsWith('INSERT') || upper.startsWith('UPDATE');
  if (!isInsertOrUpdate) return null;

  // ✅ Résoudre les sous-SELECTs AVANT d'extraire les valeurs
  const resolvedSql = await this.resolveSubSelects(sql);

  // ── Transaction ──────────────────────────────────────────────
  if (upper.includes('INTO `TRANSACTION`') || upper.includes('INTO TRANSACTION')) {
    const montant = this.extractNumber(resolvedSql, 'montant');
    const type = this.extractString(resolvedSql, 'type');
    const budgetId = this.extractString(resolvedSql, 'budgetId');

    if (montant !== null && type && budgetId) {
      
      // ✅ Récupère le compte via budget (pour CREDIT et DEBIT)
      const [budget] = await this.dataSource.query(
        `SELECT b.compteId, c.solde, c.devise
         FROM budget b
         JOIN compte c ON c.id = b.compteId
         WHERE b.id = ?`,
        [budgetId]
      );

      if (!budget) {
        console.warn(`Budget introuvable pour id: ${budgetId}`);
        return;
      }

      if (type === 'DEBIT') {
        // Diminue le solde du compte
        await this.dataSource.query(
          `UPDATE compte SET solde = solde - ? WHERE id = ?`,
          [montant, budget.compteId]
        );
        // Augmente le montant_utilise du budget précis
        await this.dataSource.query(
          `UPDATE budget SET montant_utilise = montant_utilise + ? WHERE id = ?`,
          [montant, budgetId]
        );

      } else if (type === 'CREDIT') {
        // ✅ CREDIT → crédite le compte lié au budget
        await this.dataSource.query(
          `UPDATE compte SET solde = solde + ? WHERE id = ?`,
          [montant, budget.compteId]
        );
        // ✅ CREDIT → diminue le montant_utilise (remboursement)
        await this.dataSource.query(
          `UPDATE budget SET montant_utilise = GREATEST(montant_utilise - ?, 0) WHERE id = ?`,
          [montant, budgetId]
        );
      }
    }
  }

  // ── Budget ───────────────────────────────────────────────────
  if (upper.includes('INTO `BUDGET`') || upper.includes('INTO BUDGET')) {
    const alloue = this.extractNumber(resolvedSql, 'montant_alloue');
    const utilise = this.extractNumber(resolvedSql, 'montant_utilise') ?? 0;
    const compteId = this.extractString(resolvedSql, 'compteId');

    if (alloue !== null && utilise > alloue)
      return `❌ montant_utilise (${utilise}) ne peut pas dépasser montant_alloue (${alloue})`;

    if (alloue !== null && compteId) {
      const [compte] = await this.dataSource.query(
        `SELECT solde, devise FROM compte WHERE id = ?`, [compteId]
      );
      if (!compte) return `❌ Compte introuvable (id: ${compteId})`;

      // ✅ Somme des budgets déjà alloués sur ce compte
      const [existing] = await this.dataSource.query(
        `SELECT COALESCE(SUM(montant_alloue), 0) as total_alloue FROM budget WHERE compteId = ?`,
        [compteId]
      );
      const totalDejaAlloue = Number(existing.total_alloue);
      const soldeDisponible = Number(compte.solde) - totalDejaAlloue;

      if (alloue > soldeDisponible) {
        return `❌ Budget refusé : montant demandé (${alloue}) dépasse le solde disponible.\n` +
               `   Solde du compte : ${compte.solde} ${compte.devise}\n` +
               `   Déjà alloué sur ce compte : ${totalDejaAlloue} ${compte.devise}\n` +
               `   Reste disponible : ${soldeDisponible} ${compte.devise}`;
      }
    }
  }

  // ── Transfert interne ────────────────────────────────────────
  if (upper.includes('INTO `TRANSFERT_INTERNE`') || upper.includes('INTO TRANSFERT_INTERNE')) {
    const montant = this.extractNumber(resolvedSql, 'montant');
    const sourceId = this.extractString(resolvedSql, 'compteSourceId');
    const destId = this.extractString(resolvedSql, 'compteDestinationId');

    if (sourceId && destId && sourceId === destId)
      return `❌ Le compte source et destination ne peuvent pas être identiques`;

    if (montant !== null && sourceId) {
      const [source] = await this.dataSource.query(
        `SELECT solde, devise FROM compte WHERE id = ?`, [sourceId]
      );
      if (!source) return `❌ Compte source introuvable (id: ${sourceId})`;
      if (montant > Number(source.solde))
        return `❌ Transfert de ${montant} impossible : solde source insuffisant (${source.solde} ${source.devise})`;
    }
  }

  // ── Facture ──────────────────────────────────────────────────
  if (upper.includes('INTO `FACTURE`') || upper.includes('INTO FACTURE')) {
    const ht = this.extractNumber(resolvedSql, 'montant_ht');
    const ttc = this.extractNumber(resolvedSql, 'montant_ttc');
    let tva = this.extractNumber(resolvedSql, 'taux_tva') ?? 20;

    // Si l'IA génère 0.20, 0.055, etc.
    if (tva > 0 && tva < 1) {
  tva = tva * 100;
   }
  /**/


    if (ht !== null && ttc !== null) {
      const ttcAttendu = ht * (1 + tva / 100);
      if (Math.abs(ttc - ttcAttendu) > 0.01)
        return `❌ montant_ttc (${ttc}) incorrect — attendu : ${ttcAttendu.toFixed(2)} (HT ${ht} + TVA ${tva}%)`;
    }
  }

  return null; // ✅ tout valide
}

//--------------------------------------------------//
 private async updateSoldeAfterExecution(sql: string): Promise<void> {
  const upper = sql.trim().toUpperCase();
  const resolvedSql = await this.resolveSubSelects(sql);
 
  // ── Transaction ──────────────────────────────────────────────
  if (upper.includes('INTO `TRANSACTION`') || upper.includes('INTO TRANSACTION')) {
    const montant = this.extractNumber(resolvedSql, 'montant');
    const type = this.extractString(resolvedSql, 'type');
    const budgetId = this.extractString(resolvedSql, 'budgetId');
    const compteId = this.extractString(resolvedSql, 'compteId');
 
    if (montant !== null && type) {
 
      if (type === 'DEBIT' && budgetId) {
        // ✅ Flux : Transaction → Budget → Compte
        // 1. Récupère le compte associé au budget
        const [budget] = await this.dataSource.query(
          `SELECT b.id, b.montant_alloue, b.montant_utilise, b.compteId, c.solde, c.devise
           FROM budget b
           JOIN compte c ON c.id = b.compteId
           WHERE b.id = ?`,
          [budgetId]
        );
 
        if (budget) {
          // 2. Diminue le solde du compte lié au budget
          await this.dataSource.query(
            `UPDATE compte SET solde = solde - ? WHERE id = ?`,
            [montant, budget.compteId]
          );
          // 3. Augmente le montant_utilise du budget précis
          await this.dataSource.query(
            `UPDATE budget SET montant_utilise = montant_utilise + ? WHERE id = ?`,
            [montant, budgetId]
          );
        }
 
      } else if (type === 'DEBIT' && compteId && !budgetId) {
        // Fallback : pas de budget précisé → on débite juste le compte
        await this.dataSource.query(
          `UPDATE compte SET solde = solde - ? WHERE id = ?`,
          [montant, compteId]
        );
 
      } else if (type === 'CREDIT' && compteId) {
        // CREDIT → on crédite le compte directement
        await this.dataSource.query(
          `UPDATE compte SET solde = solde + ? WHERE id = ?`,
          [montant, compteId]
        );
      }
    }
  }
 
  // ── Transfert interne ────────────────────────────────────────
  if (upper.includes('INTO `TRANSFERT_INTERNE`') || upper.includes('INTO TRANSFERT_INTERNE')) {
    const montant = this.extractNumber(resolvedSql, 'montant');
    const sourceId = this.extractString(resolvedSql, 'compteSourceId');
    const destId = this.extractString(resolvedSql, 'compteDestinationId');
    const budgetId = this.extractString(resolvedSql, 'budgetId'); // optionnel
 
    if (montant !== null && sourceId && destId) {
      // Débite le compte source
      await this.dataSource.query(
        `UPDATE compte SET solde = solde - ? WHERE id = ?`,
        [montant, sourceId]
      );
      // Crédite le compte destination
      await this.dataSource.query(
        `UPDATE compte SET solde = solde + ? WHERE id = ?`,
        [montant, destId]
      );
      // Si un budget est précisé, on met à jour son montant_utilise
      if (budgetId) {
        await this.dataSource.query(
          `UPDATE budget SET montant_utilise = montant_utilise + ? WHERE id = ?`,
          [montant, budgetId]
        );
      }
    }
  }
 
  // ── Facture PAYEE → crédite le compte ───────────────────────
  if (upper.includes('UPDATE `FACTURE`') || upper.includes('UPDATE FACTURE')) {
    const statutMatch = sql.match(/statut\s*=\s*'PAYEE'/i);
    if (statutMatch) {
      const whereMatch = sql.match(/WHERE\s+id\s*=\s*'([^']+)'/i);
      if (whereMatch) {
        const factureId = whereMatch[1];
        const [facture] = await this.dataSource.query(
          `SELECT montant_ttc, compteId FROM facture WHERE id = ?`,
          [factureId]
        );
        if (facture?.compteId) {
          await this.dataSource.query(
            `UPDATE compte SET solde = solde + ? WHERE id = ?`,
            [facture.montant_ttc, facture.compteId]
          );
        }
      }
    }
  }
}




  //sql2Text * insere la reponse dans twilio .

  async getjsonTosql1(req:string):Promise<ChatResp>{
    try{

     if(req?.length==0) throw new Error("la traduction des requete ne fonctione plus")
      const erreurFinanciere = await this.checkFinancialLogic(req);
      
    if(erreurFinanciere) { return {
    data: erreurFinanciere,
    code: -1
    };
  }
const res:any[]=await this.dataSource.query(req);
  if(res?.length==0||!res){ 
    return {
    data:"il n'y a pas des reponses pour ce question *",
    code:0
   }
  }else{
    // 3. Mise à jour automatique des soldes
      await this.updateSoldeAfterExecution(req)

    return {
    data:res,
    code:1
   }
  
  }
     /*if(res?.length==0||!res) { return {
    data:"il n'y a pas des reponses pour ce question *",
    code:0
   }
  }else if(erreurFinanciere){ 
    return {
    data: `Cette insertion ou mise à jour n'est pas valide, essayez une autre fois.`,
    code: -1
    };
  }else{

    return {
    data:res,
    code:1
   }
  
  }*/

    
     
    
      

     
  

      //if(!res) return "il n'y a pas des reponses pour ce question "
   
    }catch(err){
      throw err;
    }
  }

async getjsonTosql(req: string): Promise<ChatResp> {
  try {
    if (req?.length == 0) throw new Error("la traduction des requêtes ne fonctionne plus");

    // 1. Vérification financière avant exécution
    const erreurFinanciere = await this.checkFinancialLogic(req);
    if (erreurFinanciere) {
      return { data: erreurFinanciere, code: -1 };
    }

    // 2. Exécution du SQL
    const res: any[] = await this.dataSource.query(req);

    // 3. ✅ Mise à jour des soldes TOUJOURS après exécution réussie
    //    (peu importe si res est vide ou non — INSERT retourne toujours [])
   // await this.updateSoldeAfterExecution(req);

    // 4. Réponse
    const upper = req.trim().toUpperCase();
    const isInsertOrUpdate = upper.startsWith('INSERT') || upper.startsWith('UPDATE');

    if (isInsertOrUpdate) {
      // INSERT/UPDATE ne retourne pas de lignes → message de confirmation
      return { data: "Opération effectuée avec succès ✅", code: 1 };
    }

    if (!res || res.length == 0) {
      return { data: "il n'y a pas de réponses pour cette question *", code: 0 };
    }

    return { data: res, code: 1 };

  } catch (err) {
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
-eviter de montre l'identifiant
`;
//toujours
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


//valdiation de confirmation



   savePendingRequest(phone: string, sql: string) {
  this.pendingRequests.set(phone, sql);
   }

  getPendingRequest(phone: string): string | null {
  return this.pendingRequests.get(phone) || null;
   }

  removePendingRequest(phone: string) {
  this.pendingRequests.delete(phone);
   }

   isConfirmationRequest(sql: string): boolean {

  if (!sql) return false;

  const upper = sql.trim().toUpperCase();

  return (
    upper.startsWith('INSERT') ||
    upper.startsWith('UPDATE') ||
    upper.startsWith('DELETE')
  );
   }

}
