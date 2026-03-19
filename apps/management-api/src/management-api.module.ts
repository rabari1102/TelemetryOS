import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Device } from './devices/device.entity';
import { DevicesController } from './devices/devices.controller';
import { DevicesService } from './devices/devices.service';
import { TelemetryController } from './telemetry/telemetry.controller';
import { TelemetryQueryService } from './telemetry/telemetry-query.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres', host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'telemetryos',
      entities: [Device], synchronize: process.env.NODE_ENV === 'development',
    }),
    TypeOrmModule.forFeature([Device]),
  ],
  controllers: [DevicesController, TelemetryController],
  providers: [DevicesService, TelemetryQueryService],
})
export class ManagementApiModule {}
