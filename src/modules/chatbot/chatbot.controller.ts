import { Controller, Post, Body, Res,Req, Get } from '@nestjs/common';
import { Request, response} from 'express';
import { ChatBotService } from './chatbot.service';


@Controller('chat')
export class ChatBotController {

constructor(private readonly chatBotService:ChatBotService) {} 

  @Post()
  async handleWhatsapp(@Req() req:Request) {
  try{
  const num=req?.body?.From;
  const message=req?.body?.Body;
 
  //validation 
const employe = await this.chatBotService.findEmployeByPhone(num);

    if (!employe) {
      await this.chatBotService.handleWhatsapp(
        num,
        `❌ Accès refusé. Votre numéro n'est pas enregistré.\nContactez votre administrateur.`
      );
      return;
    }

  ///
  const response= await this.chatBotService.getText2Sql(message);
console.log(response?.choices?.[0]?.message?.content);
const req1= response?.choices?.[0]?.message?.content;
const res=await this.chatBotService.getjsonTosql(req1);
console.log("\ncode : "+res?.code+"\n");
if(res?.code==0||res?.code==-1) {
const test1=await this.chatBotService.handleWhatsapp(num,res?.data);
 if(!test1) throw new Error("error in twilo");
 return test1;
}
 const respFText=await this.chatBotService.getResToJson(message,res?.data);
 //
  const test=await this.chatBotService.handleWhatsapp(num,respFText?.choices?.[0]?.message?.content);
  if(!test) throw new Error("error in twilo");
  
  return test;
  }catch(err){
    throw err;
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