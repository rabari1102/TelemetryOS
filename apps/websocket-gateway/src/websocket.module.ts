import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TelemetryGateway } from './gateways/telemetry.gateway';
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  providers: [TelemetryGateway],
})
export class WebsocketModule {}
