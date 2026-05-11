import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { AccountEntity } from './account.entity';
import { TransactionEntity } from './transaction.entity';

@Entity('budget')
export class BudgetEntity extends BaseEntity {
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montant_alloue: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  montant_utilise: number;

  @Column()
  annee: number;

  @Column()
  periode: string; // mensuel, trimestriel, annuel
 
  @Column({unique:true})
  numero:string

  // Changement clé : Budget → Compte (et non plus Service)
  // Permet le contrôle budgétaire par compte bancaire
  @ManyToOne(() => AccountEntity, (c) => c.budgets)
  compte: AccountEntity;
  
  @OneToMany(()=>TransactionEntity,(t)=>t.budget)
  transactions:TransactionEntity[];
}
