import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgenceService } from './agence.service';
import { AgenceEntity } from 'src/models/agence.entity';
import { AgenceController } from './agence.controller';
import { CompanyService } from '../company/company.service';


@Module({
  imports: [
    TypeOrmModule.forFeature([
    AgenceEntity
  ]),
],
  controllers: [AgenceController],
  providers: [AgenceService,CompanyService],
})
export class AgenceModule { } 