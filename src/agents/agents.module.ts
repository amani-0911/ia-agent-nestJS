import { Module } from '@nestjs/common';
import { AgentsController } from './agents.controller';
import { AgentsService } from './agents.service';
import { LlmModule } from '../llm/llm.module';
import { ToolsModule } from '../tools/tools.module';

@Module({
  imports: [LlmModule, ToolsModule],
  controllers: [AgentsController],
  providers: [AgentsService]
})
export class AgentsModule {}
