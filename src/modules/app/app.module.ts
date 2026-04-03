import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConnectionConfiguration } from 'src/common/data-source';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BudgetEntity } from 'src/models/budget.entity';
import { EmployeEntity } from 'src/models/employe.entity';
import { AccountEntity } from 'src/models/account.entity';
import { TransactionEntity } from 'src/models/transaction.entity';
import { ServicesEntity } from 'src/models/services.entity';
import { CompanyEntity } from 'src/models/company.entity';
import { AgenceEntity } from 'src/models/agence.entity';
import { ChatBotController } from '../chatbot/chatbot.controller';
import { ChatBotService } from '../chatbot/chatbot.service';
import { AgenceController } from '../agence/agence.controller';
import { CompanyController } from '../company/company.controller';
import { AgenceService } from '../agence/agence.service';
import { CompanyService } from '../company/company.service';


@Module({
   imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync(ConnectionConfiguration),
    TypeOrmModule.forFeature([
   BudgetEntity,
   EmployeEntity,
   AccountEntity,
   TransactionEntity,
   ServicesEntity,
   CompanyEntity,
   AgenceEntity
    ]),
 
  ],
  controllers: [AppController,AgenceController,CompanyController,ChatBotController],
  providers: [AppService,AgenceService,CompanyService,ChatBotService],
})


export class AppModule {}
