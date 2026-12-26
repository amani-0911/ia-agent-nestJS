import { Injectable } from '@nestjs/common';
import { getTicketDetails } from './get-ticket.tool';
import { getUserTool } from './get-user.tool';
import { getTicket } from './get-ticket.handler';
import { getUser } from './get-user.handler';

@Injectable()
export class ToolRegistryService {
  private tools = [
    {
      definition: getTicketDetails,
      execute: (args: any) => getTicket(args.ticket_id),
    },
    {
      definition: getUserTool,
      execute: (args: any) => getUser(args.user_id),
    },
  ];

  getDefinitions() {
    return this.tools.map((tool) => tool.definition);
  }

  execute(name: string, args: any) {
    const tool = this.tools.find(
      (tool) => tool.definition.name === name,
    );

    if (!tool) {
      throw new Error('Tool not found');
    }

    return tool.execute(args);
  }
}