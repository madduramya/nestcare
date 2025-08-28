import { Module } from '@nestjs/common';
import { SpeechLogsService } from './speech-logs.service';
import { SpeechLogsController } from './speech-logs.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SpeechLog } from './speech-logs.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SpeechLog])],
  providers: [SpeechLogsService],
  controllers: [SpeechLogsController]
})
export class SpeechLogsModule {}
