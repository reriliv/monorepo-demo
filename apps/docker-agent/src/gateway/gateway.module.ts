import { Module } from '@nestjs/common';
import { StatsGateway } from './stats.gateway';
import { DockerModule } from '../docker/docker.module';

@Module({
  imports: [DockerModule],
  providers: [StatsGateway],
})
export class GatewayModule { }
