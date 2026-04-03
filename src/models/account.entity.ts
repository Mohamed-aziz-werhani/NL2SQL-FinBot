import {
    Column,
    OneToMany,
    ManyToOne,
    Entity,
   
} from 'typeorm';

import { BaseEntity } from './base.entity';
import { ServicesEntity } from './services.entity';
import { TransactionEntity } from './transaction.entity';


@Entity('compte')
export class AccountEntity extends BaseEntity {
  @Column({ unique: true })
  numero: string;

  @Column()
  intitule: string; 

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  solde: number;

  @Column()
  devise: string;

  @Column()
  type: string; // courant, epargne, investissement
/*
  */
 @ManyToOne(() => ServicesEntity, s => s.comptes)
  service: ServicesEntity;

  @OneToMany(() => TransactionEntity, t => t.compte)
  transactions: TransactionEntity[];

}