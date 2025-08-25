import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { SpeechLogsService } from './speech-logs.service';
import { CreateSpeechLogDto } from '../auth/dto/create-speech-log.dto';

@Controller('speech-logs')
export class SpeechLogsController {
  constructor(private readonly service: SpeechLogsService) {}

  @Post()
  create(@Body() dto: CreateSpeechLogDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() query: any) {
    return this.service.findAll(query);
  }
}
