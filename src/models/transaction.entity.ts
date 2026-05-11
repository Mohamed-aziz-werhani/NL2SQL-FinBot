import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { TransactionType } from '../common/response.interface';
import { AccountEntity } from './account.entity';
import { EmployeEntity } from './employe.entity';
import { FactureEntity } from './facture.entity';
import { ProjetEntity } from './projet.entity';
import { BudgetEntity } from './budget.entity';

@Entity('transaction')
export class TransactionEntity extends BaseEntity {
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montant: number;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column()
  categorie: string; // cloud, salaire, prestation, remboursement...

  @Column()
  description: string;

  @Column({ type: 'date' })
  date_operation: Date;

  @ManyToOne(() => BudgetEntity, (b) => b.transactions)
  budget: BudgetEntity;

  @ManyToOne(() => EmployeEntity, (e) => e.transactions)
  creePar: EmployeEntity;

  // Lien optionnel vers une facture (validation paiement vs facture)
  @ManyToOne(() => FactureEntity, (f) => f.transactions, { nullable: true })
  facture: FactureEntity;

  // Lien optionnel vers un projet (analytique par projet)
  @ManyToOne(() => ProjetEntity, (p) => p.transactions, { nullable: true })
  projet: ProjetEntity;
}