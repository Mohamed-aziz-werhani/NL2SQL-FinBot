import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { CompanyEntity } from './company.entity';
import { FactureEntity } from './facture.entity';

@Entity('client')
export class ClientEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  telephone: string;

  @Column({ nullable: true })
  adresse: string;

  @ManyToOne(() => CompanyEntity, (c) => c.clients)
  company: CompanyEntity;

  @OneToMany(() => FactureEntity, (f) => f.client)
  factures: FactureEntity[];
}