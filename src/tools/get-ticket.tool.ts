import OpenAI from "openai";

export const getTicketDetails={
    type: 'function' as const,
    name:'get-ticket',
    description: 'get details of a specific ticket by id,use this when user asks for ticket details',
    strict: true,
    parameters: {
        type: 'object',
        properties: {
            ticket_id: {
                type: 'integer',
                description: 'ID of the ticket to retrieve'
            }
        },
        required: ['ticket_id'],
        additionalProperties: false // dont add any properties other than ticket_id
    }
}

export const toChatTool = (
  tool: typeof getTicketDetails,
): OpenAI.Chat.Completions.ChatCompletionTool => ({
  type: 'function',
  function: {
    name: tool.name,
    description: tool.description,
    parameters: tool.parameters,
    strict: tool.strict,
  },
});