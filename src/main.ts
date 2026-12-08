import 'reflect-metadata';
import { VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { z } from 'zod';                       // ← เพิ่ม
import { AppModule } from './app.module.js';

async function bootstrap() {
  z.config(z.locales.th());                    // ← เพิ่ม (ก่อนสร้างแอป)

  const app = await NestFactory.create(AppModule);
  app.enableVersioning({ type: VersioningType.URI });
  await app.listen(3000);
}
bootstrap();