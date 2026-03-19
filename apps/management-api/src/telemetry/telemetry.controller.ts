import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TelemetryQueryService } from './telemetry-query.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Telemetry')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('devices/:deviceId/telemetry')
export class TelemetryController {
  constructor(private readonly queryService: TelemetryQueryService) {}

  @Get()
  @ApiOperation({ summary: 'Query device telemetry with time range and aggregation' })
  @ApiQuery({ name: 'metric', required: true })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01T00:00:00Z' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-02T00:00:00Z' })
  @ApiQuery({ name: 'agg', required: false, enum: ['avg','min','max','sum','count'] })
  @ApiQuery({ name: 'interval', required: false, example: '1h' })
  query(
    @Param('deviceId') deviceId: string,
    @Query('metric') metric: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('agg') agg?: string,
    @Query('interval') interval?: string,
  ) {
    return this.queryService.query({ deviceId, metric, from, to, agg, interval });
  }
}
