import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
@Entity('devices')
export class Device {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'tenant_id' }) tenantId: string;
  @Column({ length: 100 }) name: string;
  @Column({ length: 50, default: 'generic' }) type: string;
  @Column({ name: 'api_key_hash', length: 64 }) apiKeyHash: string;
  @Column({ nullable: true, name: 'last_seen', type: 'timestamptz' }) lastSeen: Date;
  @Column({ type: 'jsonb', default: {} }) metadata: Record<string, any>;
  @Column({ default: true, name: 'is_active' }) isActive: boolean;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
