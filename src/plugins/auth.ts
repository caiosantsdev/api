import type { FastifyInstance } from 'fastify';
import type { FastifyRequest } from 'fastify';

export async function authPlugin(app: FastifyInstance) {
  app.addHook('onRequest', async (req: FastifyRequest & { user: { sub: string } }) => {
    req.user = { sub: 'test-user-id' };
  });
}
