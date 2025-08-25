import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { User } from 'src/users/entities/user.entity';
import { ProfileModule } from './profile/profile.module';
import { ConfigModule } from '@nestjs/config';
import { SpeechLogsModule } from './speech-logs/speech-logs.module';
import { SpeechLog } from './speech-logs/speech-logs.entity';
import { OTP } from './otp/entities/otp.entity';
import { EmailModule } from './email/email.module';
import { OTPModule } from './otp/otp.module';
import { ChatModule } from './chat/chat.module';
import { Provider } from './providers/providers.entity';
import { NluModule } from './nlu/nlu.module';
import { NluIntent } from './nlu/entities/intent.entity';
import { NluPattern } from './nlu/entities/pattern.entity';
import { NluResponse } from './nlu/entities/response.entity';
import { ChatSession } from './chat/entities/chat-session.entity';
import { ChatMessage } from './chat/entities/chat-message.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [User, OTP, SpeechLog, Provider, NluIntent, NluPattern, NluResponse, ChatSession, ChatMessage],
      synchronize: true,
      autoLoadEntities: true,
    }),
    UsersModule,
    AuthModule,
    ProfileModule,
    SpeechLogsModule,
    EmailModule,
    OTPModule,
    ChatModule,
    NluModule
  ],
})
export class AppModule {}

