export const getUserTool= {
  type:'function' as const,
  name: 'get_user',
  strict: true, 
  description: 'Retrieve details of a user by their ID',
  parameters: {
    type: 'object',
    properties: {
      user_id: {
        type: 'integer',
        description: 'The ID of the user',
      },
    },
    required: ['user_id'],
    additionalProperties: false,
  },
};