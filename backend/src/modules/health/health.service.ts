import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, ConnectionStates } from 'mongoose';

export interface HealthStatus {
  status: 'ok' | 'error';
  db: 'connected' | 'disconnected';
}

@Injectable()
export class HealthService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  async check(): Promise<HealthStatus> {
    if (this.connection.readyState !== ConnectionStates.connected) {
      return { status: 'error', db: 'disconnected' };
    }

    try {
      await this.connection.db?.admin().ping();
      return { status: 'ok', db: 'connected' };
    } catch {
      return { status: 'error', db: 'disconnected' };
    }
  }
}
