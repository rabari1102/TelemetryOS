import { NestFactory } from '@nestjs/core';
import { StorageModule } from './storage.module';
import { Logger } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create(StorageModule);
  await app.listen(process.env.STORAGE_PORT || 3004);
  new Logger('Bootstrap').log('💾 Storage Service started');
}
bootstrap();
