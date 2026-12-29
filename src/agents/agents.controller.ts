import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { AgentsService } from './agents.service';

@Controller('agents')
export class AgentsController {
    constructor(private readonly agentsService: AgentsService) {}

    @Post('chat')
    async runAgent(@Body() body:{ message: string , sessionId: string }    ) {
        const { message, sessionId } = body;
        if( typeof message !== 'string' || message.length === 0)
            throw new BadRequestException('Message is required');
        return this.agentsService.run(message, sessionId);
    }
}
