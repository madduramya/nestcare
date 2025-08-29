import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import { ValidationPipe } from '@nestjs/common';
import "reflect-metadata";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  app.enableCors({
    origin: 'http://localhost:3000',  // ✅ Frontend origin (adjust if needed)
    credentials: true,              
  });

  await app.listen(3001); // or whatever port your backend runs on
  //console.log('🚀 Backend server running on http://localhost:3001');
}
bootstrap();
