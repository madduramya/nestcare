// src/speech-logs/dto/create-speech-log.dto.ts
import { IsString, IsOptional, IsObject } from "class-validator";

export class CreateSpeechLogDto {
  @IsString()
  text: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
