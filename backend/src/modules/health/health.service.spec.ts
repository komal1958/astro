import { Test, TestingModule } from '@nestjs/testing';
import { getConnectionToken } from '@nestjs/mongoose';
import { HealthService } from './health.service';

describe('HealthService', () => {
  let service: HealthService;

  const mockConnection = {
    readyState: 1,
    db: {
      admin: () => ({
        ping: jest.fn().mockResolvedValue(undefined),
      }),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: getConnectionToken(),
          useValue: mockConnection,
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
  });

  it('returns ok when database is connected', async () => {
    await expect(service.check()).resolves.toEqual({
      status: 'ok',
      db: 'connected',
    });
  });

  it('returns error when database is disconnected', async () => {
    mockConnection.readyState = 0;

    await expect(service.check()).resolves.toEqual({
      status: 'error',
      db: 'disconnected',
    });

    mockConnection.readyState = 1;
  });
});
