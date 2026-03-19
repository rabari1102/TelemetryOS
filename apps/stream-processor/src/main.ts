import { NestFactory } from '@nestjs/core';
import { StreamProcessorModule } from './stream-processor.module';
import { Logger } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create(StreamProcessorModule);
  await app.listen(process.env.PROCESSOR_PORT || 3003);
  new Logger('Bootstrap').log('⚡ Stream Processor started');
}
bootstrap();
