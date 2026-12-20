import type { FastifyInstance } from 'fastify';

export async function authPlugin(app: FastifyInstance) {
  app.addHook('preHandler', async (req) => {
    req.user = { sub: 'test-user-id' };
  });
}
