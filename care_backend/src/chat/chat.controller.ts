import { Body, Controller, Post, Get, Param } from '@nestjs/common';
import { ChatService } from './chat.service';

type MessageBody = {
  text: string;
  sessionId?: string; // client can reuse this to keep the thread
};

@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  /** Send a message. If no sessionId is provided, a new chat_session is created. */
  @Post('message')
  async message(@Body() body: MessageBody) {
    return this.chat.handleMessage(body.text ?? "", body.sessionId);
  }

  /** Load entire conversation for a sessionId (oldest → newest). */
  @Get(':id/history')
  async history(@Param('id') id: string) {
    return this.chat.getHistory(id);
  }
}
