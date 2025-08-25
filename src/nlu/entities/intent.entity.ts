// src/nlu/entities/intent.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { NluPattern } from './pattern.entity';
import { NluResponse } from './response.entity';

@Entity({ name: 'nlu_intent' })
export class NluIntent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string; // e.g., 'providers_in_city'

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'int', default: 0 })
  priority: number;

  // 👇 NEW column to map intent → resolver
  @Column({ type: 'varchar', nullable: true })
  resolver?: string; // e.g., 'providers.byZip'

  @OneToMany(() => NluPattern, (p) => p.intent, { cascade: true })
  patterns: NluPattern[];

  @OneToMany(() => NluResponse, (r) => r.intent, { cascade: true })
  responses: NluResponse[];
}
