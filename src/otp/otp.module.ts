import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OTP } from "./entities/otp.entity";
import { OTPService } from "./otp.service";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule } from "@nestjs/config";

@Module({
    imports: [TypeOrmModule.forFeature([OTP]), 
    JwtModule,
    ConfigModule],
    providers: [OTPService],
    exports: [OTPService]
})

export class OTPModule{}