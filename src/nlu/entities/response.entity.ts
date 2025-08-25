// src/nlu/entities/response.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { NluIntent } from '../entities/intent.entity';

@Entity({ name: 'nlu_response' })
export class NluResponse {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => NluIntent, (i) => i.responses, { onDelete: 'CASCADE' })
  intent: NluIntent;

  @Column({ type: 'text' }) template: string; // e.g., "Found {{count}} in {{city}}."
  @Column({ type: 'bool', default: true }) active: boolean;
}
