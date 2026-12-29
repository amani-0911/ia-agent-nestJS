import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AgentsModule } from './agents/agents.module';
import { ConfigModule } from '@nestjs/config';
import { LlmModule } from './llm/llm.module';
import { MemoryModule } from './memory/memory.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [AgentsModule,
        ConfigModule.forRoot({
          isGlobal: true
        }),
        LlmModule,
        MemoryModule,
        DatabaseModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
