import { NestFactory } from '@nestjs/core';
import { IngestionModule } from './ingestion.module';
import { Logger } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create(IngestionModule);
  await app.listen(process.env.INGESTION_PORT || 3001);
  new Logger('Bootstrap').log('📥 Ingestion Service started');
}
bootstrap();
