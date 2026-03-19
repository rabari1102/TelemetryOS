import { NestFactory } from '@nestjs/core';
import { WebsocketModule } from './websocket.module';
import { Logger } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create(WebsocketModule);
  await app.listen(process.env.WS_GATEWAY_PORT || 3002);
  new Logger('Bootstrap').log('🔌 WebSocket Gateway started');
}
bootstrap();
