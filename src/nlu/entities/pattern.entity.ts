// src/nlu/entities/pattern.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { NluIntent } from '../entities/intent.entity';

export type PatternType = 'regex' | 'contains' | 'equals';

@Entity({ name: 'nlu_pattern' })
export class NluPattern {
  @PrimaryGeneratedColumn('uuid') 
  id: string;

  @ManyToOne(() => NluIntent, (i) => i.patterns, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'intentId' }) 
  intent: NluIntent;

  @Column() 
  type: PatternType; // 'regex' | 'contains' | 'equals'

  @Column({ type: 'text' }) 
  text: string; // pattern body
}
