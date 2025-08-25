// src/providers/providers.controller.ts
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ProvidersService } from './providers.service';
import { Provider } from './providers.entity';

@Controller('providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  // GET /providers?city=Hyderabad OR /providers?zip=500016
  
  @Get()
  async getAll(
    @Query('city') city?: string,
    @Query('zip') zip?: string,
  ): Promise<Provider[]> {
    if (city) {
      return this.providersService.findByCity(city);
    }
    if (zip) {
      return this.providersService.findByZip(zip);
    }
    return this.providersService.findAll();
  }

  // GET /providers/1 → single care home by ID
  // @Get(':id')
  // async getOne(@Param('id') id: number): Promise<Provider | null> {
  //   return this.providersService.findOne(id);
  // }
}
