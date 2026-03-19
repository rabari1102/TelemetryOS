import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TelemetryConsumer } from './consumers/telemetry.consumer';
import { RuleEngineService } from './rules/rule-engine.service';
import { ZScoreDetector } from './anomaly/zscore.detector';
@Module({ imports: [ConfigModule.forRoot({ isGlobal: true })], providers: [TelemetryConsumer, RuleEngineService, ZScoreDetector] })
export class StreamProcessorModule {}
