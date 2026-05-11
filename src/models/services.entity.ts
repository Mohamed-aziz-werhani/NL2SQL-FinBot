import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { AgenceEntity } from './agence.entity';
import { AccountEntity } from './account.entity';

@Entity('service')
export class ServicesEntity extends BaseEntity {
  @Column()
  nom: string;

  @Column()
  code: string;

  @ManyToOne(() => AgenceEntity, (a) => a.services)
  agence: AgenceEntity;

  @OneToMany(() => AccountEntity, (c) => c.service)
  comptes: AccountEntity[];
}