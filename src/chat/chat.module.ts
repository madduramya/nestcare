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

@Module({
  imports: [ProvidersModule,
    NluModule,
    TypeOrmModule.forFeature([
      Provider,
      ChatSession,
      ChatMessage,
    ]),
    CacheModule.register({
      ttl: 300, // default TTL 5 minutes
      max: 500, // optional: max items in memory
    }),
  ], // Import ProvidersModule to access ProvidersService
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
