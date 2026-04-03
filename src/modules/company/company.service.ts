import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { AgenceEntity } from 'src/models/agence.entity';
import { IResponse } from 'src/common/response.interface';
import { CompanyEntity } from 'src/models/company.entity';


@Injectable()
export class CompanyService {

  constructor(
    @InjectRepository(CompanyEntity) private readonly companyRepository: Repository<CompanyEntity>
  )
    {}

   async getCompany(companyId:string):Promise<CompanyEntity>
   {
    try{
const company=await this.companyRepository.findOne({
    where:{id:companyId}
   });

   if(!company) throw new Error("this company not found!");
return company;

    }catch(err){
        throw err;
    }

   } 
}