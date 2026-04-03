import { Module } from '@nestjs/common';
import { ConnectionConfiguration } from 'src/common/data-source';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatBotController } from './chatbot.controller';
import { ChatBotService } from './chatbot.service';


@Module({
  controllers: [ChatBotController],
  providers: [ChatBotService],
})


export class ChatBotModule {} 