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
  const test=await this.chatBotService.handleWhatsapp(num,message);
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
return response?.choices?.[0]?.message?.content;
}catch(err){
  return err;
}
}
} 