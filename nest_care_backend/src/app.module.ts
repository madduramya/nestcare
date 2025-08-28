import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { User } from 'src/users/entities/user.entity';
import { ProfileModule } from './profile/profile.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SpeechLogsModule } from './speech-logs/speech-logs.module';
import { SpeechLog } from './speech-logs/speech-logs.entity';
import { OTP } from './otp/entities/otp.entity';
import { EmailModule } from './email/email.module';
import { OTPModule } from './otp/otp.module';
import { ChatModule } from './chat/chat.module';
import { Provider } from './providers/providers.entity';
import { NluModule } from './nlu/nlu.module';
import { ChatSession } from './chat/entities/chat-session.entity';
import { ChatMessage } from './chat/entities/chat-message.entity';

import { CacheModule, CacheModuleOptions } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { DebugCacheModule } from './_debug/debug-cache.module';
import { RedisProbeModule } from './_debug/redis-probe.module';
import { ServiceProvider } from './service-providers/service-provider.entity';
import { ServiceProvidersModule } from './service-providers/service-providers.module';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env'  }),
    CacheModule.registerAsync<CacheModuleOptions>({
    isGlobal: true,
    inject: [ConfigService],
    useFactory: async (cfg: ConfigService) => {
    const wantRedis = cfg.get('CACHE_STORE', 'memory') === 'redis';
    const ttlMs = parseInt(cfg.get('CACHE_TTL_SECONDS', '300'), 10) * 1000;

    if (!wantRedis) {
      console.warn('[Cache] Using in-memory cache (CACHE_STORE!=redis)');
      return { ttl: ttlMs };
    }

    try {
      const store = await redisStore({
        url: cfg.get<string>('REDIS_URL') || undefined,
        socket: {
          host: cfg.get('REDIS_HOST', '127.0.0.1'),
          port: parseInt(cfg.get('REDIS_PORT', '6379'), 10),
          // Backoff so it doesn’t hammer the port
          reconnectStrategy: (retries: number) => Math.min(retries * 100, 2000),
        },
        password: cfg.get<string>('REDIS_PASSWORD') || undefined,
        // If DB selection fails for your client, change to "db"
        database: parseInt(cfg.get('REDIS_DB', '0'), 10),
        keyPrefix: 'carehome:',
      });

      console.log(
        `[Cache] Connected to Redis @ ${cfg.get('REDIS_HOST')}:${cfg.get('REDIS_PORT')} (db ${cfg.get('REDIS_DB','0')})`
      );

        return { ttl: ttlMs, store };
      } catch (err) {
        //console.error('[Cache] Redis init failed, falling back to memory:', err?.message || err);
        return { 
          ttl: ttlMs 
        }; // <- memory fallback so the app still boots
      }
    },
  }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [User, OTP, SpeechLog, Provider, ChatSession, ChatMessage, ServiceProvider],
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
    NluModule,
    DebugCacheModule,
    RedisProbeModule,
    ServiceProvidersModule
  ],
})
export class AppModule {}
