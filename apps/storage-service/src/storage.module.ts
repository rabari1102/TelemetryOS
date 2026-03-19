import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TimescaleWriterService } from './consumers/timescale.writer';
import { RetentionService } from './retention/retention.service';
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ScheduleModule.forRoot()],
  providers: [TimescaleWriterService, RetentionService],
})
export class StorageModule {}
