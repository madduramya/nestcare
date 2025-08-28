import { Module } from "@nestjs/common";
import { ChatController } from "./chat.controller";
import { ChatService } from "./chat.service";
import { ProvidersModule } from "src/providers/providers.module";
import { NluModule } from "src/nlu/nlu.module";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Provider } from "src/providers/providers.entity";
import { ChatSession } from "./entities/chat-session.entity";
import { ChatMessage } from "./entities/chat-message.entity";
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-ioredis';
import { ServiceProvider } from "src/service-providers/service-provider.entity";
import { ServiceProvidersModule } from "src/service-providers/service-providers.module";

@Module({
  imports: [ProvidersModule,
    NluModule,
    ServiceProvidersModule,
    TypeOrmModule.forFeature([
      Provider,
      ChatSession,
      ChatMessage,
      ServiceProvider
    ]),
    CacheModule.register({
      store: redisStore,
      host: process.env.REDIS_HOST || 'localhost',
      port: Number(process.env.REDIS_PORT) || 6379,
      ttl: 300, // default TTL 5 minutes
      max: 500, // optional: max items in memory
    }),
  ], // Import ProvidersModule to access ProvidersService
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService]
})
export class ChatModule {}
