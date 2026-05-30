import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatBotController } from './chatbot.controller';
import { ChatBotService } from './chatbot.service';
import { AuditLogEntity } from 'src/models/audit-log.entity';
import { EmployeEntity } from 'src/models/employe.entity';

@Module({
  imports: [
    CacheModule.register({
      ttl: 600000, // 10 minutes par défaut pour confirmer
    }),
    TypeOrmModule.forFeature([AuditLogEntity, EmployeEntity]),
  ],
  controllers: [ChatBotController],
  providers: [ChatBotService],
})
export class ChatBotModule {}
 