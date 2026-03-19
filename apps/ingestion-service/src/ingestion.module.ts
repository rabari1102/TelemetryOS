import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MqttService } from './mqtt/mqtt.service';
import { KafkaProducerService } from './kafka/kafka.producer';
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  providers: [MqttService, KafkaProducerService],
})
export class IngestionModule {}
