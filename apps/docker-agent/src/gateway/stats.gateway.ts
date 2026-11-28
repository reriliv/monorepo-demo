import { OnGatewayConnection, OnGatewayInit, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { DockerService } from '../docker/docker.service';
import { Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/stats' })
export class StatsGateway implements OnGatewayConnection, OnGatewayInit {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(StatsGateway.name);

  constructor(private readonly dockerService: DockerService) { }

  afterInit() {
    this.logger.log('WebSocket Gateway 已初始化，server 实例已就绪');
  }

  handleConnection(client: any) {
    this.logger.log(`客户端连接: ${client.id}`);

    this.pushStats();
  }

  @Interval(5000)
  async pushStats() {
    if (!this.server) {
      this.logger.error('server 尚未初始化，跳过本次采集');
      return;
    }

    try {
      const containers = await this.dockerService.listContainers();
      const running = containers.filter((c) => c.state === 'running');
      const stats = await Promise.all(running.map((c) => this.dockerService.getContainerStats(c.id)));
      this.server.emit('stats', { timestamp: Date.now(), data: stats });
    } catch (err) {
      this.logger.error(`采集失败: ${(err as Error).message}`);
    }
  }
}
