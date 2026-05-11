import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { StatutProjet } from '../common/response.interface';
import { CompanyEntity } from './company.entity';
import { EmployeEntity } from './employe.entity';
import { FactureEntity } from './facture.entity';
import { TransactionEntity } from './transaction.entity';

@Entity('projet')
export class ProjetEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column({ nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: StatutProjet,
    default: StatutProjet.ACTIF,
  })
  statut: StatutProjet;

  @Column({ type: 'date' })
  date_debut: Date;

  @Column({ type: 'date', nullable: true })
  date_fin: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  budget_previsionnel: number;

  @ManyToOne(() => CompanyEntity, (c) => c.projets)
  company: CompanyEntity;

  @ManyToOne(() => EmployeEntity, (e) => e.projets)
  responsable: EmployeEntity;

  @OneToMany(() => FactureEntity, (f) => f.projet)
  factures: FactureEntity[];

  @OneToMany(() => TransactionEntity, (t) => t.projet)
  transactions: TransactionEntity[];
}