import { HealthService } from './health.service';
import { PrismaService } from '../prisma/prisma.service';

describe('HealthService', () => {
  const makeService = (dbHealthy: boolean) => {
    const prisma = {
      isHealthy: jest.fn().mockResolvedValue(dbHealthy),
    } as unknown as PrismaService;
    return new HealthService(prisma);
  };

  it('liveness reports ok without touching the DB', () => {
    const service = makeService(false);
    const result = service.liveness();
    expect(result.status).toBe('ok');
    expect(result.service).toBe('command-dojo-api');
    expect(result.uptimeSeconds).toBeGreaterThanOrEqual(0);
  });

  it('readiness reports ok when the DB is reachable', async () => {
    const service = makeService(true);
    const result = await service.readiness();
    expect(result.status).toBe('ok');
  });

  it('readiness reports degraded when the DB is unreachable', async () => {
    const service = makeService(false);
    const result = await service.readiness();
    expect(result.status).toBe('degraded');
  });
});
