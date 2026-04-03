
import {
    Column,
    OneToMany,
    ManyToOne,
    Entity,
   
} from 'typeorm';

import { BaseEntity } from './base.entity';
import { ServicesEntity } from './services.entity';
import { CompanyEntity } from './company.entity';





@Entity('agence')
export class AgenceEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column()
  ville: string;

  @Column()
  adresse: string;


  @OneToMany(() => ServicesEntity, s => s.agence)
  services: ServicesEntity[];

  @ManyToOne(() => CompanyEntity, e => e.agences)   
  company: CompanyEntity
 
}