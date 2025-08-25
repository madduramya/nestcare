// src/chat/dto/add-message.dto.ts
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class AddMessageDto {
  @IsOptional()
  @IsUUID()
  sessionId?: string;

  @IsOptional() // optional if new session is created
  @IsUUID()
  customerId?: string;

  @IsString()
  text: string;
}
