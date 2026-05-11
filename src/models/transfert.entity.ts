import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { StatutTransfert } from '../common/response.interface';
import { AccountEntity } from './account.entity';
import { EmployeEntity } from './employe.entity';

@Entity('transfert_interne')
export class TransfertInterneEntity extends BaseEntity {
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montant: number;

  @Column()
  devise: string;

  @Column()
  motif: string;

  @Column({
    type: 'enum',
    enum: StatutTransfert,
    default: StatutTransfert.EN_ATTENTE,
  })
  statut: StatutTransfert;

  @Column({ type: 'date' })
  date_transfert: Date;

  @ManyToOne(() => AccountEntity, (c) => c.transfertsSource)
  compteSource: AccountEntity;

  @ManyToOne(() => AccountEntity, (c) => c.transfertsDestination)
  compteDestination: AccountEntity;

  @ManyToOne(() => EmployeEntity, (e) => e.transferts)
  initiePar: EmployeEntity;
}