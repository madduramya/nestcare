import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { SpeechLog } from '../speech-logs/speech-logs.entity';
import { CreateSpeechLogDto } from '../auth/dto/create-speech-log.dto';

@Injectable()
export class SpeechLogsService {
  constructor(
    @InjectRepository(SpeechLog)
    private readonly repo: Repository<SpeechLog>,
  ) {}

  create(dto: CreateSpeechLogDto) {
    const log = this.repo.create(dto);
    return this.repo.save(log);
  }

  async findAll(filters: any) {
  const where: any = {}; // This will hold WHERE conditions for the query
  const meta: Record<string, any> = {}; // Temporary object for metadata conditions

  if (filters.step !== undefined) {
    meta.step = Number(filters.step);
  }
  if (filters.speechSpeed !== undefined) {
    meta.speechSpeed = String(filters.speechSpeed);
  }

  if (Object.keys(meta).length > 0) {
    where.metadata = meta; // NOTE: this is equality, not JSONB contains
  }

  return this.repo.find({ where, order: { createdAt: 'DESC' } });
}

}
