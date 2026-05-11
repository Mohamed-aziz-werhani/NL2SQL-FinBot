import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { StatutFacture } from '../common/response.interface';
import { ClientEntity } from './client.entity';
import { AccountEntity } from './account.entity';
import { ProjetEntity } from './projet.entity';
import { EmployeEntity } from './employe.entity';
import { TransactionEntity } from './transaction.entity';

@Entity('facture')
export class FactureEntity extends BaseEntity {
  @Column({ unique: true })
  numero: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montant_ht: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montant_ttc: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 20 })
  taux_tva: number;

  @Column({
    type: 'enum',
    enum: StatutFacture,
    default: StatutFacture.BROUILLON,
  })
  statut: StatutFacture;

  @Column({ type: 'date' })
  date_emission: Date;

  @Column({ type: 'date' })
  date_echeance: Date;

  @Column({ type: 'date', nullable: true })
  date_paiement: Date;

  @ManyToOne(() => ClientEntity, (c) => c.factures)
  client: ClientEntity;

  // Compte sur lequel le paiement est attendu/reçu
  @ManyToOne(() => AccountEntity, { nullable: true })
  compte: AccountEntity;

  // Projet associé (optionnel)
  @ManyToOne(() => ProjetEntity, (p) => p.factures, { nullable: true })
  projet: ProjetEntity;

  @ManyToOne(() => EmployeEntity, (e) => e.factures)
  creePar: EmployeEntity;

  @OneToMany(() => TransactionEntity, (t) => t.facture)
  transactions: TransactionEntity[];
}