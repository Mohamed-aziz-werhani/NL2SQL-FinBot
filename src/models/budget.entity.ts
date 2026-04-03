import {
    Column,
    OneToMany,
    ManyToOne,
    Entity,
   
} from 'typeorm';

import { BaseEntity } from './base.entity';
import { ServicesEntity } from './services.entity';


@Entity('budget')
export class BudgetEntity extends BaseEntity {
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montant_alloue: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montant_utilise: number;

  @Column()
  annee: number;

  @Column()
  periode: string; // mensuel, trimestriel, annuel
  @ManyToOne(() => ServicesEntity, s => s.budgets)
  service: ServicesEntity;
/* */
  
}
