// src/nlu/nlu.module.ts
import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NluIntent } from './entities/intent.entity';
import { NluPattern } from './entities/pattern.entity';
import { NluResponse } from './entities/response.entity';
import { ServiceProviderNLU } from './nlu.service';
import { NluController } from './nlu.controller';

@Module({
  imports: [TypeOrmModule.forFeature([NluIntent, NluPattern, NluResponse])],
  controllers: [NluController],
  providers: [ServiceProviderNLU],
  exports: [ServiceProviderNLU, TypeOrmModule],
})
export class NluModule implements OnModuleInit {
  constructor(private readonly nlu: ServiceProviderNLU) {}
  async onModuleInit() {
    await this.nlu.loadCache();
  }
}
