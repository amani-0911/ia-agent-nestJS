export function getUser(user_id: number) {
  return {
    user_id,
    name: 'John Doe',
    position: 'Software Engineer',
    email: 'john.doe@example.com',
  };
}