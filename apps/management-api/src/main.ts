import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ManagementApiModule } from './management-api.module';
async function bootstrap() {
  const app = await NestFactory.create(ManagementApiModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const config = new DocumentBuilder().setTitle('TelemetryOS API').setDescription('IoT Device Management & Telemetry Query API').setVersion('1.0.0').addBearerAuth().build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
  await app.listen(process.env.MANAGEMENT_API_PORT || 3000);
  new Logger('Bootstrap').log('🖥️  Management API started → http://localhost:3000/api/docs');
}
bootstrap();
