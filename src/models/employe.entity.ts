import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { RoleEmploye } from '../common/response.interface';
import { CompanyEntity } from './company.entity';
import { TransactionEntity } from './transaction.entity';
import { TransfertInterneEntity } from './transfert.entity';
import { ProjetEntity } from './projet.entity';
import { FactureEntity } from './facture.entity';

@Entity('employe')
export class EmployeEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column()
  prenom: string;

  // Utilisé comme identifiant pour l'auth WhatsApp (numéro ↔ rôle)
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

  @ManyToOne(() => CompanyEntity, (c) => c.employes)
  company: CompanyEntity;

  @OneToMany(() => TransactionEntity, (t) => t.creePar)
  transactions: TransactionEntity[];

  @OneToMany(() => TransfertInterneEntity, (t) => t.initiePar)
  transferts: TransfertInterneEntity[];

  @OneToMany(() => ProjetEntity, (p) => p.responsable)
  projets: ProjetEntity[];

  @OneToMany(() => FactureEntity, (f) => f.creePar)
  factures: FactureEntity[];
}