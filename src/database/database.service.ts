import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPool, Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private pool: Pool;

  constructor(private readonly configService: ConfigService) {
    this.pool = createPool({
      host: this.configService.get<string>('DB_HOST'),
      port: Number(this.configService.get<string>('DB_PORT')) || 3306,
      user: this.configService.get<string>('DB_USER'),
      password: this.configService.get<string>('DB_PASSWORD') || '',
      database: this.configService.get<string>('DB_DATABASE'),
      waitForConnections: true,
      connectionLimit: 10,
    });
  }

  async onModuleDestroy() {
    await this.pool.end();
  }

  async query<T = RowDataPacket[]>(sql: string, params: any[] = []): Promise<T> {
    const [rows] = await this.pool.execute(sql, params);
    return rows as T;
  }



  // conversation_messages: id, conversation_id, payload, created_at
  async getHistory(sessionId: string): Promise<any[]> {
    const rows = await this.query<RowDataPacket[]>(
      `SELECT m.payload
       FROM conversation_messages m
       INNER JOIN conversations c ON c.id = m.conversation_id
       WHERE c.session_id = ?
       ORDER BY m.id ASC`,
      [sessionId],
    );

    return rows.map((row) =>
      typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload,
    );
  }

  async saveHistory(sessionId: string, history: any[]): Promise<void> {
     const connection = await this.pool.getConnection();

    try {
      await connection.beginTransaction();

      await connection.execute(
        `INSERT INTO conversations (session_id)
         VALUES (?)
         ON DUPLICATE KEY UPDATE session_id = session_id`,
        [sessionId],
      );

      const [rows] = await connection.execute<RowDataPacket[]>(
        `SELECT id FROM conversations WHERE session_id = ? LIMIT 1`,
        [sessionId],
      );

      const conversationId = rows[0].id as number;

    
      for (const message of history) {
        await connection.execute<ResultSetHeader>(
          `INSERT INTO conversation_messages (conversation_id, payload)
           VALUES (?, ?)`,
          [conversationId, JSON.stringify(message)],
        );
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
