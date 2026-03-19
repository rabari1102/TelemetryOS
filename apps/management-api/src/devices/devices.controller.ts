import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DevicesService } from './devices.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Devices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new IoT device' })
  register(@Body() body: { name: string; type: string; tenantId: string }) {
    return this.devicesService.register(body.tenantId, body.name, body.type);
  }

  @Get()
  @ApiOperation({ summary: 'List all devices for tenant' })
  list() { return this.devicesService.listAll(); }

  @Get(':id')
  @ApiOperation({ summary: 'Get device by ID' })
  getById(@Param('id') id: string) { return this.devicesService.getById(id); }
}
