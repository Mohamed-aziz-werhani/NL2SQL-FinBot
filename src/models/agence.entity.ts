import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { CompanyEntity } from './company.entity';
import { ServicesEntity } from './services.entity';

@Entity('agence')
export class AgenceEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column()
  ville: string;

  @Column()
  adresse: string;

  @ManyToOne(() => CompanyEntity, (c) => c.agences)
  company: CompanyEntity;

  @OneToMany(() => ServicesEntity, (s) => s.agence)
  services: ServicesEntity[];
}