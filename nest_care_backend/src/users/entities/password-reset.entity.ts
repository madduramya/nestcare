import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, Index } from 'typeorm';
import { User } from '../entities/user.entity'; // adjust path

@Entity()
export class PasswordReset {
  @PrimaryGeneratedColumn() id: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @Index()
  user: User;

  @Column({ nullable: true }) @Index({ unique: true })
  selector?: string;

  @Column({ nullable: true }) tokenHash?: string;
  @Column({ nullable: true }) otpHash?: string;

  @Column({ type: 'timestamptz' }) expiresAt: Date;
  @Column({ type: 'timestamptz', nullable: true }) usedAt?: Date;

  @CreateDateColumn() createdAt: Date;
}
