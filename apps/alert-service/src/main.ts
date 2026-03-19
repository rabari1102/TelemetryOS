import { NestFactory } from '@nestjs/core';
import { AlertModule } from './alert.module';
import { Logger } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create(AlertModule);
  await app.listen(process.env.ALERT_PORT || 3005);
  new Logger('Bootstrap').log('🚨 Alert Service started');
}
bootstrap();
