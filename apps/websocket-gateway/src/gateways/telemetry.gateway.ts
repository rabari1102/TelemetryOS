import {
  WebSocketGateway, WebSocketServer, SubscribeMessage,
  ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/telemetry' })
export class TelemetryGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(TelemetryGateway.name);
  private tenantConnections = new Map<string, Set<string>>(); // tenantId → socketIds

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.tenantConnections.forEach((sockets) => sockets.delete(client.id));
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribe-tenant')
  handleSubscribeTenant(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { tenantId: string; apiKey: string },
  ): void {
    // In production: validate apiKey against DB/Redis
    client.join(`tenant:${data.tenantId}`);
    if (!this.tenantConnections.has(data.tenantId)) {
      this.tenantConnections.set(data.tenantId, new Set());
    }
    this.tenantConnections.get(data.tenantId)!.add(client.id);
    this.logger.log(`Client ${client.id} subscribed to tenant ${data.tenantId}`);
    client.emit('subscribed', { tenantId: data.tenantId, connectedClients: this.tenantConnections.get(data.tenantId)!.size });
  }

  pushTelemetry(tenantId: string, data: any): void {
    this.server.to(`tenant:${tenantId}`).emit('telemetry', data);
  }

  pushAlert(tenantId: string, alert: any): void {
    this.server.to(`tenant:${tenantId}`).emit('alert', alert);
  }

  pushDeviceStatus(tenantId: string, deviceId: string, online: boolean): void {
    this.server.to(`tenant:${tenantId}`).emit('device-status', { deviceId, online, timestamp: Date.now() });
  }
}
