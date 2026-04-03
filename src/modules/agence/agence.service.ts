import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { AgenceEntity } from 'src/models/agence.entity';
import { IResponse } from 'src/common/response.interface';
import { CompanyService } from '../company/company.service';


@Injectable()
export class AgenceService {

  constructor(
    @InjectRepository(AgenceEntity) private readonly agenceRepository: Repository<AgenceEntity>,
    private readonly companyService:CompanyService
  )
    {}

async getAgences(companyId:string):Promise<AgenceEntity[]>
  {
 try{
const company=await this.companyService.getCompany(companyId);
const agences=await this.agenceRepository.find({
    where:{company:{id:companyId}}
});
if(agences?.length==0) throw new Error("y a plus d'agences avec cette companyId!");
return agences;
 }catch(err){
    throw err;
 }

 }

}
