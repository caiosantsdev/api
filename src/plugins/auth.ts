import type { FastifyInstance } from 'fastify';

export async function authPlugin(app: FastifyInstance) {
  app.decorateRequest('user', { sub: 'test-user-id' });
}
