import { EmailService } from "./email.service";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { EmailController } from "./email.controller";

@Module({
    imports: [ConfigModule.forRoot({ isGlobal: true })],
    controllers: [EmailController],
    providers: [EmailService],
    exports: [EmailService]
})

export class EmailModule {}