import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "src/users/entities/user.entity";
import { OTPType } from "../type/otpType";


@Entity()
export class OTP {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, { nullable: false})
    @JoinColumn()
    user: User;

    @Column()
    token: string;  //hashed otp for email verification

    @Column({ type: 'enum', enum: OTPType })
    type: OTPType;

    @Column()
    expiresAt: Date;

    @CreateDateColumn()
    createdAt: Date;

}
