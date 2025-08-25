import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('providers')
export class Provider {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  city!: string;

  @Index()
  @Column()
  zip!: string;

  @Column()
  phone!: string;

  @Column({ type: 'int', name: 'pricingPerMonth' })
  pricingPerMonth!: number;
}
