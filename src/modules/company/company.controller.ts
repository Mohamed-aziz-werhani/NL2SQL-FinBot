import { Controller, Get ,Post,Put,Delete,Req, Param, Query} from '@nestjs/common';
import { Request ,Response} from 'express';
import { CompanyService } from './company.service';



@Controller("company")
export class CompanyController {
  constructor(private readonly companyService:CompanyService 
  ) {} 




}