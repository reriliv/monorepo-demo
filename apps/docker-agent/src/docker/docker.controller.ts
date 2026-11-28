import { Controller, Get, Param, Post } from '@nestjs/common';
import { DockerService } from './docker.service';

@Controller('docker')
export class DockerController {
  constructor(private readonly dockerService: DockerService) { }

  @Get('containers')
  list() {
    return this.dockerService.listContainers();
  }

  @Post('containers/:id/start')
  start(@Param('id') id: string) {
    return this.dockerService.startContainer(id);
  }

  @Post('containers/:id/stop')
  stop(@Param('id') id: string) {
    return this.dockerService.stopContainer(id);
  }

  @Post('containers/:id/start')
  restart(@Param('id') id: string) {
    return this.dockerService.restartContainer(id);
  }
}
