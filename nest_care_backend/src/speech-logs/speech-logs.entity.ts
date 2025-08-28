// src/speech-logs/entities/speech-log.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("speech_logs")
export class SpeechLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "text" })
  text: string;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>; // Optional extra context

  @CreateDateColumn()
  createdAt: Date;
}
