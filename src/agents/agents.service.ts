import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { AGENT_INSTRUCTIONS } from './agents.instructions';
import OpenAI from 'openai';
import { ResponseInputItem } from 'openai/resources/responses/responses.js';
import { getTicket } from '../tools/get-ticket.handler';
import { getUser } from '../tools/get-user.handler';
import { ToolRegistryService } from '../tools/tool-registry.service';
import { ticketOverviewSkill } from '../skills/ticket-overview.skill';
import { ticketReplySkill } from '../skills/ticket-reply.skill';
import { SkillRegistryService } from '../skills/skill-registry.service';

@Injectable()
export class AgentsService {
  constructor(private llmService: LlmService, private toolRegistry: ToolRegistryService, private skillRegistry: SkillRegistryService) {}

async run(message: string) {
  const input: any[] = [
    { role: 'user', content: message },
  ];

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

    const toolCall = reply.output.find(
      (item) => item.type === 'function_call',
    );

    // Pas d'appel d'outil → réponse finale
    if (!toolCall) {
      return {
        reply: reply.output_text,
        iterations: iteration,
        skill: skillName ?? 'none',
      };
    }

    const args = JSON.parse(toolCall.arguments);
    let result=this.toolRegistry.execute(toolCall.name, args);

  
    // 1. Ajouter la réponse de l'assistant (qui contient le function_call)
    input.push(...reply.output);

    // 2. Ajouter le résultat de l'outil
    input.push({
      type: 'function_call_output',
      call_id: toolCall.call_id,
      output: JSON.stringify(result),
    });
  }

  
  return {
    reply: 'max iterations reached',
    iterations: iteration,
  };
}
}