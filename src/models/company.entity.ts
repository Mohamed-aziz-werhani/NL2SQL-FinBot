import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { AgenceEntity } from './agence.entity';
import { EmployeEntity } from './employe.entity';
import { ClientEntity } from './client.entity';
import { ProjetEntity } from './projet.entity';
 
@Entity('company')
export class CompanyEntity extends BaseEntity {
  @Column()
  nom: string;
 
  @Column({ unique: true })
  siret: string;
 
  @Column()
  secteur: string;
 
  @Column()
  pays: string;
 
  @OneToMany(() => AgenceEntity, (a) => a.company)
  agences: AgenceEntity[];
 
  @OneToMany(() => EmployeEntity, (e) => e.company)
  employes: EmployeEntity[];
 
  @OneToMany(() => ClientEntity, (c) => c.company)
  clients: ClientEntity[];
 
  @OneToMany(() => ProjetEntity, (p) => p.company)
  projets: ProjetEntity[];
}