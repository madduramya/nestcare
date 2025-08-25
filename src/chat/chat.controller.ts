// src/chat/chat.controller.ts
import { Body, Controller, Post, Get, Param } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatDto } from './dto/chat.dto';
import { StartChatDto } from './dto/start-chat.dto';
import { AddMessageDto } from './dto/add-message.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Post("message")
  async message(@Body() body: ChatDto) {
    //post request  /chat/message
    return this.chat.handleMessage(body.text ?? "");
  }

//   @Post('start')
//   async start(@Body() dto: StartChatDto) {
//     return this.chat.startSession(dto.customerId);
//   }

//   @Post('message')
// async message(@Body() dto: AddMessageDto) {
//   let sessionId = dto.sessionId;

//   if (!sessionId) {
//     const session = await this.chat.startSession(dto.customerId);
//     sessionId = session.id;
//   }

//   const reply = await this.chat.addMessage(sessionId, dto.text, 'user');
//   return { sessionId, ...reply };
// }

// @Get(':id/history')
// async history(@Param('id') id: string) {
//   return this.chat.getHistory(id);
// }
}
