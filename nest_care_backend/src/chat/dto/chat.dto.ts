// src/chat/dto/chat.dto.ts
import { IsString, MinLength } from 'class-validator';

export class ChatDto {
  @IsString()
  @MinLength(1)
  text!: string;
  
  // @IsString()
  // @MinLength(1)
  // sessionId!: string;

}
