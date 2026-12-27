export const ticketOverviewSkill = {
  name: 'ticket_overview',
  description: 'Use this when the user asks about a ticket',
  instructions: `
    1- Use get_ticket to get ticket details.
    2- use get_user with assignedUserId from the ticket.
    3- Only return information from tools.
    4- suggest next step for user based on the information retrieved.
  `,
};