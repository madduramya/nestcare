import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Provider } from './providers.entity';
import { ProvidersService } from './providers.service';
import { ProvidersController } from './providers.controller';
import { ServiceProvider } from 'src/service-providers/service-provider.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Provider, ServiceProvider])],
  controllers: [ProvidersController],
  providers: [ProvidersService],
  exports: [ProvidersService],
})
export class ProvidersModule {}
