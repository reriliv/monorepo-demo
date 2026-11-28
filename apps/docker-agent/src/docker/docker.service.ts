import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Docker from 'dockerode';

@Injectable()
export class DockerService {
  private readonly logger = new Logger(DockerService.name);
  private docker: Docker;

  constructor(configService: ConfigService) {
    this.docker = new Docker({
      host: configService.get('DOCKER_PROXY_HOST'),
      port: Number(configService.get('DOCKER_PROXY_PORT'))
    });
  }

  async listContainers() {
    const containers = await this.docker.listContainers({ all: true });
    return containers.map((c) => ({
      id: c.Id.substring(0, 12),
      name: c.Names[0]?.replace('/', '') || 'unknown',
      image: c.Image,
      state: c.State,
      status: c.Status,
      ports: c.Ports
    }));
  }

  async getContainerStats(id: string) {
    const container = this.docker.getContainer(id);
    const stats = await container.stats({ stream: false });

    const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
    const systemDelta = stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
    const cpuPercent = systemDelta > 0 ? (cpuDelta / systemDelta) * 100 : 0;

    const memUsage = stats.memory_stats.usage || 0;
    const memLimit = stats.memory_stats.limit || 1;

    const result = {
      id: id.substring(0, 12),
      cpu: parseFloat(cpuPercent.toFixed(2)),
      memory: parseFloat(((memUsage / memLimit) * 100).toFixed(2)),
      memoryUsageMB: parseFloat((memUsage / 1024 / 1024).toFixed(2)),
      network: stats.networks ? Object.values(stats.networks).reduce((acc, n) => acc + (n.rx_bytes + n.tx_bytes), 0) : 0
    };

    this.logger.log(result);

    return result;
  }

  async startContainer(id: string) {
    const container = this.docker.getContainer(id);
    await container.start();
    const result = { success: true, action: 'start', id };
    this.logger.log(result);
    return result;
  }

  async stopContainer(id: string) {
    const container = this.docker.getContainer(id);
    await container.stop();
    const result = { success: true, action: 'stop', id };
    this.logger.log(result);
    return result;
  }

  async restartContainer(id: string) {
    const container = this.docker.getContainer(id);
    await container.restart();
    const result = { success: true, action: 'restart', id };
    this.logger.log(result);
    return result;
  }
}
