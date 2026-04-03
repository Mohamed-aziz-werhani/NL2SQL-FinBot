import {
    Column,
    OneToMany,
    ManyToOne,
    Entity,
   
} from 'typeorm';

import { BaseEntity } from './base.entity';

import { RoleEmploye } from 'src/common/response.interface';
import { CompanyEntity } from './company.entity';
import { TransactionEntity } from './transaction.entity';

@Entity('employe')
export class EmployeEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column()
  prenom: string;

  @Column({ unique: true })
  telephone: string;

  @Column({ unique: true })
  email: string;

  @Column()
  poste: string;

  @Column({
    type: 'enum',
    enum: RoleEmploye,
    default: RoleEmploye.EMPLOYEE,
  })
  role: RoleEmploye;

  @ManyToOne(() => CompanyEntity, e => e.employes)
  company: CompanyEntity;

  @OneToMany(() => TransactionEntity, t => t.creePar)
  transactions: TransactionEntity[];
/* 

   */
 
}
