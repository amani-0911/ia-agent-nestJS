import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import {ConfigService} from '@nestjs/config';
import { getTicketDetails, toChatTool } from '../tools/get-ticket.tool';
import { getUserTool } from '../tools/get-user.tool';
import { ResponseInputItem } from 'openai/resources/responses/responses.js';
import { ToolRegistryService } from '../tools/tool-registry.service';

@Injectable()
export class LlmService {
  private client: OpenAI;
  private model: string;



  constructor(private configService: ConfigService,  private toolRegistry: ToolRegistryService) {
    this.client = new OpenAI({
      apiKey: this.configService.get<string>('OPEN_AI_API_KEY'),
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': '<YOUR_SITE_URL>',
        'X-Title': '<YOUR_SITE_NAME>',
      },
    });
    this.model = this.configService.get<string>('OPEN_AI_MODEL') || 'openrouter/free';
  }

  async generateResponse(prompt: string,instructions: string) {
    const response = await this.client.chat.completions.create({
      model: this.model,
       messages: [
        {
          role: 'system',
          content: instructions,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });
    return response.choices[0].message.content;
  }


async generateWithToolResponse(prompt: string, instructions: string) {
  const response = await this.client.chat.completions.create({
    model: this.model,
    tools: [toChatTool(getTicketDetails)],
    tool_choice: 'auto',
    messages: [
      { role: 'system', content: instructions },
      { role: 'user', content: prompt },
    ],
  });

  const message = response.choices[0]?.message;
  if (!message) throw new Error('Empty response from model');

  const toolCalls = (message.tool_calls ?? [])
    .filter((tc): tc is OpenAI.Chat.Completions.ChatCompletionMessageFunctionToolCall =>
      tc.type === 'function')
    .map((tc) => ({
      name: tc.function.name,
      arguments: tc.function.arguments ? JSON.parse(tc.function.arguments) : {},
      callId: tc.id,
    }));

  return {
    reply: message.content ?? '',
    toolCalls,
  };
}

  async generateWithTools(
    input: ResponseInputItem[],
    instructions: string
  ) {
    return this.client.responses.create({
      model: this.model,
      instructions,
      input,
      tools: this.toolRegistry.getDefinitions(),
      tool_choice: 'auto',
      parallel_tool_calls: false, // Ensure tool calls are executed sequentially
      store: false,
    });
  }

  async selectSkill( message: string, skills: { name: string; description: string }[]) {
  const response = await this.client.responses.create({
    model: this.model,
    instructions: `
      Choose the best skill for the user request.
      Reply with only the skill name, or "none".
    `,
    input: `
      Available skills:
      ${JSON.stringify(skills)}

      User request: ${message}
    `,
    store: false,
  });

  return response.output_text.trim();
}

  

}