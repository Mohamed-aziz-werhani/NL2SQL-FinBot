import {
    Column,
    OneToMany,
    ManyToOne,
    Entity,
   
} from 'typeorm';

import { BaseEntity } from './base.entity';
import { TransactionType } from 'src/common/response.interface';
import { AccountEntity } from './account.entity';
import { EmployeEntity } from './employe.entity';


@Entity('transaction')
export class TransactionEntity extends BaseEntity {
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montant: number;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column()
  categorie: string;

  @Column()
  description: string;

  @Column({ type: 'date' })
  date_operation: Date;

  @ManyToOne(() => AccountEntity, c => c.transactions)
  compte: AccountEntity;
  
  @ManyToOne(() => EmployeEntity, e => e.transactions)
  creePar: EmployeEntity;

  
 }