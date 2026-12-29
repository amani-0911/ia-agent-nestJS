import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { AGENT_INSTRUCTIONS } from './agents.instructions';
import { ToolRegistryService } from '../tools/tool-registry.service';
import { SkillRegistryService } from '../skills/skill-registry.service';
import { MemoryService } from '../memory/memory.service';

@Injectable()
export class AgentsService {
  constructor(private llmService: LlmService, private toolRegistry: ToolRegistryService, private skillRegistry: SkillRegistryService, private memoryService: MemoryService) {}

async run(message: string, sessionId: string) {
  const history: any[] = await this.memoryService.getHistory(sessionId);
  const userMessage = { role: 'user', content: message };
  
   const input: any[] = [...history,userMessage];
   const newMessages: any[]  = [userMessage];

  const maxIterations = 5;
  let iteration = 0;

  while (iteration < maxIterations) {
    iteration++;

    const skillName=await this.llmService.selectSkill(message, this.skillRegistry.getDefinitions());
  const skillInstructions=this.skillRegistry.getInstructions(skillName);
    const instructions = `
    ${AGENT_INSTRUCTIONS}
    ${skillInstructions?? ''}
  `;

    const reply = await this.llmService.generateWithTools(
      input,
      instructions,
    );

    input.push(... reply.output);
    newMessages.push(...reply.output);

    const toolCall = reply.output.find(
      (item) => item.type === 'function_call',
    );

    // Pas d'appel d'outil → réponse finale
    if (!toolCall) {
      this.memoryService.saveHistory(newMessages, sessionId);
      return {
        reply: reply.output_text,
        iterations: iteration,
        sessionId: sessionId,
        skill: skillName ?? 'none',
      };
    }

    const args = JSON.parse(toolCall.arguments);
    let result=await this.toolRegistry.execute(toolCall.name, args);

  
    const functionCallOutput = {
      type: 'function_call_output',
      call_id: toolCall.call_id,
      output: JSON.stringify(result),
    };
    // 2. Ajouter le résultat de l'outil
    input.push(functionCallOutput);
    newMessages.push(functionCallOutput);
  }

  
  return {
    reply: 'max iterations reached',
    iterations: iteration,
  };
}
}