import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class MemoryService {

 constructor(private readonly databaseService: DatabaseService) {}

  async getHistory(sessionId: string): Promise<any[]> {
    return this.databaseService.getHistory(sessionId);
  }

  async saveHistory(history: any[], sessionId: string): Promise<void> {
    return this.databaseService.saveHistory(sessionId, history);
  }

}
