import { Controller, Get ,Post,Put,Delete,Req, Param, Query} from '@nestjs/common';
import { Request ,Response} from 'express';
import { AgenceService } from './agence.service';
import { IResponse } from 'src/common/response.interface';
import { AgenceEntity } from 'src/models/agence.entity';


@Controller("agence")
export class AgenceController {
  constructor(private readonly agenceService:AgenceService 
  ) {} 

@Get("/:companyId")
async howManyAgencewithCom(@Param('companyId') companyId: string):Promise<IResponse<AgenceEntity[]>>
{
const agences=await this.agenceService.getAgences(companyId);

return {
    data:agences,
    status:{
        code:200,
        message:"les agences sont bien extracte"
    }
}
}


}