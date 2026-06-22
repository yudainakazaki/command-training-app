import { Injectable } from '@nestjs/common';
import type { HealthStatus } from '@app/shared';
import { PrismaService } from '../prisma/prisma.service';

const SERVICE_NAME = 'command-dojo-api';
const VERSION = process.env.npm_package_version ?? '0.0.0';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  /** Liveness: the process is up and serving. Does not touch the DB. */
  liveness(): HealthStatus {
    return this.build('ok');
  }

  /** Readiness: the process is up AND its dependencies (DB) are reachable. */
  async readiness(): Promise<HealthStatus> {
    const dbHealthy = await this.prisma.isHealthy();
    return this.build(dbHealthy ? 'ok' : 'degraded');
  }

  private build(status: HealthStatus['status']): HealthStatus {
    return {
      status,
      service: SERVICE_NAME,
      version: VERSION,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
