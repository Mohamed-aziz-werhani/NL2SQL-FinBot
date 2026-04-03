import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyService } from '../company/company.service';
import { CompanyController } from './company.controller';
import { CompanyEntity } from 'src/models/company.entity';


@Module({
  imports: [
    TypeOrmModule.forFeature([
CompanyEntity
  ]),
],
  controllers: [CompanyController],
  providers: [CompanyService],
})
export class AgenceModule { } 