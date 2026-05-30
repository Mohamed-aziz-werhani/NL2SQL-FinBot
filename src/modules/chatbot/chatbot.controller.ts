import { Controller, Post, Body, Res,Req, Get } from '@nestjs/common';
import { Request, response} from 'express';
import { ChatBotService } from './chatbot.service';


@Controller('chat')
export class ChatBotController {

constructor(private readonly chatBotService:ChatBotService) {} 

  @Post()
  async handleWhatsapp(@Req() req: Request) {
    const num = req?.body?.From;
    const message = req?.body?.Body?.trim();
    const lowerMsg = message?.toLowerCase();
    let employe = null;

    try {
      // 1. Validation de l'employé
      employe = await this.chatBotService.findEmployeByPhone(num);
      if (!employe) {
        await this.chatBotService.logAudit({
          question: message,
          action_type: 'UNAUTHORIZED',
          status: 'FAILED',
          error_message: 'Numéro non enregistré',
          whatsapp_number: num
        });
        await this.chatBotService.handleWhatsapp(
          num,
          `❌ Accès refusé. Votre numéro n'est pas enregistré.\nContactez votre administrateur.`,
        );
        return;
      }

      // 2. Vérification s'il y a une action en attente de confirmation
      const pending = await this.chatBotService.getPendingAction(num);

      if (pending) {
        if (lowerMsg === 'oui' || lowerMsg === 'ok' || lowerMsg === 'confirmer') {
          // Exécuter l'action stockée
          const res = await this.chatBotService.getjsonTosql(pending.sql);
          await this.chatBotService.clearPendingAction(num);

          if (res?.code === 1) {
            await this.chatBotService.logAudit({
              question: pending.originalQuestion,
              sql_query: pending.sql,
              action_type: 'CONFIRMATION_YES',
              status: 'SUCCESS',
              whatsapp_number: num,
              employe
            });
            await this.chatBotService.handleWhatsapp(num, `✅ Action confirmée et exécutée.`);
          } else {
            await this.chatBotService.logAudit({
              question: pending.originalQuestion,
              sql_query: pending.sql,
              action_type: 'CONFIRMATION_YES',
              status: 'FAILED',
              error_message: res?.data,
              whatsapp_number: num,
              employe
            });
            await this.chatBotService.handleWhatsapp(num, res?.data);
          }
          return;
        } else if (lowerMsg === 'non' || lowerMsg === 'annuler') {
          await this.chatBotService.clearPendingAction(num);
          await this.chatBotService.logAudit({
            question: pending.originalQuestion,
            sql_query: pending.sql,
            action_type: 'CONFIRMATION_NO',
            status: 'CANCELLED',
            whatsapp_number: num,
            employe
          });
          await this.chatBotService.handleWhatsapp(num, `🚫 Action annulée.`);
          return;
        } else {
          await this.chatBotService.handleWhatsapp(
            num,
            `⚠️ Une action est en attente. Répondez par "Oui" pour confirmer ou "Non" pour annuler.`,
          );
          return;
        }
      }

      // 3. Traduction Langage Naturel -> SQL
      const response = await this.chatBotService.getText2Sql(message);
      const sqlQuery = response?.choices?.[0]?.message?.content;

      if (!sqlQuery) {
        await this.chatBotService.logAudit({
          question: message,
          action_type: 'TEXT2SQL',
          status: 'FAILED',
          error_message: 'SQL non généré',
          whatsapp_number: num,
          employe
        });
        await this.chatBotService.handleWhatsapp(num, "Désolé, je n'ai pas compris votre demande.");
        return;
      }

      // 4. Détection si c'est une écriture (INSERT/UPDATE/DELETE)
      if (this.chatBotService.isWriteQuery(sqlQuery)) {
        // Demander confirmation
        await this.chatBotService.setPendingAction(num, sqlQuery, message);
        await this.chatBotService.logAudit({
          question: message,
          sql_query: sqlQuery,
          action_type: 'CONFIRMATION_PENDING',
          status: 'WAITING',
          whatsapp_number: num,
          employe
        });
        await this.chatBotService.handleWhatsapp(
          num,
          `📝 *Confirmation requise* :\nVous êtes sur le point d'effectuer une modification dans la base.\n\nDemande : "${message}"\n\nRépondez par *Oui* pour valider ou *Non* pour annuler.`,
        );
        return;
      }

      // 5. Cas d'une lecture (SELECT) : Exécution directe
      const res = await this.chatBotService.getjsonTosql(sqlQuery);

      if (res?.code === 0 || res?.code === -1) {
        await this.chatBotService.logAudit({
          question: message,
          sql_query: sqlQuery,
          action_type: 'SELECT',
          status: res?.code === 0 ? 'NO_RESULT' : 'FAILED',
          error_message: res?.code === -1 ? res?.data : null,
          whatsapp_number: num,
          employe
        });
        await this.chatBotService.handleWhatsapp(num, res?.data);
        return;
      }

      // Reformulation de la réponse SELECT en texte naturel
      const respFText = await this.chatBotService.getResToJson(message, res?.data);
      let finalReply = respFText?.choices?.[0]?.message?.content || "Aucun résultat trouvé.";
      
      // 6. Optionnel : Générer un CSV si beaucoup de données
      if (res?.data && res.data.length > 5) {
        const csvFilename = await this.chatBotService.generateCsv(res.data);
        const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
        const downloadUrl = `${baseUrl}/download/${csvFilename}`;
        finalReply += `\n\n📄 *Rapport complet (CSV)* :\n${downloadUrl}`;
      }

      await this.chatBotService.logAudit({
        question: message,
        sql_query: sqlQuery,
        action_type: 'SELECT',
        status: 'SUCCESS',
        whatsapp_number: num,
        employe
      });

      await this.chatBotService.handleWhatsapp(num, finalReply);

    } catch (err) {
      console.error(err);
      await this.chatBotService.logAudit({
        question: message,
        action_type: 'SYSTEM_ERROR',
        status: 'CRITICAL',
        error_message: err.message,
        whatsapp_number: num,
        employe: employe || undefined
      });
      await this.chatBotService.handleWhatsapp(num, "❌ Une erreur technique est survenue.");
    }
  }

@Get()
async testOpenRouter(@Body('prompt') prompt: string){
try{
const response= await this.chatBotService.getText2Sql(prompt);
console.log(response?.choices?.[0]?.message?.content);
const req= response?.choices?.[0]?.message?.content;
const res=await this.chatBotService.getjsonTosql(req);
if(res?.code==0) return res?.data
 const respFText=await this.chatBotService.getResToJson(prompt,res?.data);
 return respFText?.choices?.[0]?.message?.content;
}catch(err){
  return err;
}
}

} 