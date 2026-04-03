
import {
    Column,
    OneToMany,
    ManyToOne,
    Entity,
   
} from 'typeorm';

import { BaseEntity } from './base.entity';
import { AccountEntity } from './account.entity';
import { BudgetEntity } from './budget.entity';
import { AgenceEntity } from './agence.entity';


@Entity('service')
export class ServicesEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column()
  code: string;

  @ManyToOne(() => AgenceEntity, a => a.services)
  agence: AgenceEntity; 

  @OneToMany(() => AccountEntity, c => c.service)
  comptes: AccountEntity[];
 @OneToMany(() => BudgetEntity, b => b.service)
  budgets: BudgetEntity[];
  

 /* */ 
}