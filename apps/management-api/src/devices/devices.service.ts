import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Device } from './device.entity';
import { generateApiKey, hashApiKey } from '@telemetryos/shared-auth';

@Injectable()
export class DevicesService {
  private readonly logger = new Logger(DevicesService.name);
  constructor(@InjectRepository(Device) private repo: Repository<Device>) {}

  async register(tenantId: string, name: string, type: string): Promise<{ device: Device; apiKey: string }> {
    const apiKey = generateApiKey();
    const device = this.repo.create({ tenantId, name, type, apiKeyHash: hashApiKey(apiKey) });
    const saved = await this.repo.save(device);
    this.logger.log(`Device registered: ${saved.id} for tenant ${tenantId}`);
    return { device: saved, apiKey }; // Return raw key once — never stored
  }

  async listAll(): Promise<Device[]> { return this.repo.find({ where: { isActive: true } }); }

  async getById(id: string): Promise<Device> {
    const d = await this.repo.findOne({ where: { id } });
    if (!d) throw new NotFoundException(`Device ${id} not found`);
    return d;
  }
}
