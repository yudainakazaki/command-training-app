import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import type { HealthStatus } from '@app/shared';
import { HealthService } from './health.service';

@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  getHealth(): HealthStatus {
    return this.health.liveness();
  }

  @Get('live')
  @HttpCode(HttpStatus.OK)
  getLiveness(): HealthStatus {
    return this.health.liveness();
  }

  @Get('ready')
  getReadiness(): Promise<HealthStatus> {
    return this.health.readiness();
  }
}
