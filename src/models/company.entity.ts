
import {
    Column,
    OneToMany,
    ManyToOne,
    Entity,
   
} from 'typeorm';

import { BaseEntity } from './base.entity';
import { AgenceEntity } from './agence.entity';
import { EmployeEntity } from './employe.entity';


@Entity('company')
export class CompanyEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column({ unique: true })
  siret: string;

  @Column()
  secteur: string;

  @Column()
  pays: string;

  @OneToMany(() => AgenceEntity, a => a.company)
  agences: AgenceEntity[];
  @OneToMany(() => EmployeEntity, e => e.company)
  employes: EmployeEntity[];
 /*

  */
}