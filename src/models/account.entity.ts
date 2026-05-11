import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { ServicesEntity } from './services.entity';
import { TransactionEntity } from './transaction.entity';
import { BudgetEntity } from './budget.entity';
import { TransfertInterneEntity } from './transfert.entity';

@Entity('compte')
export class AccountEntity extends BaseEntity {
  @Column({ unique: true })
  numero: string;

  @Column()
  intitule: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  solde: number;

  @Column()
  devise: string; // EUR, USD, etc.

  @Column()
  type: string; // courant, epargne, investissement

  @ManyToOne(() => ServicesEntity, (s) => s.comptes)
  service: ServicesEntity;

  // Budget maintenant lié au compte (conformément à la fiche projet)
  @OneToMany(() => BudgetEntity, (b) => b.compte)
  budgets: BudgetEntity[];

  /*@OneToMany(() => TransactionEntity, (t) => t.compte)
  transactions: TransactionEntity[];*/

  @OneToMany(() => TransfertInterneEntity, (t) => t.compteSource)
  transfertsSource: TransfertInterneEntity[];

  @OneToMany(() => TransfertInterneEntity, (t) => t.compteDestination)
  transfertsDestination: TransfertInterneEntity[];
}